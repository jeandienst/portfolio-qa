# Validação PostgreSQL — cancelamento de pedido

## Cenário

Em uma loja simulada, o pedido 101 foi confirmado, pago e teve seu estoque reduzido. Após o cancelamento e a confirmação do estorno pelo provedor, o estoque deve voltar às quantidades anteriores à venda. O pedido 102 permanece confirmado e pago.

As regras deste exercício assumem um pagamento por pedido, devolução integral dos itens e confirmação imediata do estorno. O script simula essa confirmação. Integração com um provedor de pagamentos e processamento assíncrono ficam fora do escopo.

## Arquivos

| Arquivo | Finalidade |
| --- | --- |
| [executar.sql](executar.sql) | Executa o cenário em uma transação e descarta os dados ao final. |
| [01-dados.sql](01-dados.sql) | Cria tabelas temporárias e dados de exemplo. |
| [02-simular-cancelamento.sql](02-simular-cancelamento.sql) | Simula o cancelamento e repete a operação para verificar a idempotência. |
| [03-consultas.sql](03-consultas.sql) | Consulta pedido, pagamento, devoluções e divergências de quantidade. |
| [04-verificar.sql](04-verificar.sql) | Interrompe a execução se os resultados esperados não forem encontrados. |
| [resultado-execucao.txt](resultado-execucao.txt) | Saída da execução local registrada em PostgreSQL 17.11. |

## Executar

Use PostgreSQL com `psql` instalado e uma conexão a um banco local de testes. Na pasta deste estudo, substitua o usuário e o banco conforme seu ambiente.

```powershell
psql -X -h localhost -p 5432 -U usuario -d banco_de_testes -f executar.sql
```

O script usa tabelas e função temporárias da sessão. As alterações são descartadas ao final com `ROLLBACK`. O código de saída deve ser 0. Uma divergência nas verificações encerra a execução com erro.

## Resultado esperado

- Pedido 101 com status `cancelado` e pagamento `estornado`.
- Mochila com 2 unidades devolvidas e estoque 10, luz com 1 unidade devolvida e estoque 5.
- A consulta de divergências retorna zero linhas.
- A primeira chamada retorna `true` e a repetição retorna `false`, mantendo as quantidades de estoque.
- Pedido 102 permanece `confirmado`, com pagamento `pago` e sem devoluções.

Na [execução registrada](resultado-execucao.txt), as verificações terminaram com código 0. Os dados são sintéticos. A execução demonstra a consistência local do cenário e não valida a integração com um provedor de pagamentos ou concorrência sob carga.
