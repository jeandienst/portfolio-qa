import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const destino = fileURLToPath(new URL('../../evidencias/tempos-entrada.json', import.meta.url));
const navegador = await chromium.launch({ channel: 'msedge' });
const amostras = [];
try {
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    for (const perfil of ['standard_user', 'performance_glitch_user']) {
      const contexto = await navegador.newContext();
      const pagina = await contexto.newPage();
      await pagina.goto('https://www.saucedemo.com/');
      await pagina.locator('[data-test="username"]').fill(perfil);
      await pagina.locator('[data-test="password"]').fill('secret_sauce');
      const inicio = Date.now();
      await pagina.getByRole('button', { name: 'Login' }).click();
      await pagina.getByText('Products', { exact: true }).waitFor();
      amostras.push({ tentativa, perfil, milissegundos: Date.now() - inicio });
      await contexto.close();
    }
  }
  await writeFile(destino, JSON.stringify(amostras, null, 2), 'utf8');
  console.log(JSON.stringify(amostras));
} finally {
  await navegador.close();
}
