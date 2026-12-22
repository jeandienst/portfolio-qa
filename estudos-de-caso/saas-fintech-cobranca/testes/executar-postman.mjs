import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import newman from 'newman';
import { criarServidor } from '../src/server.mjs';

const servidor = criarServidor();
servidor.listen(0, '127.0.0.1');
await once(servidor, 'listening');
const porta = servidor.address().port;

try {
  const colecao = JSON.parse(await readFile(new URL('../collection.postman_collection.json', import.meta.url), 'utf8'));
  const resumo = await new Promise((resolve, reject) => {
    newman.run({
      collection: colecao,
      environment: { name: 'Local temporário', values: [{ key: 'baseUrl', value: 'http://127.0.0.1:' + porta, enabled: true }] },
      reporters: ['cli', 'json'],
      reporter: { json: { export: fileURLToPath(new URL('../evidencias/newman.json', import.meta.url)) } },
    }, (erro, resultado) => erro ? reject(erro) : resolve(resultado));
  });
  if (resumo.run.failures.length) process.exitCode = 1;
} finally {
  await new Promise((resolve, reject) => servidor.close(erro => erro ? reject(erro) : resolve()));
}
