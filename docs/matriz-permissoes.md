# Matriz de Permissões do Delivery

Esta matriz define quais perfis podem acessar cada rota do sistema Delivery.

| Rota | Visitante | Cliente | Cozinha | Admin |
|---|---|---|---|---|
| GET /produtos e GET /bairros | sim | sim | sim | sim |
| POST /auth/cadastro e /auth/login | sim | sim | sim | sim |
| POST /pedidos | não | sim | não | não |
| GET /pedidos/:id | não | só o seu | sim | sim |
| GET /pedidos (a fila) | não | não | sim | sim |
| PATCH /pedidos/:id/status | não | não | sim | sim |
| POST, PUT e DELETE /produtos | não | não | não | sim |
| GET /relatorios/pedidos.csv | não | não | não | sim |

## Respostas de acesso

- 401 Unauthorized: quando a pessoa não está autenticada.
- 403 Forbidden: quando a pessoa está autenticada, mas não tem permissão para acessar a rota.
