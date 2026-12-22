# Regras de negócio e riscos — vendas integradas no ERP

## Escopo

Estudo simulado do fluxo venda → pedido → faturamento com baixa de estoque → recebível → baixa financeira. O cancelamento antes da liquidação compensa os efeitos do faturamento. Valores monetários são inteiros em centavos.

O faturamento e o recebível são registros internos da simulação. O estudo não emite nota fiscal real, não movimenta dinheiro e não inclui reserva separada de estoque. Os exemplos abaixo definem objetivos de teste, cuja execução deve ser consultada no relatório de QA.

## Mapa de regras observáveis

| ID | Regra do estudo | Exemplo verificável | Objetivo de teste de QA |
| --- | --- | --- | --- |
| RN01 | A venda origina um pedido rastreável. | Uma venda com 2 unidades gera um pedido associado à venda. | Conferir vínculo, produto, quantidade e valor entre venda e pedido. |
| RN02 | O estoque é baixado no faturamento do pedido. | Com 10 unidades e pedido de 2, o saldo passa a 8 ao faturar. | Conferir saldo antes do faturamento e após a baixa. |
| RN03 | O faturamento gera um recebível associado ao pedido pelo valor em centavos. | 2 unidades de 7495 centavos geram recebível de 14990, sem ajustes adicionais no exemplo. | Conferir vínculo e valor do recebível com os itens do pedido. |
| RN04 | A baixa financeira liquida o recebível correspondente. | A baixa de 14990 liquida o recebível de 14990. | Conferir situação e valor após a baixa financeira. |
| RN05 | O cancelamento antes da liquidação compensa a baixa de estoque e a cobrança gerada. | Após faturar 2 unidades, cancelar devolve 2 ao saldo e impede a liquidação do recebível cancelado. | Conferir estoque e recebível após cancelar o pedido faturado. |
| RN06 | Um recebível liquidado não segue pelo cancelamento anterior à liquidação. | Tentar cancelar um pedido já liquidado preserva a baixa financeira e o saldo de estoque. | Verificar rejeição após liquidação e ausência de compensação indevida. |

## Matriz de riscos

A classificação é qualitativa para uma operação comercial hipotética. Não foram medidos prejuízo real ou frequência de falhas.

| Risco | Regra | Efeito no negócio | Impacto financeiro | Impacto no usuário | Prioridade de teste |
| --- | --- | --- | --- | --- | --- |
| R01 · pedido sem vínculo | RN01 | Dificuldade para rastrear a venda e conciliar os dados | Médio · retrabalho | Médio · dificuldade para localizar o pedido | Média |
| R02 · baixa de estoque ausente ou incorreta | RN02 | Saldo físico e saldo do sistema divergem | Alto · venda sem estoque ou perda de venda | Alto · pedido pode ficar sem atendimento | Alta |
| R03 · recebível com valor ou vínculo incorreto | RN03 | Receita a receber fica divergente | Alto · cobrança incorreta | Alto · valor inesperado | Alta |
| R04 · baixa financeira incorreta | RN04 | Título pode permanecer em aberto após pagamento | Alto · conciliação incorreta | Alto · possibilidade de cobrança repetida | Alta |
| R05 · compensação incompleta | RN05 | Estoque ou recebível permanece incorreto após cancelamento | Alto · perda de saldo ou cobrança indevida | Alto · pedido cancelado ainda gera cobrança | Alta |
| R06 · cancelamento após liquidação | RN06 | Histórico financeiro e estoque podem divergir | Alto · necessidade de ajuste financeiro | Alto · situação do pagamento incerta | Alta |

## Perguntas de refinamento ao PM

| Pergunta antes da implementação | Decisão afetada |
| --- | --- |
| Quando o pedido deve ser criado se a venda falhar durante a gravação? | RN01 · Definir consistência e tratamento da tentativa incompleta. |
| O que acontece se o saldo disponível for menor que a quantidade no momento do faturamento? | RN02 · Definir rejeição e comunicação ao operador. |
| Descontos, frete e impostos compõem o recebível? Como arredondar por item? | RN03 · Definir cálculo e exemplos em centavos. |
| A baixa aceita pagamentos parciais, juros ou descontos? | RN04 · Definir liquidação e tratamento de diferenças. |
| Como reconciliar se a compensação falhar depois de alterar o estoque? | RN05 · Definir recuperação e visibilidade do cancelamento. |
| Como estornar uma venda já liquidada e quem autoriza o ajuste? | RN06 · Definir processo financeiro próprio. |

## Hipóteses e limites

As regras de desconto, tributação, pagamento parcial, concorrência de faturamento, repetição de operações e estorno após liquidação exigem decisões adicionais. Os exemplos usam valor integral sem ajustes. As perguntas acima permanecem abertas para o gestor encaminhar ao cliente. A simulação não comprova emissão fiscal, integração bancária ou recuperação em produção.
