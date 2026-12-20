-- Consultas de validacao para o pedido 101 apos o cancelamento.
SELECT id, status FROM pedidos WHERE id = 101;
SELECT pedido_id, status FROM pagamentos WHERE pedido_id = 101;

-- Compara quantidade comprada e devolvida por produto.
SELECT i.produto_id, p.nome, i.quantidade AS comprada,
       d.quantidade AS devolvida, p.estoque AS estoque_atual
FROM itens_pedido i
JOIN produtos p ON p.id = i.produto_id
LEFT JOIN devolucoes_estoque d ON d.pedido_id = i.pedido_id AND d.produto_id = i.produto_id
WHERE i.pedido_id = 101 ORDER BY i.produto_id;

-- Divergencias devem retornar zero linhas.
SELECT i.pedido_id, i.produto_id, i.quantidade, d.quantidade AS devolvida
FROM itens_pedido i
LEFT JOIN devolucoes_estoque d ON d.pedido_id = i.pedido_id AND d.produto_id = i.produto_id
WHERE i.pedido_id = 101 AND d.quantidade IS DISTINCT FROM i.quantidade;
