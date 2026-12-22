# Evidências funcionais

Na raiz do estudo, execute `pnpm test` para os testes Node. Cada teste inicia uma instância nova com dados em memória.

[Log Node](testes-node.txt) registra as requisições e respostas observadas. Seis testes passaram.

| Caso | Regras | Esperado | Observado | Estado |
| --- | --- | --- | --- | --- |
| CT01 | RN01–RN03 | Faturar 1001 e repetir sem duplicar | 201/200, saldo 8, recebível 25980 | Aprovado |
| CT02 | RN02 | Recusar 1002 sem alterar saldo | 422, saldo 3 e documentos ausentes | Aprovado |
| CT03 | RN05 | Cancelar e repetir | 200, saldo 10, documentos cancelados | Aprovado |
| CT04 | RN04, RN06 | Baixa parcial recusada, integral idempotente e cancelamento pago recusado | 422/201/200/409, uma baixa | Aprovado |
| CT05 | RN05 | Cancelar aberto sem movimentar estoque | 200, saldo 3; pedido inexistente 404 | Aprovado |
| CT06 | RN01 | Consultar venda e preservar origem após faturamento e cancelamento | Venda 5001 ligada ao pedido 1001, total 25980; inexistente 404 | Aprovado |

## Coleção Postman

A execução com Newman concluiu 18 requisições e 54 asserções sem falhas. Consulte [newman.json](newman.json).

Use `pnpm test:postman` para iniciar uma API temporária, executar a coleção e gravar o relatório. Para usar o aplicativo Postman, inicie a API com `pnpm start`, importe a coleção e reinicie o servidor antes de repetir o fluxo.

O aplicativo gráfico Postman não foi executado nesta verificação. O modelo usa memória e não integra estoque ou pagamentos externos.
