import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { criarVendas } from './vendas.mjs';

function responder(res, status, dados) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(dados));
}

async function lerJson(req) {
  const partes = [];
  for await (const parte of req) partes.push(parte);
  try {
    return JSON.parse(Buffer.concat(partes).toString('utf8'));
  } catch {
    const erro = new Error('Corpo JSON inválido.');
    erro.status = 400;
    erro.codigo = 'JSON_INVALIDO';
    throw erro;
  }
}

export function criarServidor() {
  const vendas = criarVendas();
  return createServer(async (req, res) => {
    try {
      const caminho = new URL(req.url, 'http://localhost').pathname;
      if (req.method === 'GET' && caminho === '/pedidos') return responder(res, 200, { pedidos: vendas.pedidos });
      if (req.method === 'GET' && caminho === '/estoque') return responder(res, 200, { estoque: vendas.estoque });
      if (req.method === 'GET' && caminho === '/recebiveis') return responder(res, 200, { recebiveis: vendas.recebiveis });
      const venda = /^\/vendas\/(\d+)$/.exec(caminho);
      if (req.method === 'GET' && venda) return responder(res, 200, vendas.buscarVenda(Number(venda[1])));
      const pedido = /^\/pedidos\/(\d+)\/(visao-integrada|faturamento|cancelamento)$/.exec(caminho);
      if (pedido) {
        const id = Number(pedido[1]);
        if (req.method === 'GET' && pedido[2] === 'visao-integrada') return responder(res, 200, vendas.visaoIntegrada(id));
        if (req.method === 'POST' && pedido[2] === 'faturamento') {
          const resultado = vendas.faturar(id);
          return responder(res, resultado.reutilizado ? 200 : 201, resultado);
        }
        if (req.method === 'POST' && pedido[2] === 'cancelamento') return responder(res, 200, vendas.cancelar(id));
      }
      const baixa = /^\/recebiveis\/(\d+)\/baixa$/.exec(caminho);
      if (req.method === 'POST' && baixa) {
        const resultado = vendas.baixar(Number(baixa[1]), await lerJson(req));
        return responder(res, resultado.reutilizado ? 200 : 201, resultado);
      }
      return responder(res, 404, { erro: { codigo: 'ROTA_NAO_ENCONTRADA', mensagem: 'Rota não encontrada.' } });
    } catch (erro) {
      return responder(res, erro.status ?? 500, {
        erro: { codigo: erro.codigo ?? 'ERRO_INTERNO', mensagem: erro.status ? erro.message : 'Erro interno.' },
      });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const porta = Number(process.env.PORT ?? 3218);
  criarServidor().listen(porta, '127.0.0.1', () => console.log(`ERP simulado em http://127.0.0.1:${porta}`));
}
