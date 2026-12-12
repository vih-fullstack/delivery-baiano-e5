## v1.1.0 - 11/12/2026

### Adicionado
- Rota GET /saude com versão da API e status do banco.
- Teste automatizado da rota /saude.
- Comando npm run backup para copiar os dados do banco.
- Comando npm run restaurar para testar a restauração.

### Alterado
- Pasta backups/ excluída do Git e do Docker.

### Validação
- 20 testes automatizados aprovados, sem falhas.
- Backup e restauração de 27 usuários e 17 pedidos conferidos com sucesso.

# CHANGELOG

Registro das principais alterações do projeto Delivery dona Ju.

## [Não publicado]

- Cadastro, login com aceite de privacidade e envio do pedido pelo site; registro da forma de pagamento Pix ou dinheiro (PR #128).
- Documentação da API, modelagem, frameworks, implantação e checklist de validação da Aula 35.
- README aponta o roteiro da apresentação e separa o histórico das pendências da versão final.
- Candidata 1.1.0: `/saude` com versão, catálogo no PostgreSQL, prévia do total, baixa de estoque na transação e painel para cozinha e administração.
- Schema e seed para banco novo, migração aditiva para cópia do banco operacional e suíte de integração com banco local descartável.

A tag final deve ser definida após revisão e validação do código que será apresentado. Não foi criada nesta etapa.

## [1.0.0] - 2026-12-10

### Sprint 4

- Integração com PostgreSQL e Supabase.
- Persistência de usuários e pedidos no banco de dados.
- Configuração do Dockerfile e Docker Compose.
- Configuração do Nginx como proxy reverso.
- HTTPS com certificado autoassinado.
- Redirecionamento de HTTP para HTTPS.
- Testes de autenticação e pedidos via HTTPS.
- Verificação da persistência dos dados.
- Atualização da documentação.

### Sprint 3

- Cadastro e login de usuários.
- Autenticação com JWT.
- Proteção de senhas.
- Controle de acesso por perfil.
- Validação de dados.
- Consentimento de privacidade.
- Exclusão de conta.
- Auditoria e documentação LGPD.

### Sprint 2

- Implementação das regras de negócio.
- Cálculo do subtotal e total dos pedidos.
- Taxas de entrega por bairro.
- Cupom de desconto.
- Testes automatizados.

### Sprint 1

- Estrutura inicial do projeto.
- Criação do cardápio.
- Formulário de pedidos.
- Desenvolvimento do HTML e CSS.
- Organização do repositório GitHub.

### Pendência à época da v1.0.0

- Integração do login com o formulário de pedidos do site, incorporada depois no PR #128. A validação final no navegador e no Supabase continua separada.

