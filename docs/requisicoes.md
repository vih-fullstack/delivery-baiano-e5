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

```

## Perfis e ataques (Aula 25)

Equipe 5 - Delivery Baiano
Data: 03/12/2026

As requisições foram realizadas utilizando o Git Bash
e a API local do projeto.

| # | Requisição | Esperado | Deu certo? |
|---|---|---|---|
| P1 | POST /pedidos sem token | 401 | Sim - 401, faça login para continuar |
| P2 | POST /pedidos com token da Joana | 201 | Sim - pedido criado com usuarioId 3 |
| P3 | POST /pedidos com token da cozinha | 403 | Sim - perfil sem permissão |
| P4 | GET /pedidos/meus com token da Joana | 200 | Sim - retornou apenas o pedido dela |
| P5 | GET /pedidos/1 com token do Carlos | 403 | Sim - esse pedido não é seu |
| P6 | GET /pedidos/1 com token da cozinha | 200 | Sim - retornou o pedido |
| P7 | GET /pedidos com token da Joana | 403 | Sim - acesso negado |
| P8 | GET /pedidos com token da cozinha | 200 | Sim - retornou a fila |
| P9 | PATCH /pedidos/1/status com token da Joana | 403 | Sim - acesso negado |
| P10 | PATCH /pedidos/1/status com token da cozinha | 200 | Sim - status alterado para em preparo |
| P11 | GET /relatorios/pedidos.csv com token da cozinha | 403 | Sim - acesso negado |
| P12 | GET /relatorios/pedidos.csv com token da Ju | 200 | Sim - retornou o CSV |
| A1 | Login com tentativa de injeção SQL | 401 | Sim - e-mail ou senha inválidos |
| A2 | Cadastro com script no nome | 400 | Sim - nome inválido |
| A3 | Cadastro com e-mail sem arroba | 400 | Sim - e-mail inválido |
| A4 | Pedido com itens contendo null | 400 | Sim - item inválido |
| A5 | Pedido com quantidade em formato de texto | 400 | Sim - quantidade inválida |
| A6 | Cadastro com perfil admin no corpo | 201 | Sim - usuário criado como cliente |
| A7 | Login com objeto no campo e-mail | 401 | Sim - e-mail ou senha inválidos |
| A8 | Pedido com fórmula HYPERLINK no nome | 400 | Sim - nome do cliente inválido |

### Observações

Durante o teste P1, encontramos um erro de digitação
no middleware de autenticação que retornava 500 em vez
de 401. Corrigimos o nome da classe ErroNaoAutenticado
e repetimos o teste com sucesso.

Os testes A4, A5 e A8 precisaram ser repetidos após
gerarmos novamente o token da Joana.

### Resultado final

- Testes de permissões: 12 de 12 aprovados.
- Testes de segurança: 8 de 8 aprovados.
- Total: 20 de 20 aprovados.
- Nenhum erro 500 nos resultados finais.

## Validacao LGPD - Aula 26 (S3-05)

Consolidacao realizada em 12/12/2026, considerando os registros anteriores e os testes complementares no ambiente local.

| ID | Cenario | Esperado | Obtido | Resultado |
|---|---|---|---|---|
| L1 | Cadastro sem consentimento | 400 | 400 | Aprovado |
| L2 | Consentimento como texto | 400 | 400 | Aprovado |
| L3 | Cadastro com consentimento valido | 201 | 201, com data e versao | Aprovado |
| L4 | Acesso ao aviso de privacidade | 200 | 200 | Aprovado |
| L5 | Exclusao sem token | 401 | 401 | Aprovado |
| L6 | Exclusao pelo perfil cozinha | 403 | 403 | Aprovado |
| L7 | Exclusao pelo cliente | 200 | 200, um pedido anonimizado | Aprovado |
| L8 | Login da conta excluida | 401 | 401 | Aprovado |
| L9 | Consulta com token antigo | 401 | 401 | Aprovado |
| L10 | Consulta do pedido anonimizado | 200 | 200, Cliente removido e total preservado | Aprovado |
| L11 | Novo cadastro com o mesmo e-mail | 201 | 201, novo ID | Aprovado |
| L12 | Busca por senhas e JWT na auditoria | 0 ocorrencias | 0 ocorrencias | Aprovado |

### Evidencias complementares

- API de testes executada na porta 3001, versao 1.2.0.
- PostgreSQL local isolado do Supabase.
- Consentimento registrado com data e versao 2026-12-04.
- Pedido ficticio 27 criado com total de 5090 centavos.
- Exclusao do usuario ficticio 58 retornou HTTP 200.
- O pedido manteve seu ID, status e valor, com o nome substituido por Cliente removido.
- Novo cadastro com o mesmo e-mail criou o usuario 59.
- L1, L8 e L9 possuem evidencias anteriores de validacao.
- L4 e L12 foram conferidos no ambiente da aplicacao principal.

Resultado consolidado: 12 de 12 cenarios aprovados.

Os testes complementares utilizaram contas ficticias, sem alterar o banco Supabase. Nenhuma senha ou token foi incluido nesta documentacao.
