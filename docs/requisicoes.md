## Aula 24 — S3-03: Cadastro e Login

Data dos testes: 02/12/2026
Ambiente: Node.js, Express, bcryptjs e JWT.  
Scrum Master: Integrante 3 (Márcio Vinicius)

| # | Requisição | Resultado | Status |
|---|---|---|---|
| 1 | POST /auth/cadastro válido | 201 Created | Aprovado |
| 2 | POST /auth/cadastro com e-mail duplicado | 400 Bad Request | Aprovado |
| 3 | POST /auth/cadastro com perfil admin | 201, perfil cliente | Aprovado |
| 4 | POST /auth/cadastro com senha curta | 400 Bad Request | Aprovado |
| 5 | POST /auth/login com senha correta | 200 OK + JWT | Aprovado |
| 6 | POST /auth/login com senha incorreta | 401 Unauthorized | Aprovado |
| 7 | GET /auth/eu sem token | 401 Unauthorized | Aprovado |
| 8 | GET /auth/eu com token válido | 200 OK | Aprovado |

### Verificação de armazenamento seguro

Foram analisados três registros em data/usuarios.json.

- Os três registros contêm senhaHash com prefixo bcrypt.
- Nenhum registro possui a propriedade senha em texto puro.
- As respostas HTTP de cadastro e identificação do usuário
  não expuseram a senha nem o hash.

### Conclusão

Os oito cenários funcionais previstos para a Aula 24
foram validados com sucesso no ambiente local.

A autenticação utiliza bcrypt para conferir senhas e JWT
para identificar usuários nas rotas protegidas.

# Requisições da API (Aula 16)
Ligar o servidor: `npm run api`. Testar em outro terminal, no Git Bash.
| # | Requisição | Esperado | Deu certo? |
|---|---|---|---|
| 1 | `curl -i localhost:3000/produtos` | 200, os 5 pratos ativos | sim |
| 2 | `curl -i localhost:3000/produtos/3` | 200, a moqueca | sim |
| 3 | `curl -i localhost:3000/produtos/50` | 404, prato 50 não existe | sim |
| 4 | `POST /pedidos` com 3 acarajés para a Barra às 12h | 201, total 4200 | sim |
| 5 | `POST /pedidos` para Liberdade | 400, não entregamos em Liberdade | sim |
| 6 | `POST /pedidos` com o prato 99 | 400, prato 99 não existe | sim |
| 7 | `curl -i localhost:3000/pedidos/1` | 200, o pedido 1 | sim |
| 8 | `curl -i localhost:3000/pedidos/999` | 404, pedido 999 não existe | sim |
| 9 | `PATCH /pedidos/1/status` com "saiu para entrega" | 200, o pedido com o status novo | sim |
| 10 | `PATCH /pedidos/1/status` com "voando" | 400, status inválido | sim |
| 11 | `PATCH /pedidos/999/status` com "entregue" | 404, pedido 999 não existe | sim |
## Os comandos completos
```bash
curl -i -X POST localhost:3000/pedidos \
-H "Content-Type: application/json" \
-d '{"cliente":"Joana","bairro":"Barra","hora":12,"itens":[{"id":1,"qtd":3}]}'
curl -i -X PATCH localhost:3000/pedidos/1/status \
-H "Content-Type: application/json" \
-d '{"status":"saiu para entrega"}'