import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { criarCobrancas } from './cobrancas.mjs';

function responder(res, status, dados) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(dados));
}

async function lerJson(req) {
  const partes = [];
  for await (const parte of req) partes.push(parte);
  const corpo = Buffer.concat(partes).toString('utf8');
  try {
    return JSON.parse(corpo);
  } catch {
    const erro = new Error('Corpo JSON inválido.');
    erro.status = 400;
    erro.codigo = 'JSON_INVALIDO';
    throw erro;
  }
}

export function criarServidor() {
  const cobrancas = criarCobrancas();
  return createServer(async (req, res) => {
    try {
      const caminho = new URL(req.url, 'http://localhost').pathname;
      if (req.method === 'GET' && caminho === '/faturas') {
        return responder(res, 200, cobrancas.listar());
      }
      if (req.method === 'GET' && caminho === '/assinaturas') {
        return responder(res, 200, cobrancas.listarAssinaturas());
      }
      const renovacao = /^\/assinaturas\/(\d+)\/renovacao$/.exec(caminho);
      if (req.method === 'POST' && renovacao) {
        const resultado = cobrancas.renovar(Number(renovacao[1]));
        return responder(res, resultado.reutilizado ? 200 : 201, resultado);
      }
      const rota = /^\/faturas\/(\d+)(?:\/(pagamentos|cancelamento))?$/.exec(caminho);
      if (rota) {
        const id = Number(rota[1]);
        if (req.method === 'GET' && !rota[2]) return responder(res, 200, cobrancas.buscar(id));
        if (req.method === 'POST' && rota[2] === 'pagamentos') {
          const resultado = cobrancas.pagar(id, await lerJson(req));
          return responder(res, resultado.reutilizado ? 200 : 201, resultado);
        }
        if (req.method === 'POST' && rota[2] === 'cancelamento') {
          return responder(res, 200, cobrancas.cancelar(id));
        }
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
  const porta = Number(process.env.PORT ?? 3217);
  criarServidor().listen(porta, '127.0.0.1', () => {
    console.log(`API de cobrança simulada em http://127.0.0.1:${porta}`);
  });
}
