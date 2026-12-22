# Regras de negócio, riscos e refinamento

## Contexto e limites

O estudo usa o [SauceDemo](https://www.saucedemo.com/) para avaliar a jornada de catálogo, carrinho e checkout simulado. O objetivo é ajudar a evitar escolhas incorretas, itens indesejados e divergências de valor. Não há confirmação de cobrança, estoque real ou política fiscal neste estudo.

O mapa combina comportamentos esperados a partir do fluxo demonstrativo com hipóteses para uma operação comercial. As hipóteses exigem validação do Product Manager (PM) antes de virarem critérios de aceite. Os casos citados estão nos [resultados do ciclo 1](resultados-ciclo-1.md) e nos [resultados do ciclo 2](resultados-ciclo-2.md).

## Mapa de regras

| ID | Regra ou hipótese verificável | Base e cobertura |
| --- | --- | --- |
| RN01 | Cada cartão deve associar nome, descrição e imagem do mesmo produto. | Esperado no catálogo demonstrativo. CT06 e [BUG-01](defeitos/BUG-01.md); CT12 cobre associação após ordenar. |
| RN02 | Ao adicionar ou remover um item, a lista e o indicador do carrinho devem refletir a seleção. Após recarga, a seleção deve permanecer. | Comportamento esperado no demo. CT02, CT07 e CT08; [BUG-02](defeitos/BUG-02.md). |
| RN03 | Para o mesmo produto, catálogo e carrinho devem exibir preços consistentes, salvo alteração informada ao usuário. | Consistência observada como expectativa do estudo. CT11 e [BUG-04](defeitos/BUG-04.md). Política de alteração de preço a confirmar. |
| RN04 | O formulário deve impedir o avanço quando nome, sobrenome ou código postal obrigatório estiver vazio. | Expectativa baseada no perfil padrão. CT03, CT09 e CT10; [BUG-03](defeitos/BUG-03.md). Confirmar obrigatoriedade na operação real. |
| RN05 | O total exibido deve corresponder à soma dos itens e do imposto exibido. | CT04 verifica a soma. Alíquota, base e arredondamento do imposto continuam indefinidos. |
| RN06 | Após concluir o checkout simulado, deve aparecer confirmação e o carrinho deve ficar vazio. | Expectativa demonstrativa verificada em CT05. A criação de um pedido real permanece fora do escopo. |
| RN07 | Uma tentativa repetida após perda de conexão deve evitar pedidos ou cobranças duplicadas. | Hipótese para operação real. O demo não comprova criação de pedido ou cobrança. Sem execução. |

## Matriz de riscos

Impactos são estimativas qualitativas para uma loja real. O estudo não mediu perda de receita ou frequência. A prioridade de teste considera a consequência potencial e a cobertura disponível.

| Risco e regra | Consequência para o usuário | Impacto financeiro potencial | Impacto no usuário | Prioridade de teste |
| --- | --- | --- | --- | --- |
| R01 · RN01 · imagem incorreta | Escolher produto diferente do desejado | Médio · possível devolução | Médio | Média |
| R02 · RN02 · remoção falha | Manter item indesejado ou perder seleção | Alto · possível abandono ou reembolso | Alto | Alta |
| R03 · RN03 · preço divergente | Desconfiar do valor ou abandonar a compra | Alto · possível perda de venda | Alto | Alta |
| R04 · RN04 · dados ausentes | Pedido pode avançar com dados incompletos | Médio · possível retrabalho | Médio | Alta |
| R05 · RN05 · total incorreto | Ver valor diferente do esperado | Alto · possível cobrança incorreta | Alto | Alta |
| R06 · RN06 · confirmação inconsistente | Dúvida sobre a conclusão da compra | Alto · possível abandono ou duplicidade | Alto | Alta |
| R07 · RN07 · repetição após desconexão | Possível pedido duplicado ou estado incerto | Alto · possível cobrança duplicada | Alto | Alta, se houver integração real |

## Perguntas de refinamento ao PM

| Pergunta antes da implementação | Risco e decisão necessária |
| --- | --- |
| Qual preço prevalece quando muda entre catálogo e checkout? Por quanto tempo deve ser mantido? | R03 · Definir validade do preço e aviso para nova confirmação. |
| O que a tela deve mostrar se a conexão cair após clicar em finalizar? Como consultar o resultado? | R06/R07 · Definir estado pendente, confirmação e política de nova tentativa. |
| Quais campos de endereço são obrigatórios por país? Há limites de tamanho e formatos aceitos? | R04 · Definir validações e mensagens por campo. |
| Qual é a regra de imposto, a moeda e o arredondamento por item ou pedido? | R05 · Definir exemplos numéricos e casos de fronteira. |
| Quando o estoque é reservado? O que ocorre se a última unidade for comprada por outra pessoa? | R02 · Hipótese para integração real, sem estoque validado no demo. |
| A remoção de item deve persistir entre sessões ou apenas após recarga? | R02 · Definir duração e comportamento entre dispositivos. |
| O que constitui confirmação de pedido e em quanto tempo ela deve aparecer? | R06 · Definir estados e mensagem quando a confirmação demora. |

As decisões sobre imposto, preço, persistência entre sessões, estoque e confirmação real permanecem abertas. A soma dos valores exibidos e os fluxos simulados não validam essas integrações.
