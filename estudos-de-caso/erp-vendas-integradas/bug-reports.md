# Bugs hipotéticos para triagem

Os relatos são exemplos simulados. As falhas não foram observadas na execução. Os testes reais vinculados passaram conforme evidencias/testes-node.txt.

## BUG-01 Faturamento repetido reduz estoque duas vezes

RN02, CT01. Severidade alta pelo saldo incorreto. Prioridade P1 pelo risco de indisponibilidade artificial.
Com estoque inicial A=10, faturar 1001 duas vezes. Esperado saldo 8 e mesmo recebível. Falha hipotética saldo 6 após repetição. Impacto potencial perda de vendas por saldo subestimado.

## BUG-02 Pedido sem estoque gera recebível

RN02 e RN03, CT02. Severidade alta pela emissão sem disponibilidade. Prioridade P1 pela promessa de entrega inviável.
Faturar 1002 com quatro unidades B e saldo 3. Esperado 422 sem faturamento ou recebível. Falha hipotética emissão de documento com saldo insuficiente. Impacto potencial atraso e cancelamento da venda.

## BUG-03 Cancelamento repetido duplica devolução

RN05, CT03. Severidade alta por divergência de estoque. Prioridade P1 pela possibilidade de vender unidades inexistentes.
Faturar 1001, cancelar duas vezes e consultar a visão integrada. Esperado saldo A=10, documentos cancelados. Falha hipotética saldo 12. Impacto potencial venda acima do estoque disponível.

## BUG-04 Baixa repetida duplica recebimento

RN04 e RN06, CT04. Severidade crítica pela duplicidade financeira. Prioridade P1 pela necessidade de evitar conciliação incorreta.
Faturar 1001 e baixar 3001 duas vezes com valor 25980 e referência baixa-1. Esperado uma baixa e segunda resposta 200. Falha hipotética duas baixas registradas. Impacto potencial divergência contábil e reclamações.
