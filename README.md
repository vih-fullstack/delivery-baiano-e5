# delivery-baiano-e5

Projeto de desenvolvimento de uma plataforma de pedidos e entregas online. O objetivo é simular o ecossistema completo de um app de delivery, integrando catálogo de produtos, formulário de pedido, regras de negócio, acompanhamento de pedidos e painel administrativo ao longo das sprints.

## Integrantes

| Nome | Usuário no GitHub |
|---|---|
| Victória Gabriela Nunes Dos Santos | vih-fullstack |
| Andressa Santos Nascimento | dressasantosn0708-star |
| Márcio Vinicius Esteves Reis | kamikazedojapan |

## Apresentação final — 14/12/2026

Para reproduzir o ambiente avaliado, siga o [runbook de implantação](docs/runbook-implantacao.md). Ele reúne o clone da tag validada, a configuração local, o Docker com Nginx/HTTPS e o teste de fumaça. Veja também [requisitos de implantação](docs/implantacao-requisitos.md) e [registro da validação final](docs/validacao-final.md).

**Atenção:** utilize db/schema.sql para bancos novos. Para bancos existentes, realize o backup e utilize db/migrar-supabase.sql. Não apague as tabelas operacionais.

### Referências do projeto

- [API e perfis](docs/api.md), [modelagem](docs/modelagem.md) e [frameworks](docs/frameworks.md).
- [Política de segurança](docs/politica-seguranca.md), [LGPD](docs/lgpd.md) e [plano de validação](docs/plano-validacao.md).

## Exercícios iniciais (histórico)

O ambiente local usado nesses exercícios requer Node.js 26.

- Abra `public/index.html` no navegador para visualizar o cardápio.
- Use o link **Fazer Pedido** para acessar `public/pedido.html`.
- Execute `node src/calculo.js` para testar o cálculo do pedido no terminal.
- Execute `node exercicios/bugs.js` para conferir a atividade de depuração.

## Situação

O projeto possui cadastro, login, autenticação JWT, acompanhamento de pedidos, rota de saúde, backup e restauração. A integração do catálogo PostgreSQL, controle de estoque, cotação e painel da equipe foi implementada e validada.

Scrum Master da Sprint 1: Victória Gabriela Nunes Dos Santos.

Scrum Master da Sprint 2: Andressa Santos Nascimento.

Scrum Master da Sprint 3: Márcio Vinicius Esteves Reis

## Regras da Dona Ju

- O delivery recebe pedidos das 11h às 22h.
- O pedido mínimo é de R$ 30,00 em itens, sem contar a taxa de entrega.
- O cupom `PRIMEIRA10` dá 10% de desconto nos itens na primeira compra.
- Os pagamentos são realizados em dinheiro ou Pix na entrega.
- O cliente pode consultar o cardápio e acompanhar o status do pedido.
- A taxa de entrega depende do bairro atendido.
- A taxa de entrega e o valor total devem ser informados antes da confirmação do pedido.

## Como contribuir

1. Faça um fork ou clone do repositório.
2. Atualize sua branch `main` com as alterações mais recentes.
3. Crie uma branch para sua tarefa, seguindo o padrão `feat/nome-da-funcionalidade` ou `fix/nome-da-correcao`.
4. Realize as alterações necessárias no código.
5. Faça commits com mensagens claras e padronizadas.
6. Envie sua branch para o GitHub com `git push`.
7. Abra um Pull Request direcionado à branch `main`.
8. Solicite a revisão de outro integrante da equipe.
9. Após a aprovação, faça o merge do Pull Request.

## Desenvolvimento local

Para rodar a API sem Docker, use `npm ci` e `npm run api` na raiz, após configurar o `.env` e um banco de teste compatível. Abra `http://localhost:3000/pedido.html`. `npm start` e `npm run dev` são comandos dos exercícios de terminal, não iniciam a API.

Comandos registrados nas aulas, na pasta do repositório:

    npm install
    npm start
    npm run dev
    npm test
    node src/pedido-agora.js

## Bibliotecas

| Biblioteca | Versão | Para quê | Licença |
|---|---|---|---|
| dayjs | ^1.11.23 | data e hora do pedido em português | MIT |

## npm audit

Rodado em 17/11/2026: `found 0 vulnerabilities`.

## Pedidos em arquivo (histórico da Aula 14)

Nos exercícios antigos, os pedidos ficam em `data/pedidos.json` (fora do Git: cada máquina tem os seus). A API atual usa PostgreSQL.

Para salvar e listar os pedidos:

```bash
node src/salvar-pedido.js
node src/listar-pedidos.js
```

## Testes manuais (Aula 14)

| # | O que fiz | Esperado | Deu certo? |
|---|---|---|---|
| 1 | Apaguei a pasta data e rodei node src/listar-pedidos.js | 0 pedido(s) no arquivo | Sim |
| 2 | Rodei node src/salvar-pedido.js | Pedido 1 gravado: 3 pratos, R$ 46,00 | Sim |
| 3 | Rodei node src/salvar-pedido.js novamente | Pedido 2 gravado: 3 pratos, R$ 46,00 | Sim |
| 4 | Fechei o terminal, abri outro e rodei node src/listar-pedidos.js | 2 pedido(s) no arquivo, #1 e #2 | Sim |
| 5 | Busquei o pedido 99 | O pedido 99 não existe | Sim |

## Banco de dados - PostgreSQL

Os exercícios originais estão em db/historico/.

Para um banco novo e descartável, utilize o schema e o seed atuais. Para um banco existente, faça backup e valide a migração antes de executar alterações.

Consulte docs/runbook-implantacao.md.

## Configuração (.env)

O segredo que assina o token do login fica no `.env`, que não vai para o Git.
Na primeira vez, em cada máquina, na pasta do repositório:

    cp .env.example .env
    node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"

Cole o resultado no `JWT_SEGREDO` do `.env`. Sem o `.env`, o servidor não liga e avisa o que falta.


## Banco de dados - Supabase

A API utiliza PostgreSQL hospedado no Supabase para armazenar usuários e pedidos.

1. Crie um projeto no Supabase.
2. Configure as tabelas do banco de dados.
3. Configure a variável DATABASE_URL no arquivo .env utilizando o Session Pooler.
4. Teste a conexão:

    node src/testar-banco.js

As credenciais do banco não devem ser enviadas ao GitHub.

## Docker, Nginx e HTTPS

Requisitos:

- Docker Desktop em execução.
- Docker Compose.
- OpenSSL.
- Arquivo .env configurado.

### Gerar certificado local

    mkdir -p nginx/certs

    MSYS_NO_PATHCONV=1 openssl req -x509 -nodes -newkey rsa:2048 -days 30 -keyout nginx/certs/chave.pem -out nginx/certs/certificado.pem -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

O certificado é autoassinado e destinado ao ambiente de desenvolvimento.

### Iniciar os containers

    docker compose up -d --build

### Conferir os containers

    docker compose ps

### Acessar o sistema

- HTTPS: https://localhost:8443
- HTTP: http://localhost:8080
- API de produtos: https://localhost:8443/produtos

O Nginx redireciona as requisições HTTP para HTTPS e encaminha as requisições para a API.

### Consultar os logs

    docker compose logs api
    docker compose logs nginx

### Reiniciar a API

    docker compose restart api

### Encerrar os containers

    docker compose down

### Segurança

O arquivo .env e a pasta nginx/certs/ não são enviados ao GitHub.
A API utiliza autenticação JWT e controle de acesso por perfil.

### Evidências anteriores (histórico)

Os registros abaixo foram anotados em etapas anteriores, não na validação da versão final. A equipe registrou a execução da API com Supabase e HTTPS.
Os testes de cadastro, login, criação e consulta de pedidos foram realizados pelo terminal.
Os dados permaneceram disponíveis após reiniciar o container.
O cardápio foi testado em uma tela de celular simulada.

Cadastro, login e autenticação integrados ao formulário de pedidos do site.


## Formas de pagamento

O Delivery Dona Ju aceita exclusivamente Pix e Dinheiro.

A forma de pagamento é obrigatória no envio do pedido,
validada pela API e armazenada no Supabase.

Para atualizar um banco existente, execute no SQL Editor:

```sql
ALTER TABLE public.pedidos
ADD COLUMN IF NOT EXISTS pagamento TEXT
CHECK (pagamento IN ('pix', 'dinheiro'));
```

Pedidos antigos podem permanecer sem forma de pagamento.
O sistema registra a modalidade escolhida, sem processar
transações financeiras automaticamente.

## Testes automatizados

A suíte integrada exige TEST_DATABASE_URL apontando para um PostgreSQL local descartável. Nunca execute esses testes no Supabase compartilhado.

A integração realizada em 12/12/2026 registrou 21 testes aprovados, zero falhas e zero testes ignorados, em PostgreSQL local isolado.

Para conferir a versão final, execute `npm test` e registre o commit, ambiente e resultado em [validação final](docs/validacao-final.md). A lista abaixo preserva o registro anterior; não representa uma nova execução nesta revisão.

### Registro histórico dos testes anteriores

- 20 testes declarados.
- 19 testes aprovados.
- Nenhuma falha.
- Validação de Pix e Dinheiro.
- Bloqueio de pagamentos inválidos ou ausentes.
- Cupom PRIMEIRA10 exclusivo para a primeira compra.
- Autenticação, segurança e privacidade.

## Resultados da integração final

### Funcionalidades disponíveis

- Cadastro e login com JWT.
- Cardápio integrado ao Supabase.
- Controle de estoque.
- Cotação antes da confirmação.
- Pagamento por Pix ou dinheiro.
- Acompanhamento de pedidos.
- Painel da cozinha.
- Painel administrativo.
- Fotos dos produtos por URL HTTPS.
- Exportação de relatórios CSV.
- Rota de saúde.
- Backup das cinco tabelas.
- Auditoria persistente.
- Docker, Nginx e HTTPS.

### Testes realizados em 12/12/2026

- 21 testes automatizados aprovados.
- Zero falhas na execução registrada.
- Oito verificações pelo navegador HTTPS aprovadas.
- Restauração de 51 registros fictícios com rollback.
- Persistência do catálogo e da auditoria.

### Limitações conhecidas

- Recuperação de senha apenas visual.
- Imagens personalizadas por URLs externas.
- Certificado autoassinado para laboratório.
- Ensaio cronometrado da apresentação pendente.

Consulte docs/validacao-final.md para mais informações.
