# Execução funcional da API

Com Node.js instalado, na raiz deste estudo execute

```powershell
node --test testes/cobranca.test.mjs
```

A execução registrada em 20/12/2026 terminou com 8 testes aprovados e nenhum reprovado. Cada teste inicia um servidor local em porta livre, com dados fictícios novos. [Log de execução](testes-node.txt) contém requisições, respostas e estados observados.

| Cenário | Regra | Dados e resultado esperado | Observado | Estado |
| --- | --- | --- | --- | --- |
| CT01 | RN01 | Data 15/01/2026, 1002 vencida e 1005 aberta | Estados e valores inteiros conferidos | Aprovado |
| CT02 | RN02 | 1001, pagamento de 100 centavos | 422 e fatura aberta sem pagamento | Aprovado |
| CT03 | RN03, RN05 | 12990 centavos, mesma referência repetida | 201, depois 200 com uma baixa; valor divergente 409 | Aprovado |
| CT04 | RN04 | Cancelar 1001 e 1002 | 200 e CANCELADA | Aprovado |
| CT05 | RN04 | Cancelar 1003 e 1004 | 409 para ambos | Aprovado |
| CT06 | RN02 | Valor negativo, referência vazia e ID inexistente | 400 e 404 | Aprovado |

A coleção Postman requer iniciar a API com `node src/server.mjs` e reiniciar o processo antes de cada execução completa para restaurar os dados. Os testes da coleção incluem limite de 2000 ms como referência demonstrativa local. A execução Node valida o contrato HTTP. A execução no aplicativo Postman permanece pendente de verificação.

Os dados são mantidos em memória. Não foram validados processador de pagamentos, banco persistente, concorrência distribuída ou cobrança real. As hipóteses de negócio H01–H03 permanecem pendentes.

## Renovação SaaS

| Cenário | Regra | Dados e resultado esperado | Observado | Estado |
| --- | --- | --- | --- | --- |
| CT07 | RN06 | Renovar assinatura 1 no ciclo 2026-02 e repetir | 201 com fatura de 12990 centavos vencendo em 10/02; 200 com mesmo ID e reutilização | Aprovado |
| CT08 | RN06 | Renovar assinatura 2 cancelada ou ID inexistente | 409 e 404 respectivamente | Aprovado |

Os cenários CT07 e CT08 complementam a cobertura de renovação.

## Coleção Postman executada com Newman

A execução registrada em [newman.json](newman.json) concluiu 12 requisições e 36 asserções sem falhas. A coleção cobre cobrança e renovação SaaS. O teste Node também concluiu 8 de 8 cenários. Os dados são reiniciados ao iniciar o servidor local.

