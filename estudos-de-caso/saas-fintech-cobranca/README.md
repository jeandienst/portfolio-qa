# SaaS de cobrança — estudo funcional

API local de demonstração para faturamento, pagamento e renovação de assinaturas. O cenário usa valores em centavos e data de referência fixa. Os cinco relatos de bugs são hipotéticos.

## Materiais

- [Regras e riscos](regras-e-riscos.md)
- [Cinco relatos hipotéticos](bug-reports.md)
- [Evidências e resultados](evidencias/README.md)
- [Coleção Postman](collection.postman_collection.json) e [relatório Newman](evidencias/newman.json)
- [Testes Node](testes/cobranca.test.mjs) e [log](evidencias/testes-node.txt)
- [Conciliação PostgreSQL](sql/conciliacao.sql) e [saída da execução](sql/resultado-postgresql.txt)
- [Implementação da API](src/cobrancas.mjs) e [servidor](src/server.mjs)

## Reproduzir

Com Node.js 20 ou superior e pnpm, nesta pasta execute

    pnpm install --frozen-lockfile
    pnpm test

Para executar a coleção com Newman, use pnpm test:postman. O comando inicia e encerra uma API local temporária e grava evidencias/newman.json.

Para usar o aplicativo Postman, inicie a API com pnpm start e importe a coleção. Reinicie a API antes de repetir a coleção completa para restaurar os dados em memória.

Para a conciliação, use um banco PostgreSQL local de testes e substitua usuário e banco no comando

    psql -X -h localhost -U usuario -d banco_de_testes -f sql/conciliacao.sql

## Resultados e limites

A execução registrada aprovou 8 de 8 testes Node. O Newman executou 12 requisições e 36 asserções sem falhas. A verificação SQL terminou com código 0 no PostgreSQL 17.11.

O ciclo e a data são fixos. Não há movimentação de dinheiro ou integração com provedor real. O SQL usa dados sintéticos independentes da API.

