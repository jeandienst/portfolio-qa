# BUG-01 — Catálogo repete a mesma imagem em produtos diferentes

## Referência visual

**Captura 1 — `standard_user`**

![Catálogo padrão com imagens distintas de mochila e luz de bicicleta](../evidencias/catalogo-standard-user.jpg)

**Captura 2 — `problem_user`**

![Catálogo com a mesma foto de cachorro em produtos diferentes](../evidencias/catalogo-problem-user.jpg)

As capturas são de 19/12/2026. Compare a imagem ao lado do nome de cada produto nos dois perfis.

## Ambiente

- Site — [SauceDemo](https://www.saucedemo.com/)
- Data da reprodução — 19/12/2026
- Navegador — Microsoft Edge no Windows. Versão e resolução do monitor não registradas.
- Perfil de demonstração — `problem_user`

## Como reproduzir

1. Abra https://www.saucedemo.com/ no navegador.
2. No campo **Username**, digite `problem_user`.
3. No campo **Password**, digite `secret_sauce`, a senha pública de demonstração exibida na página.
4. Clique em **Login** e aguarde a página **Products**.
5. Localize **Sauce Labs Backpack**, **Sauce Labs Bike Light** e **Sauce Labs Bolt T-Shirt**.
6. Compare as imagens à esquerda dos nomes. Observe se a mesma foto aparece em produtos diferentes.
7. Para comparar, abra o menu, clique em **Logout** e entre com `standard_user` e a mesma senha de demonstração. Observe as imagens dos mesmos produtos.
8. Se a divergência aparecer, registre uma captura do catálogo e anote o navegador e a resolução.

## Resultado esperado

Cada cartão deve apresentar uma imagem correspondente ao nome e à descrição do produto.

## Resultado observado

No perfil `standard_user`, as imagens dos cartões visíveis correspondiam aos respectivos nomes. No perfil `problem_user`, cartões com nomes e descrições de produtos distintos exibiram a mesma foto de cachorro com uma bola. A foto não correspondia aos produtos listados.

## Relação com a ordenação

Nas duas capturas, a opção selecionada é **Name (A to Z)**. A comparação entre imagem e nome foi feita nessa ordem. As demais opções de ordenação ainda não foram testadas neste cenário.

## Impacto e classificação

- Impacto potencial — dificuldade para identificar produtos pela imagem e possibilidade de escolha equivocada.
- Severidade sugerida — média, pois nomes e preços permaneciam disponíveis.
- Prioridade sugerida — P3 (baixa). Nomes e preços permanecem disponíveis. A equipe pode programar a correção após falhas que afetam a conclusão da compra.
- Estado — reproduzido no ambiente demonstrativo, com capturas comparativas.

