# Framework e arquitetura — Delivery Dona Ju

## Escolha implementada

O back-end usa **Express 5** sobre **Node.js**. O [roteamento do Express](https://expressjs.com/en/guide/routing/) permite separar módulos por assunto com `Router` e compor validação, autenticação e autorização antes do controller. Isso atende ao tamanho do projeto e evita migrar a aplicação para atender à rubrica.

| Camada | Responsabilidade |
|---|---|
| `src/app.js` e `src/server.js` | Montar Express, JSON, arquivos estáticos e tratamento de erros; iniciar a API na porta 3000. |
| `src/rotas/` e `src/middlewares/` | Definir URLs, validar entrada e aplicar os perfis permitidos. |
| `src/controllers/` | Traduzir requisição e resposta HTTP. As rotas de produtos acessam o repository do catálogo e aplicam autorização no CRUD administrativo. |
| `src/services/`, `src/models/` e `src/regras.js` | Concentrar autenticação, pedidos, relatórios e regras de negócio. |
| `src/repositories/` e `src/db.js` | Acessar PostgreSQL para usuários, pedidos e produtos, com `pg` e transação na confirmação. |
| `public/` | Interface em HTML, CSS e JavaScript, servida pelo Express na mesma origem da API. |

## Alternativas consideradas na revisão

| Opção | Trade-off para este projeto |
|---|---|
| Manter Express | Aproveita o código e a estrutura que já existem; exige manter validações e documentação de rotas em dia. |
| Trocar para Fastify | A validação baseada em schema poderia organizar contratos HTTP, mas seria necessário adaptar rotas e middlewares e revalidar os fluxos. [Referência](https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/) |
| Trocar para NestJS | Módulos dariam uma convenção de organização mais rígida, mas trariam uma reestruturação desnecessária para esta entrega. [Referência](https://docs.nestjs.com/modules) |

`bcryptjs` protege senhas por hash; `jsonwebtoken` emite e verifica JWT; `node:test` é o executor de testes. Docker empacota a aplicação com Node.js 24 e Nginx termina o HTTPS e encaminha requisições. O Docker Compose organiza os containers e mantém os registros de auditoria em um diretório persistente. A interface também oferece cadastro de imagens por URL HTTPS e exportação de relatórios CSV. Nenhuma troca de framework nem medição de desempenho foi feita nesta etapa.
