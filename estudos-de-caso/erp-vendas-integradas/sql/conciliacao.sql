\set ON_ERROR_STOP on
\echo 'Conciliacao ERP - dados sinteticos'
BEGIN;
CREATE TEMP TABLE produtos (id int PRIMARY KEY, estoque_inicial int, estoque_atual int);
CREATE TEMP TABLE vendas (id int PRIMARY KEY, pedido_id int, total_centavos int);
CREATE TEMP TABLE pedidos (id int PRIMARY KEY, venda_id int, status text);
CREATE TEMP TABLE itens (pedido_id int, produto_id int, quantidade int, preco_centavos int);
CREATE TEMP TABLE faturamentos (id int PRIMARY KEY, pedido_id int, status text, valor_centavos int);
CREATE TEMP TABLE recebiveis (id int PRIMARY KEY, fatura_id int, status text, valor_centavos int);
CREATE TEMP TABLE baixas (recebivel_id int, referencia text, valor_centavos int);
CREATE TEMP TABLE movimentos (pedido_id int, produto_id int, tipo text, quantidade int);

INSERT INTO produtos VALUES (1, 10, 10), (2, 3, 2);
INSERT INTO vendas VALUES (5001, 1001, 25980), (5002, 1002, 31960), (5003, 1003, 7990);
INSERT INTO pedidos VALUES (1001, 5001, 'CANCELADO'), (1002, 5002, 'ABERTO'), (1003, 5003, 'FATURADO');
INSERT INTO itens VALUES (1001, 1, 2, 12990), (1002, 2, 4, 7990), (1003, 2, 1, 7990);
INSERT INTO faturamentos VALUES (2001, 1001, 'CANCELADO', 25980), (2003, 1003, 'EMITIDO', 7990);
INSERT INTO recebiveis VALUES (3001, 2001, 'CANCELADO', 25980), (3003, 2003, 'PAGO', 7990);
INSERT INTO baixas VALUES (3003, 'rec-1003', 7990);
INSERT INTO movimentos VALUES
    (1001, 1, 'SAIDA', 2), (1001, 1, 'DEVOLUCAO', 2), (1003, 2, 'SAIDA', 1);

-- Uma linha identifica uma inconsistencia entre modulos.
CREATE TEMP VIEW divergencias AS
    SELECT 'venda_pedido' AS tipo, p.id AS referencia
    FROM pedidos p LEFT JOIN vendas v ON v.id = p.venda_id
    LEFT JOIN itens i ON i.pedido_id = p.id
    GROUP BY p.id, v.id, v.pedido_id, v.total_centavos
    HAVING v.id IS NULL OR v.pedido_id <> p.id
        OR v.total_centavos <> coalesce(sum(i.quantidade * i.preco_centavos), 0)
    UNION ALL
    SELECT 'estoque' AS tipo, p.id AS referencia
    FROM produtos p LEFT JOIN movimentos m ON m.produto_id = p.id
    GROUP BY p.id, p.estoque_inicial, p.estoque_atual
    HAVING p.estoque_atual <> p.estoque_inicial + coalesce(sum(
        CASE m.tipo WHEN 'SAIDA' THEN -m.quantidade WHEN 'DEVOLUCAO' THEN m.quantidade ELSE 0 END
    ), 0)
    UNION ALL
    SELECT 'total_fatura', f.id
    FROM faturamentos f JOIN itens i ON i.pedido_id = f.pedido_id
    GROUP BY f.id, f.valor_centavos
    HAVING f.valor_centavos <> sum(i.quantidade * i.preco_centavos)
    UNION ALL
    SELECT 'valor_recebivel', r.id
    FROM recebiveis r JOIN faturamentos f ON f.id = r.fatura_id
    WHERE r.valor_centavos <> f.valor_centavos
    UNION ALL
    SELECT 'estado_documentos', p.id
    FROM pedidos p JOIN faturamentos f ON f.pedido_id = p.id
    JOIN recebiveis r ON r.fatura_id = f.id
    WHERE (p.status = 'CANCELADO' AND (f.status <> 'CANCELADO' OR r.status <> 'CANCELADO'))
       OR (p.status = 'FATURADO' AND (f.status <> 'EMITIDO' OR r.status NOT IN ('ABERTO', 'PAGO')))
    UNION ALL
    SELECT 'baixa_incompativel', r.id
    FROM recebiveis r LEFT JOIN baixas b ON b.recebivel_id = r.id
    GROUP BY r.id, r.status, r.valor_centavos
    HAVING (r.status = 'PAGO' AND (count(b.recebivel_id) <> 1 OR coalesce(sum(b.valor_centavos), 0) <> r.valor_centavos))
        OR (r.status <> 'PAGO' AND count(b.recebivel_id) <> 0)
    UNION ALL
    SELECT 'documentos_ausentes', p.id FROM pedidos p
    WHERE (p.status = 'FATURADO' AND NOT EXISTS (SELECT 1 FROM faturamentos f WHERE f.pedido_id = p.id))
       OR EXISTS (SELECT 1 FROM faturamentos f LEFT JOIN recebiveis r ON r.fatura_id = f.id
                  WHERE f.pedido_id = p.id AND r.id IS NULL)
       OR (p.status = 'ABERTO' AND EXISTS (SELECT 1 FROM faturamentos f WHERE f.pedido_id = p.id))
    UNION ALL
    SELECT 'movimento_pedido', i.pedido_id FROM itens i JOIN pedidos p ON p.id = i.pedido_id
    LEFT JOIN movimentos m ON m.pedido_id = i.pedido_id AND m.produto_id = i.produto_id
    GROUP BY i.pedido_id, i.produto_id, i.quantidade, p.status
    HAVING coalesce(sum(CASE WHEN m.tipo = 'SAIDA' THEN m.quantidade ELSE 0 END), 0)
               <> CASE WHEN p.status = 'FATURADO' OR (p.status = 'CANCELADO' AND EXISTS
                       (SELECT 1 FROM faturamentos f WHERE f.pedido_id = i.pedido_id)) THEN i.quantidade ELSE 0 END
        OR coalesce(sum(CASE WHEN m.tipo = 'DEVOLUCAO' THEN m.quantidade ELSE 0 END), 0)
               <> CASE WHEN p.status = 'CANCELADO' AND EXISTS
                       (SELECT 1 FROM faturamentos f WHERE f.pedido_id = i.pedido_id) THEN i.quantidade ELSE 0 END
    UNION ALL
    SELECT 'fatura_duplicada', pedido_id FROM faturamentos GROUP BY pedido_id HAVING count(*) > 1;

SELECT * FROM divergencias ORDER BY tipo, referencia;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM divergencias) THEN
        RAISE EXCEPTION 'Base inicial apresenta divergencias';
    END IF;
END;
$$;

-- Controle negativo com alteracao revertida no mesmo teste.
SAVEPOINT controle;
UPDATE recebiveis SET valor_centavos = valor_centavos + 1 WHERE id = 3003;
SELECT * FROM divergencias ORDER BY tipo, referencia;
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM divergencias WHERE tipo = 'valor_recebivel' AND referencia = 3003) THEN
        RAISE EXCEPTION 'Controle negativo nao detectou valor divergente';
    END IF;
END;
$$;
ROLLBACK TO SAVEPOINT controle;
ROLLBACK;
\echo 'Conciliacao ERP concluida.'



