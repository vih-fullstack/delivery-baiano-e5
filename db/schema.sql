-- Banco novo e vazio; não é migração para um Supabase com dados.
-- Valores monetários em centavos inteiros.
BEGIN;

CREATE TABLE public.usuarios (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome varchar(80) NOT NULL,
    email varchar(120) UNIQUE,
    telefone varchar(11),
    senha_hash varchar(72),
    perfil varchar(7) NOT NULL CHECK (perfil IN ('cliente', 'cozinha', 'admin')),
    consentimento jsonb,
    criado_em timestamptz NOT NULL DEFAULT now(),
    removido_em timestamptz
);

CREATE TABLE public.produtos (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome varchar(80) NOT NULL UNIQUE,
    descricao text,
    preco_centavos integer NOT NULL CHECK (preco_centavos > 0),
    estoque_dia integer NOT NULL DEFAULT 0 CHECK (estoque_dia >= 0),
    ativo boolean NOT NULL DEFAULT true
);

-- Tabelas de referência. O cálculo ainda usa src/regras.js.
CREATE TABLE public.bairros (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome varchar(60) NOT NULL UNIQUE,
    taxa_entrega integer NOT NULL CHECK (taxa_entrega >= 0)
);

CREATE TABLE public.cupons (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo varchar(20) NOT NULL UNIQUE,
    percentual integer NOT NULL CHECK (percentual BETWEEN 1 AND 100),
    apenas_primeira_compra boolean NOT NULL DEFAULT false,
    ativo boolean NOT NULL DEFAULT true
);

CREATE TABLE public.pedidos (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_id integer NOT NULL REFERENCES public.usuarios (id),
    cliente varchar(80) NOT NULL,
    bairro varchar(60) NOT NULL,
    hora integer NOT NULL CHECK (hora BETWEEN 0 AND 23),
    itens jsonb NOT NULL CHECK (jsonb_typeof(itens) = 'array'),
    total_centavos integer NOT NULL CHECK (total_centavos >= 0),
    pagamento varchar(8) NOT NULL CHECK (pagamento IN ('dinheiro', 'pix')),
    status varchar(20) NOT NULL DEFAULT 'recebido'
        CHECK (status IN ('recebido', 'em preparo', 'saiu para entrega', 'entregue', 'cancelado')),
    criado_em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pedidos_usuario_id_idx ON public.pedidos (usuario_id);

-- Sem políticas públicas, as tabelas não expõem dados na Data API do Supabase.
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bairros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;

COMMIT;

-- Imagem opcional dos produtos
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS imagem_url TEXT;
