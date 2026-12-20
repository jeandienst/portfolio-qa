# Casos e resultados 

Data — 19/12/2026. Ambiente — navegador web integrado.

| ID | Ação e resultado esperado | Resultado observado | Estado |
| --- | --- | --- | --- |
| CT01 | Selecionar preço crescente no perfil padrão. Os preços devem ficar em ordem numérica. | 7,99; 9,99; 15,99; 15,99; 29,99; 49,99. | Aprovado |
| CT02 | Adicionar Onesie e Bike Light, recarregar e abrir o carrinho. Ambos devem permanecer. | Indicador mostrou 2 itens após recarga e o carrinho listou ambos. | Aprovado |
| CT03 | Continuar no checkout com campos vazios. Deve aparecer aviso de preenchimento. | Mensagem `Error: First Name is required`. | Aprovado |
| CT04 | Preencher dados fictícios e conferir subtotal e total. | 7,99 + 9,99 = 17,98; imposto exibido 1,44; total 19,42. | Aprovado |
| CT05 | Finalizar o checkout simulado. Deve aparecer confirmação e o carrinho deve ficar vazio. | Tela `Thank you for your order!` e indicador de carrinho vazio. | Aprovado |
| CT06 | Comparar as imagens do catálogo nos perfis padrão e de problemas. Cada imagem deve corresponder ao nome do produto. | No perfil padrão, as imagens dos cartões visíveis correspondiam aos nomes. No perfil de problemas, cartões de produtos distintos exibiram a mesma foto de cachorro. | Reprovado |

No CT04, a soma dos valores exibidos estava correta. A regra de cálculo do imposto não foi validada. O [BUG-01](defeitos/BUG-01.md) traz os detalhes do CT06.

CT06 foi reproduzido no Microsoft Edge. As capturas comparativas estão anexadas ao relato do defeito.

Na comparação, a opção Name (A to Z) estava selecionada. Outras ordenações não foram verificadas em CT06.
