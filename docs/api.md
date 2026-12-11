# API — Delivery Dona Ju

Referência do código em `3b637e2` (PR #128). Os códigos HTTP abaixo descrevem o contrato esperado; não são resultados de testes finais. Para subir o ambiente, consulte o [runbook](runbook-implantacao.md).

- Com Docker e Nginx: `https://localhost:8443`.
- Em desenvolvimento com `npm run api`: `http://localhost:3000`, com `.env` e banco compatíveis. Não use Go Live.
- Envie JSON com `Content-Type: application/json`. Nas rotas protegidas, use `Authorization: Bearer <TOKEN>`. Não copie o token para logs ou evidências.

| Método e caminho | Acesso | Resposta de sucesso / comportamento |
|---|---|---|
| `GET /produtos` | Público | 200, pratos ativos do CSV; preço em centavos. |
| `GET /produtos/:id` | Público | 200, detalhe pelo ID, ou 404 se não existe. A busca por ID não filtra o campo ativo. |
| `POST /auth/cadastro` | Público | 201, cria perfil cliente; não devolve senha nem hash. |
| `POST /auth/login` | Público | 200, devolve `{ "token": "..." }`. |
| `GET /auth/eu` | Autenticado | 200, dados da própria conta sem hash. |
| `DELETE /auth/conta` | Cliente | 200, anonimiza a conta e o nome nos pedidos associados. |
| `POST /pedidos` | Cliente | 201, cria o pedido para o usuário autenticado e devolve ID, itens, total e pagamento. |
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

- **Status:** `{"status":"em preparo"}`. Valores aceitos: recebido, em preparo, saiu para entrega, entregue e cancelado.
- **Erros:** `{ "erro": "mensagem" }`. 400 para validação; 401 para autenticação ausente ou inválida; 403 para perfil não autorizado ou pedido de outro cliente; 404 para recurso ou rota inexistente; 500 para falha interna.

## Limites observados

O servidor calcula o total em centavos: subtotal menos desconto aplicável mais taxa do bairro. O mínimo é R$ 30,00 em produtos; o horário aceito é das 11h até antes das 22h. Cada item persistido carrega seu preço unitário na compra. A hora do pedido chega no corpo da requisição. Não há rota `GET /saude`, cotação antes da confirmação ou CRUD administrativo de produtos registrado no código auditado. A checagem de estoque usa o catálogo em memória; não há baixa persistente. Consulte [modelagem](modelagem.md) e [validação final](validacao-final.md).
