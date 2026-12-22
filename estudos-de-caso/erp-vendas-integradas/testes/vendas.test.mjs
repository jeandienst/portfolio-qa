import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarServidor } from '../src/server.mjs';

async function ambiente(t) {
  const servidor = criarServidor();
  await new Promise(resolve => servidor.listen(0,'127.0.0.1',resolve));
  t.after(() => new Promise(resolve => servidor.close(resolve)));
  const base = 'http://127.0.0.1:' + servidor.address().port;
  return async (metodo,rota,corpo) => {
    const r = await fetch(base+rota,{method:metodo,headers:corpo?{'Content-Type':'application/json'}:{},body:corpo?JSON.stringify(corpo):undefined});
    const dados = await r.json();
    console.log(JSON.stringify({metodo,rota,corpo,status:r.status,dados}));
    return {status:r.status,dados};
  };
}

test('CT01 RN01 RN02 RN03 faturamento e repetição',async t=>{
  const c=await ambiente(t);
  const r=await c('POST','/pedidos/1001/faturamento');
  assert.equal(r.status,201);
  assert.equal(r.dados.pedido.status,'FATURADO');
  assert.equal(r.dados.estoque[0].quantidadeDisponivel,8);
  assert.equal(r.dados.recebivel.valorCentavos,25980);
  const repetido=await c('POST','/pedidos/1001/faturamento');
  assert.equal(repetido.status,200);
  assert.equal(repetido.dados.recebivel.id,r.dados.recebivel.id);
  assert.equal(repetido.dados.estoque[0].quantidadeDisponivel,8);
});

test('CT02 RN02 estoque insuficiente preserva estado',async t=>{
  const c=await ambiente(t);
  assert.equal((await c('POST','/pedidos/1002/faturamento')).status,422);
  const v=await c('GET','/pedidos/1002/visao-integrada');
  assert.equal(v.dados.pedido.status,'ABERTO');
  assert.equal(v.dados.estoque[0].quantidadeDisponivel,3);
  assert.equal(v.dados.recebivel,null);
  assert.equal(v.dados.faturamento,null);
});

test('CT03 RN05 cancelamento devolve estoque uma vez',async t=>{
  const c=await ambiente(t);
  await c('POST','/pedidos/1001/faturamento');
  const r=await c('POST','/pedidos/1001/cancelamento');
  assert.equal(r.status,200);
  assert.equal(r.dados.pedido.status,'CANCELADO');
  assert.equal(r.dados.estoque[0].quantidadeDisponivel,10);
  assert.equal(r.dados.faturamento.status,'CANCELADO');
  assert.equal(r.dados.recebivel.status,'CANCELADO');
  const repetido=await c('POST','/pedidos/1001/cancelamento');
  assert.equal(repetido.status,200);
  assert.equal(repetido.dados.estoque[0].quantidadeDisponivel,10);
});

test('CT04 RN04 RN06 baixa integral e cancelamento recusado',async t=>{
  const c=await ambiente(t);
  const r=await c('POST','/pedidos/1001/faturamento');
  const rota='/recebiveis/'+r.dados.recebivel.id+'/baixa';
  assert.equal((await c('POST',rota,{valorCentavos:100,referencia:'parcial'})).status,422);
  const corpo={valorCentavos:25980,referencia:'baixa-1'};
  const baixa=await c('POST',rota,corpo);
  assert.equal(baixa.status,201);
  assert.equal(baixa.dados.recebivel.status,'PAGO');
  const repetido=await c('POST',rota,corpo);
  assert.equal(repetido.status,200);
  assert.equal(repetido.dados.recebivel.baixas.length,1);
  assert.equal((await c('POST',rota,{...corpo,valorCentavos:1})).status,409);
  assert.equal((await c('POST','/pedidos/1001/cancelamento')).status,409);
});

test('CT05 RN05 cancelamento aberto e consulta inexistente',async t=>{
  const c=await ambiente(t);
  const r=await c('POST','/pedidos/1003/cancelamento');
  assert.equal(r.status,200);
  assert.equal(r.dados.pedido.status,'CANCELADO');
  assert.equal(r.dados.estoque[0].quantidadeDisponivel,3);
  assert.equal((await c('GET','/pedidos/9999/visao-integrada')).status,404);
});

test('CT06 RN01 vínculo e snapshot da venda preservados',async t=>{
  const c=await ambiente(t);
  const venda=await c('GET','/vendas/5001');
  assert.equal(venda.status,200);
  assert.equal(venda.dados.pedidoId,1001);
  assert.equal(venda.dados.totalCentavos,25980);
  const inicial=await c('GET','/pedidos/1001/visao-integrada');
  assert.equal(inicial.dados.pedido.vendaId,5001);
  assert.deepEqual(inicial.dados.venda,venda.dados);
  await c('POST','/pedidos/1001/faturamento');
  const final=await c('POST','/pedidos/1001/cancelamento');
  assert.deepEqual(final.dados.venda,venda.dados);
  assert.equal((await c('GET','/vendas/9999')).status,404);
});
