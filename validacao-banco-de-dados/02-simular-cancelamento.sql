-- Simulacao local de um estorno ja confirmado pelo provedor.
-- O bloqueio do pedido serializa chamadas concorrentes para o mesmo pedido.
CREATE FUNCTION pg_temp.cancelar_pedido(p_id integer) RETURNS boolean
LANGUAGE plpgsql AS $$
DECLARE
    estado text;
BEGIN
    SELECT status INTO STRICT estado FROM pedidos WHERE id = p_id FOR UPDATE;
    IF estado = 'cancelado' THEN
        RETURN false;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pagamentos WHERE pedido_id = p_id AND status = 'pago') THEN
        RAISE EXCEPTION 'Pagamento pago nao encontrado para o pedido %', p_id;
    END IF;

    INSERT INTO devolucoes_estoque (pedido_id, produto_id, quantidade)
        SELECT pedido_id, produto_id, quantidade FROM itens_pedido WHERE pedido_id = p_id;
    UPDATE produtos p SET estoque = p.estoque + i.quantidade
        FROM itens_pedido i WHERE i.pedido_id = p_id AND i.produto_id = p.id;
    UPDATE pagamentos SET status = 'estornado' WHERE pedido_id = p_id;
    UPDATE pedidos SET status = 'cancelado' WHERE id = p_id;
    RETURN true;
END;
$$;
SELECT pg_temp.cancelar_pedido(101) AS cancelado_na_primeira_chamada;
SELECT pg_temp.cancelar_pedido(101) AS cancelado_na_repeticao;
