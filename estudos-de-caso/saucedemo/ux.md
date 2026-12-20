# Usabilidade do checkout

## Escopo e ambiente

Em 20/12/2026, o perfil público standard_user percorreu login, catálogo, carrinho, formulário e resumo do SauceDemo com Microsoft Edge headless e Playwright. Foram usados dados fictícios. O checkout é simulado. Cada condição usou um contexto novo.

| Condição | Observado | Risco e recomendação |
| --- | --- | --- |
| Tela 390 × 844 | O resumo abriu e mostrou item, imposto e total. Não houve rolagem horizontal no resumo. [Captura](evidencias/ux-mobile.png) | Em telas ainda menores, conferir se valores e ações permanecem legíveis e acessíveis. |
| Preferência escura | O navegador informou preferência escura. O resumo abriu sem rolagem horizontal. [Captura](evidencias/ux-dark.png) | Conferir contraste e legibilidade visual em todos os passos. A preferência do navegador não garante tema escuro na aplicação. |
| Rede lenta simulada | Com latência de 400 ms, download de 50.000 bytes/s e upload de 25.000 bytes/s, o catálogo abriu e o resumo ficou acessível. A entrada levou 5.057 ms desde o início da navegação. [Captura](evidencias/ux-slow.png) | A espera pode gerar novos cliques ou abandono. Avaliar indicadores de carregamento e recuperação após interrupção. |

## Limites

Uma tentativa por condição. O tempo inclui navegação e ações automatizadas e não representa uma medição isolada do servidor. A verificação de rolagem horizontal foi feita no resumo. Não foram medidos contraste, leitores de tela, taxa de abandono ou falhas de conexão durante a finalização.

## Procedimento

Com Node.js, dependências de automacao e Edge instalados, use Playwright com channel msedge, viewport de 390 × 844 ou 1280 × 800 e colorScheme dark para a preferência escura. Para a condição lenta, use uma sessão CDP com Network.enable e Network.emulateNetworkConditions com offline false, latency 400, downloadThroughput 50000 e uploadThroughput 25000. Abra https://www.saucedemo.com/, entre com standard_user e a senha pública de demonstração, adicione o primeiro item, abra o carrinho e clique em Checkout. Preencha nome, sobrenome e código postal fictícios, clique em Continue e confira o resumo. As capturas foram salvas no resumo.

[Observações registradas](evidencias/ux-observacoes.json) incluem dimensões, preferência do navegador, tempo até o catálogo e texto do resumo.

## Reproduzir

Na pasta `automacao`, após instalar as dependências e o Edge, execute

```powershell
node scripts/testar-ux.mjs ../evidencias/ux-nova-execucao
```

Escolha uma pasta de saída que ainda não exista. O script salva novas capturas e observações sem substituir as evidências anteriores. A execução de verificação do script em 20/12/2026 terminou com código 0 nas três condições. O catálogo levou 917 ms em tela pequena, 526 ms com preferência escura e 4.971 ms na rede simulada. Os arquivos dessa verificação foram gravados em pasta temporária.
