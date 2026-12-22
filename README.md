# Portfólio de Quality Assurance.

Estudos demonstrativos de QA funcional, integração e validação de dados. Os resultados identificam o ambiente, as evidências e os limites de cada exercício.

## Estudos de caso

| Domínio | Material | Resultado |
| --- | --- | --- |
| E-commerce | [SauceDemo](estudos-de-caso/saucedemo/README.md) | Dois ciclos funcionais, quatro divergências reproduzidas e três testes automatizados aprovados no perfil padrão na execução registrada. |
| API pública | [Fake Store API](estudos-de-caso/fakestore-api/README.md) | Quatro consultas HTTP 200 e 13 asserções aprovadas na execução registrada. [Coleção Postman](estudos-de-caso/fakestore-api/collection.postman_collection.json) e [relatório](estudos-de-caso/fakestore-api/resultados/newman.json). |
| Banco de dados | [PostgreSQL](validacao-banco-de-dados/README.md) | Cancelamento simulado com verificação de estoque, estorno e repetição. [Saída da execução](validacao-banco-de-dados/resultado-execucao.txt). |
| SaaS de cobrança | [SaaS Fintech](estudos-de-caso/saas-fintech-cobranca/README.md) | 8 testes Node, 12 requisições Newman e conciliação SQL executados. |
| ERP | [Vendas integradas](estudos-de-caso/erp-vendas-integradas/README.md) | 6 testes Node, 18 requisições Newman e conciliação SQL executados. |

## Escopo

SauceDemo e Fake Store são ambientes públicos de demonstração independentes. O cenário SQL usa dados sintéticos e simula a confirmação do estorno. Os estudos não validam cobranças reais ou integrações com provedores de pagamento.

Os materiais incluem instruções de reprodução, observações e limitações. As classificações de impacto são estimativas para os cenários descritos.
