# Resultados do ciclo 2

Data — 20/12/2026. Ambiente — SauceDemo, Microsoft Edge no Windows. As verificações manuais foram complementadas por reproduções e testes automatizados com Playwright.

## Resultados

| Cenário | Resultado observado | Estado |
| --- | --- | --- |
| CT07 — Remover pelo catálogo com `error_user` | Após clicar em **Remove** na mochila, o botão permaneceu em **Remove**, o indicador mostrou 2 e o carrinho listou a mochila e a luz de bicicleta. | Reprovado |
| CT08 — Remover dentro do carrinho e recarregar | A mochila saiu da lista, o indicador caiu para 1 e somente a luz de bicicleta permaneceu após recarregar. | Aprovado |
| CT09 — Deixar o sobrenome vazio com `error_user` | Com nome e código postal preenchidos, **Continue** abriu o resumo do checkout. | Reprovado |
| CT10 — Validar campos no perfil padrão | Com nome e código postal preenchidos, apareceu **Last Name is required**. Com nome e sobrenome preenchidos, apareceu **Postal Code is required**. | Aprovado |
| CT11 — Comparar preços com `visual_user` | Na reprodução capturada, a mochila apareceu por $60.13 no catálogo e $29.99 no carrinho. Os valores do catálogo também mudaram ao recarregar em verificações manuais. | Reprovado |
| CT12 — Ordenar o catálogo padrão | As opções de nome e preço, em ambas as direções, exibiram os respectivos nomes e valores em ordem. | Aprovado |
| CT13 — Percorrer o fluxo em tela estreita | Em 390 × 844, catálogo, carrinho e formulário ficaram organizados verticalmente. Não foram observadas sobreposições nas áreas examinadas. | Aprovado com escopo limitado |
| CT14 — Observar a entrada com `performance_glitch_user` | Em três comparações locais, o perfil padrão levou 0,31 s, 0,18 s e 0,21 s. O perfil lento levou 5,14 s, 5,13 s e 5,19 s do clique em **Login** até o catálogo visível. | Observação registrada |

## Defeitos

- [BUG-02 — Remoção pelo catálogo](defeitos/BUG-02.md)
- [BUG-03 — Sobrenome vazio](defeitos/BUG-03.md)
- [BUG-04 — Preço divergente](defeitos/BUG-04.md)

## Evidências e limites

As capturas de reprodução estão nos relatos dos defeitos. Os valores e tempos da execução automatizada foram registrados em [observacoes-ciclo-2.json](evidencias/observacoes-ciclo-2.json).

A comparação de CT14 alternou os perfis em três tentativas locais, com contextos novos. Os tempos incluem a interação do Playwright e a espera pela interface. A rede não foi isolada e os dados não permitem concluir o tempo de resposta do servidor. Os valores estão em [tempos-entrada.json](evidencias/tempos-entrada.json).

Em CT12, a ordem dos nomes e preços foi conferida. A automação conferiu se cada nome manteve a mesma imagem inicial nas quatro ordenações. As capturas das quatro opções foram revisadas visualmente e as imagens correspondiam aos produtos listados. Em CT13, a observação foi visual e limitada ao tamanho informado. A regra de cálculo do imposto permanece sem requisito para validação.

## Automação

Os [testes com Playwright](automacao/README.md) passaram em uma execução no perfil padrão. Eles conferem persistência e remoção no carrinho, validação e soma dos valores exibidos no checkout e ordenação do catálogo.


## Capturas da ordenação

No perfil padrão, as imagens de mochila, luz de bicicleta, camiseta, jaqueta, body e camiseta vermelha permaneceram associadas aos respectivos nomes ao mudar a ordem. A revisão visual considerou a identificação geral do produto.

- [Nome A–Z](evidencias/standard-ordenacao-az.png)
- [Nome Z–A](evidencias/standard-ordenacao-za.png)
- [Preço crescente](evidencias/standard-ordenacao-lohi.png)
- [Preço decrescente](evidencias/standard-ordenacao-hilo.png)


