# Fake Store API — testes de integração funcional

Coleção Postman 2.1 para leitura de catálogo, produto, categoria e carrinho na API pública de demonstração [Fake Store API](https://fakestoreapi.com/). Este estudo é independente do SauceDemo.

## Cobertura

| Requisição | Validação |
| --- | --- |
| GET /products | Lista não vazia, IDs únicos, títulos e preços finitos não negativos |
| GET /products/1 | Identificador e preço válido |
| GET /products/category/electronics | Categoria e preços dos produtos |
| GET /carts/1 | Identificador, itens e quantidades positivas |

Todas verificam HTTP 200 e tempo abaixo de `limiteMs` (10.000 ms por padrão). O limite é um parâmetro do exercício, sujeito à variação da rede.

## Executar

Importe [a coleção](collection.postman_collection.json) no Postman e execute com suas variáveis de coleção. Para executar com Newman, use Node.js e pnpm nesta pasta.

```powershell
pnpm install --frozen-lockfile
New-Item -ItemType Directory -Force resultados | Out-Null
pnpm test
```

## Resultado registrado

Na execução de 20/12/2026, quatro requisições retornaram HTTP 200 e 13 asserções passaram. O relatório de execução está em [resultados/newman.json](resultados/newman.json). O tempo observado depende do ambiente e da disponibilidade da API.

A API pública pode mudar. A coleção faz consultas de leitura e não verifica operações de pagamento ou regras de sistemas reais.
