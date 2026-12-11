# Modelagem — Delivery Dona Ju

Leitura estática do commit `3b637e2`. Esta página distingue o modelo usado pela API do exercício relacional versionado. Não comprova o estado do Supabase da equipe.

## Modelo esperado pelos repositories

| Entidade | Campos relevantes | Origem no código |
|---|---|---|
| Usuário | `id`, `nome`, `email`, `telefone`, `senha_hash`, `perfil`, `consentimento`, `criado_em`, `removido_em` | `usuarios`, em `usuarioPgRepository.js`. |
| Pedido | `id`, `usuario_id`, `cliente`, `bairro`, `hora`, `itens`, `total_centavos`, `pagamento`, `status`, `criado_em` | `pedidos`, em `pedidoPgRepository.js`. |
| Item do pedido | `id` do produto, `nome`, `qtd`, `precoUnitario` em centavos | Lista serializada na coluna `pedidos.itens`. Guarda o preço da compra. |
| Produto | `id`, `nome`, `preco`, `estoque`, `ativo` | `src/dados/cardapio.csv` lido em memória. O cardápio inicial em HTML é estático. |
| Bairro e cupom | Bairro com taxa em centavos; `PRIMEIRA10` na primeira compra | Regras em `src/regras.js`. |

Relação lógica: um usuário pode ter vários pedidos (`pedidos.usuario_id`); um pedido inclui vários itens; cada item faz referência ao produto pelo ID e preserva nome e preço da compra. O código associa o pedido ao usuário autenticado. A exclusão da conta remove os identificadores previstos em `usuarioPgRepository.js` e substitui o nome do cliente no pedido; não apaga o histórico do pedido.

## Divergência com o SQL versionado

- `db/schema.sql` cria `bairros`, `produtos`, `cupons`, `pedidos` e `itens_pedido`; não cria `usuarios`.
- O SQL normaliza pedidos por `bairro_id`, `cupom_id` e registros em `itens_pedido`. Não cria `usuario_id`, `bairro`, `hora`, `itens` e `pagamento` usados pela API. Também exige campos de pedido que o repository não insere, como `bairro_id`, `subtotal_centavos` e `taxa_entrega_centavos`.
- O campo `forma_pagamento` do SQL não é o `pagamento` usado pela API. Adicionar só `pagamento` não resolve as outras diferenças.
- O seed usa valores antigos de produtos e não gera os usuários do ambiente de teste. A API ainda lê o CSV, não a tabela `produtos`.

**Não execute o schema atual em um banco com dados úteis:** ele começa apagando tabelas. Para a próxima etapa, alinhar o modelo e as migrações, preparar um seed de dados fictícios, conservar preços históricos e validar em um banco descartável. Só depois integrar o cardápio ao PostgreSQL e testar a baixa de estoque junto à gravação do pedido, inclusive quando duas compras disputam a última unidade.
