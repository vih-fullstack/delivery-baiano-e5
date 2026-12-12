-- Para um banco EXISTENTE baseado em db/supabase.sql, após revisar uma cópia com backup.
-- Não aplicar no modelo da Aula 17 nem em banco novo (use schema.sql nesse caso).
BEGIN;

DO $$
DECLARE pendencias text;
BEGIN
    SELECT string_agg(format('%I.%I', req.tabela, req.coluna), ', ' ORDER BY req.tabela, req.coluna)
    INTO pendencias
    FROM (VALUES
      ('usuarios','id',ARRAY['int4']), ('usuarios','nome',ARRAY['varchar','text']),
      ('usuarios','email',ARRAY['varchar','text']), ('usuarios','telefone',ARRAY['varchar','text']),
      ('usuarios','senha_hash',ARRAY['varchar','text']), ('usuarios','perfil',ARRAY['varchar','text']),
      ('usuarios','consentimento',ARRAY['jsonb']), ('usuarios','criado_em',ARRAY['timestamptz']),
      ('usuarios','removido_em',ARRAY['timestamptz']),
      ('pedidos','id',ARRAY['int4']), ('pedidos','usuario_id',ARRAY['int4']),
      ('pedidos','cliente',ARRAY['varchar','text']), ('pedidos','bairro',ARRAY['varchar','text']),
      ('pedidos','hora',ARRAY['int4']), ('pedidos','itens',ARRAY['jsonb']),
      ('pedidos','total_centavos',ARRAY['int4']), ('pedidos','status',ARRAY['varchar','text']),
      ('pedidos','criado_em',ARRAY['timestamptz'])
    ) AS req(tabela,coluna,tipos)
    WHERE NOT EXISTS (SELECT 1 FROM information_schema.columns c
      WHERE c.table_schema = 'public' AND c.table_name = req.tabela
        AND c.column_name = req.coluna AND c.udt_name = ANY(req.tipos));
    IF pendencias IS NOT NULL THEN
      RAISE EXCEPTION 'Banco não corresponde ao modelo operacional; abortado. Verifique: %', pendencias;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns c
      WHERE c.table_schema = 'public' AND c.table_name = 'pedidos'
        AND c.column_name = 'pagamento' AND c.udt_name NOT IN ('text','varchar')) THEN
      RAISE EXCEPTION 'Tipo de pedidos.pagamento não suportado; migração abortada.';
    END IF;
END $$;

ALTER TABLE public.pedidos ADD COLUMN IF NOT EXISTS pagamento text;
-- Pedidos anteriores podem continuar sem pagamento; a API exige Pix ou dinheiro nos novos.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint
      WHERE conrelid = 'public.pedidos'::regclass AND conname = 'pedidos_pagamento_operacional_check') THEN
      ALTER TABLE public.pedidos ADD CONSTRAINT pedidos_pagamento_operacional_check
        CHECK (pagamento IN ('pix','dinheiro'));
    END IF;
END $$;
CREATE INDEX IF NOT EXISTS pedidos_usuario_id_idx ON public.pedidos (usuario_id);

CREATE TABLE IF NOT EXISTS public.produtos (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome varchar(80) NOT NULL UNIQUE,
    descricao text,
    preco_centavos integer NOT NULL CHECK (preco_centavos > 0),
    estoque_dia integer NOT NULL DEFAULT 0 CHECK (estoque_dia >= 0),
    ativo boolean NOT NULL DEFAULT true
);
DO $$
BEGIN
  IF pg_get_serial_sequence('public.produtos','id') IS DISTINCT FROM 'public.produtos_id_seq' OR EXISTS (
    SELECT 1 FROM (VALUES ('id','int4'), ('nome','varchar'), ('descricao','text'),
      ('preco_centavos','int4'), ('estoque_dia','int4'), ('ativo','bool')) req(coluna,tipo)
    WHERE NOT EXISTS (SELECT 1 FROM information_schema.columns c
      WHERE c.table_schema = 'public' AND c.table_name = 'produtos'
        AND c.column_name = req.coluna AND c.udt_name = req.tipo)
  ) THEN
    RAISE EXCEPTION 'Tabela de produtos incompatível; migração abortada.';
  END IF;
END $$;
ALTER TABLE public.produtos ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.bairros (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome varchar(60) NOT NULL UNIQUE,
    taxa_entrega integer NOT NULL CHECK (taxa_entrega >= 0)
);
CREATE TABLE IF NOT EXISTS public.cupons (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo varchar(20) NOT NULL UNIQUE,
    percentual integer NOT NULL CHECK (percentual BETWEEN 1 AND 100),
    apenas_primeira_compra boolean NOT NULL DEFAULT false,
    ativo boolean NOT NULL DEFAULT true
);
ALTER TABLE public.bairros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS imagem_url TEXT;

COMMIT;
