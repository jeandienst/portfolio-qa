# BUG-04 — Preço da mochila muda entre catálogo e carrinho

## Referência visual

![Preço da mochila no catálogo](../evidencias/visual-catalogo.png)

![Preço da mochila no carrinho](../evidencias/visual-carrinho.png)

## Ambiente

- [SauceDemo](https://www.saucedemo.com/), perfil `visual_user`.
- Reprodução em 20/12/2026, Microsoft Edge no Windows.

## Como reproduzir

1. Entre com `visual_user` e a senha pública `secret_sauce`.
2. Localize **Sauce Labs Backpack** e anote o preço exibido no cartão.
3. Clique em **Add to cart** nesse produto e abra o carrinho.
4. Compare o preço da mochila no carrinho com o valor anotado no catálogo.

## Resultado esperado

O preço exibido para o mesmo produto deve permanecer consistente entre o catálogo e o carrinho, salvo se houver uma alteração de preço informada ao usuário.

## Resultado observado

Na reprodução capturada, a mochila custava $60.13 no catálogo e $29.99 no carrinho. Em verificações manuais, os valores do catálogo também mudaram ao recarregar a página. Os preços podem variar entre tentativas nesse perfil.

## Impacto e classificação

- Impacto potencial — o usuário pode perder a confiança no valor apresentado antes de comprar.
- Severidade sugerida — alta para um comércio real. O estudo não verificou cobrança real.
- Prioridade sugerida — P1 (alta). Divergências de preço podem provocar abandono e reclamações em uma loja real. Não houve cobrança neste estudo.
- Estado — reproduzido no perfil de demonstração.

