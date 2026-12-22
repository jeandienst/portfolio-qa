# Regras de negócio e riscos — cobrança recorrente SaaS

## Escopo

Estudo simulado de cobrança recorrente para uma plataforma SaaS. O relógio de referência é **15/01/2026**. As faturas usam valores inteiros em centavos e os estados ABERTA, VENCIDA, PAGA e CANCELADA. O objetivo é preservar o saldo e comunicar corretamente o resultado de um pagamento ou cancelamento.

As regras RN01–RN06 vêm dos requisitos do estudo. As hipóteses H01–H03 ainda precisam de decisão do Product Manager (PM). A simulação não movimenta dinheiro real e não comprova integração com um provedor de pagamentos.

## Mapa de regras observáveis

| ID | Regra | Exemplo verificável | Objetivo de teste de QA |
| --- | --- | --- | --- |
| RN01 | Uma fatura apresenta valor em centavos inteiros e um dos quatro estados definidos. | R$ 149,90 é representado por 14990 centavos. | Consultar uma fatura e conferir estado e valor. |
| RN02 | O pagamento deve cobrir integralmente o valor da fatura. | Para 14990 centavos, pagar 14990; rejeitar pagamento parcial de 10000. | Verificar pagamento integral e rejeição de valor divergente. |
| RN03 | Repetir a mesma referência e o mesmo valor na mesma fatura é idempotente. | Duas tentativas de 14990 com a mesma referência produzem um único pagamento. | Repetir o pagamento e conferir estado e quantidade de registros. |
| RN04 | Só faturas ABERTA ou VENCIDA podem ser canceladas. | Cancelar uma ABERTA muda seu estado para CANCELADA. Uma PAGA não pode ser cancelada. | Verificar cancelamento nos estados permitidos e rejeição nos demais. |
| RN05 | Uma fatura paga integralmente passa a PAGA. | Após pagamento válido, a consulta mostra PAGA e o valor original em centavos. | Conferir estado após pagamento e após repetição. |
| RN06 | Uma assinatura ativa gera uma única fatura para o ciclo mensal fixo 2026-02. Repetir a renovação reutiliza a fatura; uma assinatura cancelada tem a renovação rejeitada. | Duas solicitações para a mesma assinatura e o ciclo 2026-02 retornam a mesma fatura. | CT07 · Conferir geração, reutilização e rejeição para assinatura cancelada. Cobertura a confirmar no relatório de QA. |

A fronteira exata do vencimento no dia 15/01/2026 e a origem do estado VENCIDA precisam de definição. Os exemplos ilustram os requisitos e a cobertura pretendida. O resultado da execução deve ser consultado no relatório de QA.

## Matriz de riscos

A classificação é qualitativa e representa impacto potencial na operação. A simulação não mede perdas financeiras ou frequência de falhas.

| Risco | Regra | Efeito no negócio | Impacto financeiro | Impacto no usuário | Prioridade de teste |
| --- | --- | --- | --- | --- | --- |
| R01 · unidade monetária incorreta | RN01 | Cobrança em valor divergente | Alto | Alto · valor inesperado | Alta |
| R02 · pagamento parcial aceito | RN02 | Saldo pode ficar incorreto | Alto | Alto · fatura pode parecer quitada | Alta |
| R03 · repetição gera novo pagamento | RN03 | Registro ou cobrança duplicada | Alto | Alto · possível cobrança dupla | Alta |
| R04 · cancelamento indevido | RN04 | Estado de uma fatura paga pode ser alterado | Alto | Alto · histórico incorreto | Alta |
| R05 · estado não muda após pagamento | RN05 | Cobrança pode continuar pendente | Alto | Alto · dúvida sobre quitação | Alta |
| R06 · renovação duplica ou gera fatura após cancelamento | RN06 | Cobrança indevida ou retrabalho para corrigir o ciclo | Alto | Alto · fatura inesperada e perda de confiança | Alta |

## Hipóteses para evolução do produto

| ID | Hipótese a validar | Risco se confirmada e implementada incorretamente |
| --- | --- | --- |
| H01 | O ciclo gera uma fatura por período de assinatura. RN06 cobre parcialmente a hipótese para o ciclo fixo 2026-02. | Fatura ausente ou duplicada, com impacto financeiro alto e confusão para o usuário. |
| H02 | A renovação altera o período de acesso conforme o pagamento. | Acesso interrompido ou mantido indevidamente, com impacto alto para o usuário e potencial perda de receita. |
| H03 | Uma falha ou demora do provedor pode deixar a tentativa pendente até reconciliação. | Usuário repete uma operação de resultado desconhecido, com possível duplicidade financeira. |

A geração para o ciclo fixo tem cobertura prevista em CT07. Calendário variável, mudança de plano, extensão do acesso e falha de provedor permanecem pendentes de definição e validação.

## Perguntas de refinamento ao PM

| Pergunta antes da implementação | Decisão afetada |
| --- | --- |
| A fatura vence no início ou no fim do dia de vencimento? Qual fuso horário vale? | RN01 · Definir a fronteira entre ABERTA e VENCIDA. |
| Qual resposta deve ocorrer ao repetir uma referência com valor diferente na mesma fatura? | RN03 · Definir conflito e comportamento esperado. |
| Uma referência pode aparecer em duas faturas? Qual é o período de retenção da referência? | RN03 · Delimitar a idempotência. |
| Como tratar um pagamento recebido depois de cancelar a fatura? | RN04/RN05 · Definir transições permitidas e retorno. |
| O cancelamento exige estorno de um pagamento já realizado por engano? Quem decide e como se registra? | RN04 · O estudo permite cancelar apenas ABERTA ou VENCIDA. |
| Em que dia a renovação gera a próxima fatura? Como tratar meses curtos ou mudança de plano? | H01/H02 · Definir calendário e valores do ciclo. |
| Uma assinatura cancelada pode ser reativada no mesmo ciclo? Como tratar uma fatura já gerada? | RN06/H01 · Definir o comportamento fora do ciclo fixo simulado. |
| Após uma falha de comunicação, como consultar o resultado e quando permitir nova tentativa? | H03 · Definir reconciliação e comunicação ao usuário. |

As respostas pendentes devem ser encaminhadas ao gestor. Até a decisão, as hipóteses permanecem fora dos critérios de aprovação.
