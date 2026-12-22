\set ON_ERROR_STOP on
\echo 'Conciliacao de faturas SaaS - dados sinteticos'
BEGIN;

CREATE TEMP TABLE faturas (
    id integer PRIMARY KEY,
    assinatura_id integer NOT NULL,
    ciclo date NOT NULL,
    vencimento date NOT NULL,
    valor_centavos integer NOT NULL,
    status text NOT NULL
);
CREATE TEMP TABLE tentativas (
    id integer PRIMARY KEY,
    fatura_id integer NOT NULL REFERENCES faturas(id),
    referencia text NOT NULL,
    valor_centavos integer NOT NULL,
    resultado text NOT NULL
);

INSERT INTO faturas VALUES
    (101, 1, '2025-12-01', '2025-12-10', 12990, 'PAGA'),
    (102, 1, '2026-01-01', '2026-01-10', 12990, 'VENCIDA'),
    (103, 2, '2026-01-01', '2026-01-20', 24990, 'ABERTA'),
    (104, 2, '2025-12-01', '2025-12-20', 24990, 'CANCELADA');
INSERT INTO tentativas VALUES
    (1, 101, 'tentativa-1', 12990, 'FALHOU'),
    (2, 101, 'tentativa-2', 12990, 'LIQUIDADO');

-- Cada linha representa uma divergencia a investigar.
CREATE TEMP VIEW divergencias AS
    SELECT 'ciclo_duplicado' AS tipo, min(id) AS fatura_id
    FROM faturas GROUP BY assinatura_id, ciclo HAVING count(*) > 1
    UNION ALL
    SELECT 'valor_invalido', id FROM faturas WHERE valor_centavos <= 0
    UNION ALL
    SELECT 'liquidacao_incompativel', f.id
    FROM faturas f LEFT JOIN tentativas t ON t.fatura_id = f.id AND t.resultado = 'LIQUIDADO'
    GROUP BY f.id, f.status, f.valor_centavos
    HAVING (f.status = 'PAGA' AND (count(t.id) <> 1 OR coalesce(sum(t.valor_centavos), 0) <> f.valor_centavos))
        OR (f.status <> 'PAGA' AND count(t.id) <> 0)
    UNION ALL
    SELECT 'referencia_liquidada_duplicada', min(fatura_id)
    FROM tentativas WHERE resultado = 'LIQUIDADO'
    GROUP BY fatura_id, referencia HAVING count(*) > 1
    UNION ALL
    SELECT 'vencimento_incompativel', id FROM faturas
    WHERE (status = 'ABERTA' AND vencimento < DATE '2026-01-15')
       OR (status = 'VENCIDA' AND vencimento >= DATE '2026-01-15');

SELECT * FROM divergencias ORDER BY fatura_id, tipo;
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM divergencias) THEN
        RAISE EXCEPTION 'Conciliacao com divergencias na base de exemplo';
    END IF;
END;
$$;

-- Controle negativo: uma segunda liquidacao deve ser detectada.
SAVEPOINT controle;
INSERT INTO tentativas VALUES (3, 101, 'tentativa-2', 12990, 'LIQUIDADO');
SELECT * FROM divergencias ORDER BY fatura_id, tipo;
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM divergencias WHERE tipo = 'referencia_liquidada_duplicada' AND fatura_id = 101) THEN
        RAISE EXCEPTION 'Controle negativo nao detectou a duplicidade';
    END IF;
END;
$$;
ROLLBACK TO SAVEPOINT controle;
ROLLBACK;
\echo 'Conciliacao e controle negativo concluidos.'
