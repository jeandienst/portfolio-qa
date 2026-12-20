import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const output = process.argv[2] ?? '../evidencias/ux-nova-execucao';
if (fs.existsSync(output)) throw new Error('Escolha uma pasta de saída nova.');
fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const results = [];
try {
  for (const mode of ['mobile', 'dark', 'slow']) {
    const context = await browser.newContext({
      viewport: mode === 'mobile' ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      colorScheme: mode === 'dark' ? 'dark' : 'light',
    });
    const page = await context.newPage();
    try {
      if (mode === 'slow') {
        const cdp = await context.newCDPSession(page);
        await cdp.send('Network.enable');
        await cdp.send('Network.emulateNetworkConditions', {
          offline: false, latency: 400, downloadThroughput: 50000, uploadThroughput: 25000,
        });
      }
      const start = Date.now();
      await page.goto('https://www.saucedemo.com/', { waitUntil: 'domcontentloaded', timeout: 90000 });
      await page.locator('#user-name').fill('standard_user');
      await page.locator('#password').fill('secret_sauce');
      await page.locator('#login-button').click();
      await page.locator('.inventory_item').first().waitFor({ timeout: 90000 });
      const catalogMs = Date.now() - start;
      await page.locator('.inventory_item').first().getByRole('button', { name: 'Add to cart' }).click();
      await page.locator('.shopping_cart_link').click();
      await page.getByRole('button', { name: 'Checkout' }).click();
      await page.locator('#first-name').fill('Teste');
      await page.locator('#last-name').fill('Exemplo');
      await page.locator('#postal-code').fill('12345');
      await page.getByRole('button', { name: 'Continue' }).click();
      await page.getByText('Checkout: Overview').waitFor();
      await page.screenshot({ path: path.join(output, 'ux-' + mode + '.png'), fullPage: true });
      results.push({
        mode, catalogMs, overview: await page.locator('.summary_info').innerText(),
        viewport: page.viewportSize(),
        dark: await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches),
        horizontalOverflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      });
    } catch (error) {
      results.push({ mode, error: String(error) });
      process.exitCode = 1;
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
  fs.writeFileSync(path.join(output, 'ux-observacoes.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
}
