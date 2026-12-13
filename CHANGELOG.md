# CHANGELOG

## [1.2.3] - Candidata à apresentação (13/12/2026)

- CSS responsivo exclusivo da administração e cozinha.
- Histórico com preço unitário, subtotal, entrega, desconto e total.
- Entrega e desconto históricos reconstituídos quando compatíveis com as regras fixas; dados insuficientes são sinalizados.
- Relógio de demonstração mantido. Validação integrada da nova versão pendente.

## [1.2.2] - Candidata à demonstração

- Relógio simulado opcional na área administrativa, desativado por padrão.
- 22 testes aprovados em banco local; Docker e funcionamento do relógio confirmados pela integrante em 13/12/2026.

## [1.2.1] - Candidata à apresentação (13/12/2026)

- Consulta pública de bairros no PostgreSQL e método PUT administrativo de produtos.
- Atualização da matriz de permissões, documentação da API e retrospectivas.
- Correção do script de teste do serviço de pedidos.
- Evidência anterior à alteração de versão: 21 testes automatizados aprovados e validação manual das novas rotas em banco local.
- Pendente: nova execução dos testes e verificação HTTPS da versão 1.2.1; confirmação das revisões e da retrospectiva pela equipe.

## [1.2.0] - Candidata a entrega final

### Adicionado

- Cardapio integrado ao PostgreSQL e Supabase.
- Controle de estoque dos produtos.
- Cotacao antes da confirmacao do pedido.
- Painel administrativo de produtos.
- Painel da cozinha.
- Acompanhamento de pedidos em pagina exclusiva.
- Cadastro de imagens por URL HTTPS.
- Exportacao de relatorios CSV pelo painel administrativo.
- Opcao visual de recuperacao de senha.

### Melhorado

- Migracao do banco sem exclusao dos registros existentes.
- Controle de concorrencia do estoque.
- Backup das cinco tabelas do PostgreSQL.
- Restauracao de teste em ambiente isolado.
- Persistencia da auditoria no Docker.
- Documentacao tecnica e de seguranca.

### Validado

- 21 testes automatizados aprovados.
- Docker, Nginx e HTTPS.
- Oito verificacoes pelo navegador HTTPS.
- Persistencia do catalogo e da auditoria.
- Restauracao de 51 registros ficticios.

### Limitacoes

- Recuperacao de senha apenas visual.
- Certificado autoassinado para laboratorio.
- Ensaio final da apresentacao pendente.


Registro das principais alterações do projeto Delivery dona Ju.

## Histórico das alterações anteriores à integração final

- Cadastro, login com aceite de privacidade e envio do pedido pelo site; registro da forma de pagamento Pix ou dinheiro (PR #128).
- Documentação da API, modelagem, frameworks, implantação e checklist de validação da Aula 35.
- README aponta o roteiro da apresentação e separa o histórico das pendências da versão final.
- Candidata 1.1.0: `/saude` com versão, catálogo no PostgreSQL, prévia do total, baixa de estoque na transação e painel para cozinha e administração.
- Schema e seed para banco novo, migração aditiva para cópia do banco operacional e suíte de integração com banco local descartável.

Registro histórico anterior à preparação da versão 1.2.0.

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

