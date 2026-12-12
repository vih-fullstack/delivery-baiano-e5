-- Dados fictícios para o banco criado por db/schema.sql.
-- Repetir este script não sobrescreve dados operacionais nem repõe estoque.
BEGIN;

INSERT INTO public.bairros (nome, taxa_entrega) VALUES
    ('Rio Vermelho', 500), ('Barra', 600), ('Pituba', 700), ('Itapuã', 900)
ON CONFLICT (nome) DO NOTHING;

INSERT INTO public.cupons (codigo, percentual, apenas_primeira_compra) VALUES
    ('PRIMEIRA10', 10, true)
ON CONFLICT (codigo) DO NOTHING;

-- IDs e preços mantêm o vínculo com o catálogo das aulas.
-- Prato 5 ativo com estoque zero para demonstrar "Esgotado".
LOCK TABLE public.produtos IN SHARE ROW EXCLUSIVE MODE;
INSERT INTO public.produtos (id, nome, descricao, preco_centavos, estoque_dia, ativo)
OVERRIDING SYSTEM VALUE VALUES
    (1, 'Acarajé', 'Bolinho de feijão-fradinho frito no dendê.', 1990, 30, true),
    (2, 'Bobó de camarão', 'Creme de aipim com camarão.', 4490, 20, true),
    (3, 'Moqueca de banana', 'Moqueca preparada com banana-da-terra.', 3290, 15, true),
    (4, 'Caruru Baiano', 'Prato tradicional preparado com quiabo.', 3490, 10, true),
    (5, 'Moqueca Baiana de Peixe', 'Peixe preparado com leite de coco e dendê.', 4990, 0, true),
    (6, 'Xinxim de Galinha', 'Prato tradicional baiano preparado com galinha.', 3990, 12, true)
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('public.produtos', 'id'),
    GREATEST((SELECT COALESCE(MAX(id), 1) FROM public.produtos),
             (SELECT last_value FROM public.produtos_id_seq)), true);

-- Sem senhas padrão: crie cliente pelo cadastro com aceite, e cozinha/admin
-- com src/criar-usuario.js usando senhas temporárias locais.
COMMIT;
