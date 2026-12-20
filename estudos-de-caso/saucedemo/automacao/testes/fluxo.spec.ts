import { test, expect, type Page } from '@playwright/test';

async function entrar(page: Page, usuario = 'standard_user') {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill(usuario);
  await page.locator('[data-test="password"]').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByText('Products', { exact: true })).toBeVisible();
}

test('carrinho mantém os itens após recarregar e atualiza a compra', async ({ page }) => {
  await entrar(page);
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  await expect(page.locator('.shopping_cart_badge')).toHaveText('2');
  await page.reload();
  await expect(page.locator('.shopping_cart_badge')).toHaveText('2');
  await page.locator('.shopping_cart_link').click();
  await expect(page.locator('.cart_item')).toHaveCount(2);
  await page.locator('[data-test="remove-sauce-labs-backpack"]').click();
  await expect(page.locator('.cart_item')).toHaveCount(1);
  await expect(page.locator('.cart_item .inventory_item_name')).toHaveText('Sauce Labs Bike Light');
  await page.reload();
  await expect(page.locator('.cart_item .inventory_item_name')).toHaveText('Sauce Labs Bike Light');
});

test('checkout valida campos e apresenta a soma dos itens', async ({ page }) => {
  await entrar(page);
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  await page.locator('.shopping_cart_link').click();
  await page.getByRole('button', { name: 'Checkout' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Error: First Name is required')).toBeVisible();
  await page.locator('[data-test="firstName"]').fill('Teste');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Error: Last Name is required')).toBeVisible();
  await page.locator('[data-test="lastName"]').fill('Exemplo');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Error: Postal Code is required')).toBeVisible();
  await page.locator('[data-test="postalCode"]').fill('12345');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Checkout: Overview')).toBeVisible();
  const precos = await page.locator('.cart_item .inventory_item_price').allTextContents();
  const soma = precos.reduce((total, preco) => total + Math.round(Number(preco.replace('$', '')) * 100), 0);
  const centavos = (texto: string) => Math.round(Number(texto.match(/\d+\.\d{2}/)?.[0]) * 100);
  await expect(page.locator('.summary_subtotal_label')).toBeVisible();
  expect(centavos(await page.locator('.summary_subtotal_label').innerText())).toBe(soma);
  const imposto = centavos(await page.locator('.summary_tax_label').innerText());
  expect(centavos(await page.locator('.summary_total_label').innerText())).toBe(soma + imposto);
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByText('Thank you for your order!')).toBeVisible();
  await expect(page.locator('.shopping_cart_badge')).toHaveCount(0);
});

test('ordenação por preço e nome organiza o catálogo', async ({ page }) => {
  await entrar(page);
  const ordenar = page.locator('[data-test="product-sort-container"]');
  async function imagensPorNome() {
    return await page.locator('.inventory_item').evaluateAll(cartoes =>
      Object.fromEntries(cartoes.map(cartao => [
        cartao.querySelector('.inventory_item_name')?.textContent?.trim(),
        cartao.querySelector('img')?.getAttribute('src'),
      ]))
    );
  }
  const imagensIniciais = await imagensPorNome();
  expect(Object.keys(imagensIniciais)).toHaveLength(6);
  for (const [opcao, campo, crescente] of [
    ['lohi', 'preco', true], ['hilo', 'preco', false],
    ['az', 'nome', true], ['za', 'nome', false],
  ] as const) {
    await ordenar.selectOption(opcao);
    const textos = await page.locator(campo === 'preco' ? '.inventory_item_price' : '.inventory_item_name').allTextContents();
    const valores = campo === 'preco' ? textos.map(t => Number(t.replace('$', ''))) : textos;
    const esperado = [...valores].sort((a, b) => {
      const comparacao = typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b));
      return crescente ? comparacao : -comparacao;
    });
    expect(valores).toEqual(esperado);
    expect(await imagensPorNome()).toEqual(imagensIniciais);
  }
});


