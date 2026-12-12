# Modelagem — Delivery Dona Ju

O schema para banco novo é [db/schema.sql](../db/schema.sql). Rode [db/seed.sql](../db/seed.sql) depois. Para banco existente, leia a seção de migração; não aplique o schema novo sobre dados da equipe.

| Entidade | Campos e comportamento |
|---|---|
| `usuarios` | Identidade, e-mail único, nome, telefone opcional, hash, perfil, aceite em JSONB e datas. Os identificadores e o hash podem ser removidos na anonimização. |
| `produtos` | ID, nome único, descrição, preço em centavos, estoque não negativo, flag ativo e campo opcional imagem_url do tipo TEXT. Excluir na API desativa, sem remover a linha. |
| `pedidos` | Vincula a conta por `usuario_id`, com bairro, hora, status, Pix/dinheiro e total em centavos. |
| `pedidos.itens` | Vetor JSONB com ID, nome, quantidade e preço unitário registrado na compra. A edição do catálogo não altera esse histórico. |
| `bairros` e `cupons` | Dados de referência. A taxa e o cupom ainda são calculados pelas regras em `src/regras.js`. |

Um usuário tem vários pedidos. A confirmação bloqueia a conta e os produtos da compra em uma transação PostgreSQL, revalida o valor, baixa o estoque e registra o pedido. Se houver erro, a transação é desfeita. A cotação não altera o banco. O CSV antigo fica no repositório como material de aula e de testes de regras, não como fonte do cardápio da API.

## Caminhos de implantação

- **Banco novo:** execute `db/schema.sql` e `db/seed.sql` em um banco vazio. O schema não apaga tabelas e recusa recriar objetos já existentes.
- **Cópia do banco operacional:** revise [db/migrar-supabase.sql](../db/migrar-supabase.sql). É uma migração aditiva para o modelo de `db/supabase.sql`: verifica colunas, preserva pedidos antigos (pagamento pode estar nulo) e cria o catálogo. Depois de conferir IDs e preços, o seed pode preencher lacunas sem sobrescrever preços ou repor estoque existente. Teste em uma cópia com backup e confira permissões/RLS antes da adoção.
- **Exercício da Aula 17:** o [modelo histórico](../db/historico/README.md) normalizava os dados com `bairro_id` e `itens_pedido` e não atende à API atual. Não execute seus scripts destrutivos no banco do grupo. A migração aditiva recusa esse modelo.
