-- Falhas interrompem a execucao por ON_ERROR_STOP.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pedidos WHERE id = 101 AND status = 'cancelado') THEN
        RAISE EXCEPTION 'Pedido 101 nao cancelado';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pagamentos WHERE pedido_id = 101 AND status = 'estornado') THEN
        RAISE EXCEPTION 'Pagamento 101 nao estornado';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM produtos WHERE id = 1 AND estoque = 10)
       OR NOT EXISTS (SELECT 1 FROM produtos WHERE id = 2 AND estoque = 5) THEN
        RAISE EXCEPTION 'Estoque incorreto ou devolvido mais de uma vez';
    END IF;
    IF EXISTS (SELECT 1 FROM itens_pedido i LEFT JOIN devolucoes_estoque d
        ON d.pedido_id = i.pedido_id AND d.produto_id = i.produto_id
        WHERE i.pedido_id = 101 AND d.quantidade IS DISTINCT FROM i.quantidade) THEN
        RAISE EXCEPTION 'Devolucao divergente';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pedidos WHERE id = 102 AND status = 'confirmado')
       OR NOT EXISTS (SELECT 1 FROM pagamentos WHERE pedido_id = 102 AND status = 'pago')
       OR EXISTS (SELECT 1 FROM devolucoes_estoque WHERE pedido_id = 102) THEN
        RAISE EXCEPTION 'Pedido nao relacionado foi alterado';
    END IF;
END;
$$;
