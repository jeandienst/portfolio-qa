# BUG-03 — Checkout avança com o sobrenome vazio

## Referência visual

![Formulário com nome e código postal preenchidos e sobrenome vazio](../evidencias/error-sobrenome-vazio.png)

![Resumo do checkout após continuar](../evidencias/error-apos-continuar.png)

## Ambiente

- [SauceDemo](https://www.saucedemo.com/), perfil `error_user`.
- Reprodução em 20/12/2026, Microsoft Edge no Windows.

## Como reproduzir

1. Entre no site com `error_user` e a senha pública `secret_sauce`.
2. Adicione **Sauce Labs Bike Light** ao carrinho e abra o carrinho.
3. Clique em **Checkout**.
4. Em **First Name**, digite `Teste`. Deixe **Last Name** vazio.
5. Em **Zip/Postal Code**, digite `12345`.
6. Clique em **Continue** e observe se o formulário permanece aberto.

## Resultado esperado

O checkout deve permanecer no formulário e mostrar que **Last Name** é obrigatório, como ocorreu no perfil padrão ao deixar esse campo vazio.

## Resultado observado

O site abriu **Checkout: Overview** com o sobrenome vazio. Na verificação manual, o resumo exibiu a luz de bicicleta por $9.99, imposto de $0.80 e total de $10.79. A captura do resumo mostra o avanço na reprodução automatizada.

## Impacto e classificação

- Impacto potencial — o pedido pode avançar sem um dado exigido pelo formulário padrão.
- Severidade sugerida — média. O efeito em etapas posteriores não foi avaliado.
- Prioridade sugerida — P2 (média). A urgência depende de confirmar a obrigatoriedade do sobrenome para processamento do pedido. O impacto posterior permanece desconhecido.
- Estado — reproduzido no perfil de demonstração.

