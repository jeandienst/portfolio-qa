# Plano de testes

## Objetivo e escopo

Avaliar a identificação dos produtos no catálogo, a persistência do carrinho, a validação de dados e a consistência dos valores no checkout simulado.

## Riscos e prioridades

| Risco | Impacto potencial | Prioridade de teste |
| --- | --- | --- |
| Total incorreto | Valor apresentado diverge do esperado | Alta |
| Perda ou manutenção indevida de itens no carrinho | Compra incompleta ou com item indesejado | Alta |
| Avanço com dados obrigatórios ausentes | Fluxo de compra incompleto | Alta |
| Imagens repetidas | Dificuldade para identificar produtos | Média |
| Ordenação incorreta | Dificuldade para encontrar produtos | Média |

As prioridades são estimativas para este estudo. A probabilidade das falhas e seu impacto comercial não foram medidos.

## Cobertura

| Verificação | Estado | Registro |
| --- | --- | --- |
| Catálogo, carrinho e checkout padrão | Executado | [Ciclo 1](resultados-ciclo-1.md) |
| Imagens no perfil de problemas | Executado em Name (A to Z) | [BUG-01](defeitos/BUG-01.md) |
| Adição e remoção com `error_user` | Executado para a remoção de itens | [Ciclo 2](resultados-ciclo-2.md) |
| Preços com `visual_user` | Executado | [BUG-04](defeitos/BUG-04.md) |
| Entrada com `performance_glitch_user` | Três comparações locais | [Ciclo 2](resultados-ciclo-2.md) |
| Ordenação por nome e preço | Executado no perfil padrão | [Ciclo 2](resultados-ciclo-2.md) |
| Associação entre imagem e nome após ordenar | Executado. A automação conferiu a estabilidade das imagens por nome e as quatro ordenações foram revisadas visualmente. | [Ciclo 2](resultados-ciclo-2.md) |
| Remoção e persistência após recarga | Executado | [Ciclo 2](resultados-ciclo-2.md) |
| Campos obrigatórios do checkout | Executado no perfil padrão e em uma combinação com `error_user` | [Ciclo 2](resultados-ciclo-2.md) |
| Tela estreita | Observação visual em 390 × 844 | [Ciclo 2](resultados-ciclo-2.md) |
| Regressão automatizada | Três testes executados no perfil padrão | [Playwright](automacao/README.md) |
| Cálculo e arredondamento do imposto | Pendente de regra de negócio disponível | A soma dos valores exibidos foi conferida. |

Uma avaliação de desempenho com mais amostras e controle de rede permanece pendente. A comparação local inclui a espera pela interface.


