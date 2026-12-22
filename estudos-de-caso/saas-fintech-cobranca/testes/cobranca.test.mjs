import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarServidor } from '../src/server.mjs';

async function ambiente(t) {
  const servidor = criarServidor();
  await new Promise(resolve => servidor.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => servidor.close(resolve)));
  const base = 'http://127.0.0.1:' + servidor.address().port;
  return async (metodo, rota, corpo) => {
    const resposta = await fetch(base + rota, {
      method: metodo,
      headers: corpo === undefined ? {} : { 'Content-Type': 'application/json' },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
    const dados = await resposta.json();
    console.log(JSON.stringify({ metodo, rota, corpo, status: resposta.status, dados }));
    return { status: resposta.status, dados };
  };
}

test('CT01 RN01 vencimento e valores em centavos', async t => {
  const chamar = await ambiente(t);
  const { status, dados } = await chamar('GET', '/faturas');
  assert.equal(status, 200);
  assert.equal(dados.dataReferencia, '2026-01-15');
  assert.equal(dados.faturas.find(f => f.id === 1002).status, 'VENCIDA');
  assert.equal(dados.faturas.find(f => f.id === 1005).status, 'ABERTA');
  assert.ok(dados.faturas.every(f => Number.isSafeInteger(f.valorCentavos) && f.valorCentavos > 0));
});

test('CT02 RN02 valor parcial rejeitado sem alterar fatura', async t => {
  const chamar = await ambiente(t);
  const r = await chamar('POST', '/faturas/1001/pagamentos', { valorCentavos: 100, referencia: 'parcial' });
  assert.equal(r.status, 422);
  const f = await chamar('GET', '/faturas/1001');
  assert.equal(f.dados.status, 'ABERTA');
  assert.equal(f.dados.pagamentos.length, 0);
});

test('CT03 RN03 RN05 pagamento integral e repetição', async t => {
  const chamar = await ambiente(t);
  const corpo = { valorCentavos: 12990, referencia: 'pag-01' };
  const primeiro = await chamar('POST', '/faturas/1001/pagamentos', corpo);
  assert.equal(primeiro.status, 201);
  assert.equal(primeiro.dados.fatura.status, 'PAGA');
  const repetido = await chamar('POST', '/faturas/1001/pagamentos', corpo);
  assert.equal(repetido.status, 200);
  assert.equal(repetido.dados.reutilizado, true);
  assert.equal(repetido.dados.fatura.pagamentos.length, 1);
  const divergente = await chamar('POST', '/faturas/1001/pagamentos', { ...corpo, valorCentavos: 100 });
  assert.equal(divergente.status, 409);
});

test('CT04 RN04 cancelamento de aberta e vencida', async t => {
  const chamar = await ambiente(t);
  for (const id of [1001, 1002]) {
    const r = await chamar('POST', '/faturas/' + id + '/cancelamento');
    assert.equal(r.status, 200);
    assert.equal(r.dados.fatura.status, 'CANCELADA');
  }
});

test('CT05 RN04 faturas pagas e canceladas recusam cancelamento', async t => {
  const chamar = await ambiente(t);
  for (const id of [1003, 1004]) {
    const r = await chamar('POST', '/faturas/' + id + '/cancelamento');
    assert.equal(r.status, 409);
  }
});

test('CT06 RN02 entradas inválidas e fatura inexistente', async t => {
  const chamar = await ambiente(t);
  const r = await chamar('POST', '/faturas/1001/pagamentos', { valorCentavos: -1, referencia: '' });
  assert.equal(r.status, 400);
  assert.equal((await chamar('GET', '/faturas/9999')).status, 404);
});

test('CT07 RN06 renovação gera uma única fatura por ciclo', async t => {
  const chamar = await ambiente(t);
  const lista = await chamar('GET', '/assinaturas');
  assert.equal(lista.status, 200);
  assert.equal(lista.dados.assinaturas.find(a => a.id === 1).status, 'ATIVA');
  const primeiro = await chamar('POST', '/assinaturas/1/renovacao');
  assert.equal(primeiro.status, 201);
  assert.equal(primeiro.dados.reutilizado, false);
  assert.equal(primeiro.dados.fatura.valorCentavos, 12990);
  assert.equal(primeiro.dados.fatura.assinaturaId, 1);
  assert.equal(primeiro.dados.fatura.ciclo, '2026-02');
  assert.equal(primeiro.dados.fatura.vencimento, '2026-02-10');
  const repetido = await chamar('POST', '/assinaturas/1/renovacao');
  assert.equal(repetido.status, 200);
  assert.equal(repetido.dados.reutilizado, true);
  assert.equal(repetido.dados.fatura.id, primeiro.dados.fatura.id);
});

test('CT08 RN06 renovação recusada para cancelada ou inexistente', async t => {
  const chamar = await ambiente(t);
  assert.equal((await chamar('POST', '/assinaturas/2/renovacao')).status, 409);
  assert.equal((await chamar('POST', '/assinaturas/9999/renovacao')).status, 404);
});
