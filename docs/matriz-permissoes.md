# Matriz de Permissões do Delivery

Esta matriz define quais perfis podem acessar cada rota do sistema Delivery.

| Rota | Visitante | Cliente | Cozinha | Admin |
|---|---|---|---|---|
| GET /saude, /bairros, /produtos e /produtos/:id | sim | sim | sim | sim |
| POST /auth/cadastro e /auth/login | sim | sim | sim | sim |
| GET /auth/eu | não | sim | sim | sim |
| DELETE /auth/conta | não | sim (própria conta) | não | não |
| POST /pedidos e POST /pedidos/cotacao | não | sim | não | não |
| GET /pedidos/meus | não | só os seus | não | não |
| GET /pedidos/:id | não | só o seu | sim | sim |
| GET /pedidos (a fila) | não | não | sim | sim |
| PATCH /pedidos/:id/status | não | não | sim | sim |
| GET, POST em /admin/produtos e GET, PUT, PATCH, DELETE em /admin/produtos/:id | não | não | não | sim |
| GET /relatorios/pedidos.csv | não | não | não | sim |

| GET /demonstracao | sim | sim | sim | sim |
| POST /admin/demonstracao (somente modo habilitado) | não | não | não | sim |

## Respostas de acesso

- 401 Unauthorized: quando a pessoa não está autenticada.
- 403 Forbidden: quando a pessoa está autenticada, mas não tem permissão para acessar a rota.
