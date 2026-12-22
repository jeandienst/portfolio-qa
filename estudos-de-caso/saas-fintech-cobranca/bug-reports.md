# Relatórios de bugs simulados

Os quatro relatos abaixo são exemplos hipotéticos para treinamento de triagem. As falhas descritas não foram observadas na API entregue. Os testes reais estão em testes/cobranca.test.mjs e seus resultados em evidencias/testes-node.txt. As reproduções indicam como verificar cada hipótese em uma versão com a falha.

## BUG-01 Pagamento repetido gera baixa duplicada

- Regra RN03. Severidade crítica pela duplicidade financeira. Prioridade P1 pela necessidade de impedir novas baixas incorretas.
- Pré-condição fatura 1001 aberta, valor 12990 centavos.
- Enviar POST /faturas/1001/pagamentos com valorCentavos 12990 e referencia pag-01. Repetir o mesmo corpo e consultar a fatura.
- Esperado uma baixa e resposta de reutilização na repetição.
- Falha hipotética duas baixas registradas para a mesma referência.
- Impacto potencial conciliação incorreta e reclamações por cobrança duplicada.
- Verificação relacionada CT03. Evidência real da execução em evidencias/testes-node.txt, com uma única baixa.

## BUG-02 Pagamento parcial encerra fatura

- Regra RN02. Severidade alta pela perda do saldo devido. Prioridade P1 porque afeta receita e conciliação.
- Enviar POST /faturas/1001/pagamentos com valorCentavos 100 e referencia parcial. Consultar a fatura.
- Esperado HTTP 422 e fatura aberta.
- Falha hipotética fatura marcada PAGA após receber apenas 100 centavos.
- Impacto potencial saldo de 12890 centavos sem cobrança.
- Verificação relacionada CT02. Evidência real em evidencias/testes-node.txt.

## BUG-03 Cancelamento altera fatura paga

- Regra RN04. Severidade alta por inconsistência de estado financeiro. Prioridade P1 pelo risco de divergência na conciliação.
- Enviar POST /faturas/1003/cancelamento e consultar a fatura.
- Esperado HTTP 409 e estado PAGA preservado.
- Falha hipotética fatura passa para CANCELADA.
- Impacto potencial divergência entre recebimentos e relatórios.
- Verificação relacionada CT05. Evidência real em evidencias/testes-node.txt registra a rejeição.

## BUG-04 Fatura vencida aparece aberta

- Regra RN01. Severidade média pela classificação incorreta. Prioridade P2, condicionada à frequência de uso do estado em cobranças.
- Com relógio de referência em 15/01/2026, consultar GET /faturas e localizar 1002, vencida em 10/01/2026.
- Esperado estado VENCIDA.
- Falha hipotética estado ABERTA.
- Impacto potencial atrasos na identificação de recebíveis vencidos.
- Verificação relacionada CT01. Evidência real em evidencias/testes-node.txt.

## BUG-05 Renovação repetida cria outra fatura

- Regra RN06. Severidade alta pela possibilidade de duplicidade financeira. Prioridade P1 para evitar novas faturas indevidas.
- Pré-condição assinatura 1 ativa, ciclo 2026-02.
- Enviar POST /assinaturas/1/renovacao duas vezes. Comparar os IDs das faturas retornadas.
- Esperado a primeira resposta 201 e a segunda 200 com reutilização da mesma fatura.
- Falha hipotética a segunda chamada cria outro ID para o mesmo ciclo.
- Impacto potencial duas cobranças para a mesma assinatura e necessidade de conciliação.
- CT07 passou na execução real. O log em evidencias/testes-node.txt mostra o mesmo ID e reutilização na segunda chamada. Este relato é um exemplo hipotético.
