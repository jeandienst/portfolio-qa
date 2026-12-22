# ERP — vendas integradas

Estudo local de QA do fluxo venda → pedido → estoque → faturamento → recebível. A API simulada mantém os dados em memória. O cenário não emite nota fiscal nem realiza pagamentos reais.

## Materiais

- [Regras de negócio e riscos](regras-e-riscos.md)
- [Quatro relatórios de bugs hipotéticos](bug-reports.md)
- [Evidências e resultados](evidencias/README.md)
- [Testes Node](testes/vendas.test.mjs) e [log 6/6](evidencias/testes-node.txt)
- [Coleção Postman](collection.postman_collection.json) e [relatório Newman](evidencias/newman.json)
- [SQL de conciliação](sql/conciliacao.sql) e [resultado PostgreSQL](sql/resultado-postgresql.txt)
- [Regras na implementação](src/vendas.mjs) e [servidor](src/server.mjs)

## Execução

Com Node.js 20 ou superior e pnpm, execute nesta pasta

    pnpm install --frozen-lockfile
    pnpm test

Execute pnpm test:postman para iniciar uma API temporária, rodar a coleção com Newman e gravar o relatório. Para usar o aplicativo Postman, inicie a API com pnpm start e importe a coleção. Reinicie a API antes de repetir o fluxo no aplicativo.

Para executar a conciliação em um banco local de testes, substitua usuário e banco

    psql -X -h localhost -U usuario -d banco_de_testes -f sql/conciliacao.sql

## Resultados e limites

A execução registrada aprovou 6 de 6 testes Node e 54 asserções em 18 requisições Newman. O SQL terminou com código 0 no PostgreSQL 17.11 e usa dados sintéticos independentes da API.

Os bugs descritos são hipóteses de falha. Os testes demonstram o comportamento local do cenário implementado. Integrações fiscais, pagamentos reais e operação em produção permanecem fora do escopo.

