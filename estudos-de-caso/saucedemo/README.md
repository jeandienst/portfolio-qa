# SauceDemo — Testes funcionais de e-commerce

Avaliação do catálogo, carrinho e checkout simulado do [SauceDemo](https://www.saucedemo.com/). O estudo compara o perfil padrão com perfis de demonstração que apresentam divergências.

## Documentação

- [Regras, riscos e perguntas de refinamento](regras-e-riscos.md)
- [Plano de testes](plano-de-testes.md)
- [Resultados do primeiro ciclo](resultados-ciclo-1.md) e [segundo ciclo](resultados-ciclo-2.md)
- [Usabilidade em tela pequena, preferência escura e rede lenta](ux.md)
- [Automação com Playwright](automacao/README.md)

## Divergências reproduzidas

- [BUG-01 — Imagens repetidas no catálogo](defeitos/BUG-01.md)
- [BUG-02 — Remoção pelo catálogo](defeitos/BUG-02.md)
- [BUG-03 — Checkout com sobrenome vazio](defeitos/BUG-03.md)
- [BUG-04 — Preço divergente entre catálogo e carrinho](defeitos/BUG-04.md)

## Resultados e limites

Os três testes automatizados do perfil padrão passaram na execução registrada. Os quatro relatos incluem passos, capturas e impacto potencial. O checkout é simulado e a regra de cálculo do imposto permanece sem validação.

A avaliação de usabilidade utilizou uma tentativa por condição. A preferência escura do navegador não garante tema escuro na aplicação. A medição com rede simulada inclui navegação e ações automatizadas. Contraste e abandono não foram medidos.
