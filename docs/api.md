# API — Delivery Dona Ju

Referência da versão de integração final. Para resultados observados e limitações do ambiente, veja [validação final](validacao-final.md). Para subir o ambiente, consulte o [runbook](runbook-implantacao.md).

- Com Docker e Nginx: `https://localhost:8443`.
- Em desenvolvimento com `npm run api`: `http://localhost:3000`, com `.env` e banco compatíveis. Não use Go Live.
- Envie JSON com `Content-Type: application/json`. Nas rotas protegidas, use `Authorization: Bearer <TOKEN>`. Não copie o token para logs ou evidências.

| Método e caminho | Acesso | Resposta de sucesso / comportamento |
|---|---|---|
| `GET /saude` | Público | 200 quando a API e o banco estão disponíveis; 503 se o banco estiver indisponível. Retorna status, versao, banco e horario. |
| `GET /bairros` | Público | 200, lista os bairros e as taxas em centavos diretamente do PostgreSQL. |
| `GET /produtos` | Público | 200, pratos ativos do PostgreSQL, inclusive os ativos com estoque zero; preço em centavos. |
| `GET /produtos/:id` | Público | 200 para produto ativo; 404 se inexistente ou inativo. |
| `GET /admin/produtos` | Admin | 200, lista completa, incluindo inativos. |
| `GET /admin/produtos/:id` | Admin | 200, detalhe do produto, mesmo inativo. |
| `POST /admin/produtos` | Admin | 201, cria um produto. |
| `PUT /admin/produtos/:id` | Admin | 200, atualiza os dados obrigatórios do produto. |
| `PATCH /admin/produtos/:id` | Admin | 200, edita os campos enviados. |
| `DELETE /admin/produtos/:id` | Admin | 204, desativa sem apagar o histórico. |
| `POST /auth/cadastro` | Público | 201, cria perfil cliente; não devolve senha nem hash. |
| `POST /auth/login` | Público | 200, devolve `{ "token": "..." }`. |
| `GET /auth/eu` | Autenticado | 200, dados da própria conta sem hash. |
| `DELETE /auth/conta` | Cliente | 200, anonimiza a conta e o nome nos pedidos associados. |
| `POST /pedidos/cotacao` | Cliente | 200, calcula subtotal, taxa, desconto e total sem gravar ou reservar estoque. |
| `POST /pedidos` | Cliente | 201, grava pedido e baixa estoque na mesma transação; devolve ID, itens, total e pagamento. |
| `GET /pedidos/meus` | Cliente | 200, lista os próprios pedidos, mais recentes primeiro. |
| `GET /pedidos/:id` | Autenticado | 200, detalhe; o cliente só pode acessar seu próprio pedido. |
| `GET /pedidos` | Cozinha e admin | 200, fila sem pedidos entregues ou cancelados. |
| `PATCH /pedidos/:id/status` | Cozinha e admin | 200, atualiza o status de um pedido existente. |
| `GET /relatorios/pedidos.csv` | Admin | 200, download CSV. Use apenas dados de teste em uma apresentação. |

## Corpos das requisições

- **Cadastro:** `nome`, `email`, `senha` (8–72 caracteres conforme validação do código), `aceitouPrivacidade: true` (booleano) e `telefone` opcional. O aceite registra a data e a versão do aviso. O cadastro público não atribui perfil de cozinha ou admin.
- **Login:** `email` e `senha`.
- **Pedido:** `cliente`, `bairro` (nome completo), `hora` (inteiro de 0 a 23), `itens` (1 a 20 entradas, com `id` inteiro e `qtd` de 1 a 50 por entrada), `pagamento` (`pix` ou `dinheiro`) e `cupom` opcional. O pagamento é registrado, sem cobrança automática.

Exemplo fictício de pedido, sem cupom:

```json
{
  "cliente": "Cliente de Teste",
  "bairro": "Barra",
  "hora": 12,
  "itens": [{ "id": 2, "qtd": 1 }],
  "pagamento": "pix"
}
```

- **Produto (admin):** `nome`, `preco` inteiro de 1 a 1.000.000 centavos, `estoque` inteiro não negativo, `descricao` opcional e `ativo` booleano opcional. Na edição, envie apenas os campos a alterar. Aceita também `imagem_url` opcional, com URL HTTPS de até 2048 caracteres, sem credenciais. O valor nulo remove a imagem personalizada. O corpo das respostas inclui `id`, `nome`, `descricao`, `preco`, `estoque`, `ativo` e `imagem_url`.
- **Cotação:** usa o mesmo corpo do pedido e devolve `subtotal`, `taxa`, `desconto` e `total` em centavos. Na confirmação, mande `totalEsperado` para recusar o pedido se o total tiver mudado desde a cotação.
- **Status:** `{"status":"em preparo"}`. Valores aceitos: recebido, em preparo, saiu para entrega, entregue e cancelado.
- **Erros:** `{ "erro": "mensagem" }`. 400 para validação; 401 para autenticação ausente ou inválida; 403 para perfil não autorizado ou pedido de outro cliente; 404 para recurso ou rota inexistente; 500 para falha interna.

## Regras e limites observados

O mínimo é R$ 30,00 em produtos; o horário aceito é das 11h até antes das 22h. A hora chega no corpo da requisição; a página usa o horário de Salvador. A confirmação revalida preço e estoque, preserva o preço unitário da compra, aplica o desconto quando cabível e bloqueia a venda da última unidade a dois clientes. A cotação não é reserva. Cancelar um pedido não repõe estoque automaticamente; ajuste o estoque na área administrativa, se cabível. A reposição é manual; não há reset automático de estoque por dia.
