import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const pasta = fileURLToPath(new URL('../../evidencias/', import.meta.url));
const navegador = await chromium.launch({ channel: 'msedge' });
try {
  const pagina = await navegador.newPage({ viewport: { width: 1280, height: 1800 } });
  await pagina.goto('https://www.saucedemo.com/');
  await pagina.locator('[data-test="username"]').fill('standard_user');
  await pagina.locator('[data-test="password"]').fill('secret_sauce');
  await pagina.getByRole('button', { name: 'Login' }).click();
  await pagina.getByText('Products', { exact: true }).waitFor();
  for (const opcao of ['az', 'za', 'lohi', 'hilo']) {
    await pagina.locator('[data-test="product-sort-container"]').selectOption(opcao);
    await pagina.screenshot({ path: pasta + 'standard-ordenacao-' + opcao + '.png', fullPage: true });
  }
} finally {
  await navegador.close();
}
