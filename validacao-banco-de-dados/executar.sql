\set ON_ERROR_STOP on
\echo 'Cenario local de cancelamento de pedido'
BEGIN;
\ir 01-dados.sql
\ir 02-simular-cancelamento.sql
\ir 03-consultas.sql
\ir 04-verificar.sql
ROLLBACK;
\echo 'Verificacoes concluidas; dados temporarios descartados.'
