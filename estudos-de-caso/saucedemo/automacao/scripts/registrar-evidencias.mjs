import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const pasta = fileURLToPath(new URL('../../evidencias/', import.meta.url));
await mkdir(pasta, { recursive: true });
const navegador = await chromium.launch({ channel: 'msedge' });
const resultados = {};
async function abrir(usuario) {
  const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 } });
  const pagina = await contexto.newPage();
  await pagina.goto('https://www.saucedemo.com/');
  await pagina.locator('[data-test="username"]').fill(usuario);
  await pagina.locator('[data-test="password"]').fill('secret_sauce');
  const inicio = Date.now();
  await pagina.getByRole('button', { name: 'Login' }).click();
  await pagina.getByText('Products', { exact: true }).waitFor();
  return { pagina, contexto, tempo: Date.now() - inicio };
}
const capturar = (pagina, nome) => pagina.screenshot({ path: pasta + nome, fullPage: true });
try {
  {
    const { pagina: p, contexto } = await abrir('error_user');
    await p.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await p.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
    await capturar(p, 'error-catalogo-antes.png');
    await p.locator('[data-test="remove-sauce-labs-backpack"]').click();
    resultados.remocaoCatalogo = {
      indicador: await p.locator('.shopping_cart_badge').innerText().catch(() => ''),
      botaoMochila: await p.locator('[data-test="remove-sauce-labs-backpack"]').count(),
    };
    await capturar(p, 'error-catalogo-depois.png');
    await p.locator('.shopping_cart_link').click();
    resultados.remocaoCatalogo.itens = await p.locator('.cart_item .inventory_item_name').allTextContents();
    await capturar(p, 'error-carrinho.png');
    await contexto.close();
  }
  {
    const { pagina: p, contexto } = await abrir('error_user');
    await p.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
    await p.locator('.shopping_cart_link').click();
    await p.getByRole('button', { name: 'Checkout' }).click();
    await p.locator('[data-test="firstName"]').fill('Teste');
    await p.locator('[data-test="postalCode"]').fill('12345');
    await capturar(p, 'error-sobrenome-vazio.png');
    await p.getByRole('button', { name: 'Continue' }).click();
    resultados.sobrenomeVazio = await p.locator('body').innerText();
    await capturar(p, 'error-apos-continuar.png');
    await contexto.close();
  }
  {
    const { pagina: p, contexto } = await abrir('visual_user');
    const cartao = p.locator('.inventory_item').filter({ hasText: 'Sauce Labs Backpack' });
    resultados.visual = { precoCatalogo: await cartao.locator('.inventory_item_price').innerText() };
    await capturar(p, 'visual-catalogo.png');
    await cartao.getByRole('button', { name: 'Add to cart' }).click();
    await p.locator('.shopping_cart_link').click();
    resultados.visual.precoCarrinho = await p.locator('.cart_item .inventory_item_price').innerText();
    await capturar(p, 'visual-carrinho.png');
    await contexto.close();
  }
  resultados.tempoLoginMs = [];
  for (let i = 0; i < 3; i++) {
    const { contexto, tempo } = await abrir('performance_glitch_user');
    resultados.tempoLoginMs.push(tempo);
    await contexto.close();
  }
  await writeFile(pasta + 'observacoes-ciclo-2.json', JSON.stringify(resultados, null, 2), 'utf8');
  console.log(JSON.stringify({ ...resultados, sobrenomeVazio: resultados.sobrenomeVazio.includes('Checkout: Overview') ? 'Checkout: Overview' : resultados.sobrenomeVazio.slice(0, 250) }, null, 2));
} finally {
  await navegador.close();
}
