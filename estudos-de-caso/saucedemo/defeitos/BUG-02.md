# BUG-02 — Remover a mochila pelo catálogo não a retira do carrinho

## Referência visual

![Catálogo antes da remoção](../evidencias/error-catalogo-antes.png)

![Catálogo após clicar em Remove na mochila](../evidencias/error-catalogo-depois.png)

![Carrinho ainda com a mochila e a luz de bicicleta](../evidencias/error-carrinho.png)

## Ambiente

- [SauceDemo](https://www.saucedemo.com/), perfil `error_user`.
- Reprodução em 20/12/2026, Microsoft Edge no Windows.

## Como reproduzir

1. Abra o site e entre com `error_user` e a senha pública `secret_sauce`.
2. No catálogo, clique em **Add to cart** em **Sauce Labs Backpack** e em **Sauce Labs Bike Light**.
3. Confira se o indicador do carrinho mostra 2 itens.
4. No cartão da mochila, clique em **Remove**.
5. Observe o botão da mochila e o indicador do carrinho. Abra o carrinho para conferir os itens.
6. No carrinho, clique em **Remove** na mochila. Recarregue a página e confira a lista novamente.

## Resultado esperado

Ao remover a mochila pelo catálogo, o botão deve voltar a mostrar **Add to cart**, o indicador deve cair para 1 e o carrinho deve conter apenas a luz de bicicleta.

## Resultado observado

Após o clique no catálogo, o botão da mochila continuou como **Remove** e o indicador permaneceu em 2. O carrinho listou a mochila e a luz de bicicleta. Ao remover a mochila dentro do carrinho, restou apenas a luz de bicicleta, inclusive após recarregar a página.

## Impacto e classificação

- Impacto potencial — o usuário pode seguir para a compra com um item que tentou retirar.
- Severidade sugerida — alta, pela possibilidade de manter um item indesejado na compra.
- Prioridade sugerida — P1 (alta). Um item que o usuário tentou retirar permanece no carrinho e pode comprometer a confiança na compra. A remoção no carrinho oferece uma alternativa.
- Estado — reproduzido no perfil de demonstração.

