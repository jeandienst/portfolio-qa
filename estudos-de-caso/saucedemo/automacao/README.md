# Automação funcional

Os testes usam o perfil público `standard_user` do SauceDemo. São executados em sequência no Microsoft Edge e cobrem carrinho, validação do checkout, soma dos valores apresentados e ordenação.

## Pré-requisitos

- Node.js e pnpm instalados.
- Microsoft Edge instalado.
- Acesso ao site https://www.saucedemo.com/.

## Executar

Nesta pasta, instale as dependências e rode os testes.

```powershell
pnpm install --frozen-lockfile
pnpm exec playwright test
```

Para acompanhar a execução no navegador, acrescente `--headed` ao comando de teste.

## Reproduzir as capturas

O script abaixo abre os perfis de demonstração e salva capturas e observações na pasta `../evidencias/`. Ele substitui os arquivos de captura do ciclo 2. Os preços do perfil visual podem mudar a cada execução.

```powershell
node scripts/registrar-evidencias.mjs
```

Os testes de regressão ficam em `testes/fluxo.spec.ts`. O script de evidências registra o comportamento dos perfis com problemas e não substitui as asserções dos testes de regressão. Em caso de falha, o Playwright mantém o rastreamento em `test-results/`.

Para gerar as capturas de ordenação ou repetir a comparação local dos tempos de entrada, execute os comandos abaixo. As capturas e os tempos anteriores serão substituídos.

```powershell
node scripts/capturar-ordenacao.mjs
node scripts/medir-entrada.mjs
```
