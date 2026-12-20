-- Dados sinteticos. O estoque ja foi reduzido ao confirmar os pedidos.
CREATE TEMP TABLE produtos (
    id integer PRIMARY KEY,
    nome text NOT NULL,
    estoque integer NOT NULL CHECK (estoque >= 0)
);
CREATE TEMP TABLE pedidos (
    id integer PRIMARY KEY,
    status text NOT NULL CHECK (status IN ('confirmado', 'cancelado'))
);
CREATE TEMP TABLE itens_pedido (
    pedido_id integer REFERENCES pedidos(id),
    produto_id integer REFERENCES produtos(id),
    quantidade integer NOT NULL CHECK (quantidade > 0),
    PRIMARY KEY (pedido_id, produto_id)
);
CREATE TEMP TABLE pagamentos (
    pedido_id integer PRIMARY KEY REFERENCES pedidos(id),
    status text NOT NULL CHECK (status IN ('pago', 'estornado'))
);
CREATE TEMP TABLE devolucoes_estoque (
    pedido_id integer REFERENCES pedidos(id),
    produto_id integer REFERENCES produtos(id),
    quantidade integer NOT NULL CHECK (quantidade > 0),
    PRIMARY KEY (pedido_id, produto_id)
);
INSERT INTO produtos VALUES (1, 'Mochila', 8), (2, 'Luz', 4);
INSERT INTO pedidos VALUES (101, 'confirmado'), (102, 'confirmado');
INSERT INTO itens_pedido VALUES (101, 1, 2), (101, 2, 1), (102, 1, 1);
INSERT INTO pagamentos VALUES (101, 'pago'), (102, 'pago');
