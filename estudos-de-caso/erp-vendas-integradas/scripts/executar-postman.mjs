import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import newman from 'newman';
import { criarServidor } from '../src/server.mjs';

const servidor = criarServidor();
servidor.listen(0, '127.0.0.1');
await once(servidor, 'listening');

try {
  const colecao = JSON.parse(await readFile(new URL('../collection.postman_collection.json', import.meta.url), 'utf8'));
  const resultado = await new Promise((resolve, reject) => {
    newman.run({
      collection: colecao,
      environment: {
        name: 'ERP local temporário',
        values: [{ key: 'baseUrl', value: 'http://127.0.0.1:' + servidor.address().port, enabled: true }],
      },
      reporters: ['cli', 'json'],
      reporter: { json: { export: fileURLToPath(new URL('../evidencias/newman.json', import.meta.url)) } },
    }, (erro, resumo) => erro ? reject(erro) : resolve(resumo));
  });
  if (resultado.run.failures.length) process.exitCode = 1;
} finally {
  await new Promise((resolve, reject) => servidor.close(erro => erro ? reject(erro) : resolve()));
}
