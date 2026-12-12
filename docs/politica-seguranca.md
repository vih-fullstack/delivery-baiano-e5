# Política de Segurança do Delivery Baiano E5

## 1. Objetivo

**Regras verificáveis:**
- Toda nova rota deverá ter suas permissões registradas
  em `docs/matriz-permissoes.md` antes do merge.
- Toda alteração de preços deverá registrar o usuário
  responsável e a data da operação.

Estabelecer regras para proteger os dados dos clientes, garantir a integridade dos pedidos e manter a disponibilidade do sistema Delivery Baiano E5. A aplicação deverá observar os princípios de confidencialidade, integridade, disponibilidade, autenticidade e não repúdio.

## 2. Perfis e permissões

O sistema terá quatro perfis de acesso:

- **Visitante:** consultar produtos e bairros, realizar cadastro e login.
- **Cliente:** criar pedidos e consultar somente os próprios pedidos.
- **Cozinha:** consultar a fila de pedidos e atualizar seus status.
- **Admin:** gerenciar produtos e preços, consultar relatórios e acompanhar pedidos.

As permissões seguirão `docs/matriz-permissoes.md`. Requisições sem autenticação deverão receber HTTP `401`; usuários autenticados sem permissão deverão receber HTTP `403`.

## 3. Senhas

As senhas deverão possuir no mínimo oito caracteres e serão armazenadas exclusivamente como hashes, utilizando a biblioteca `bcryptjs`. O sistema deverá comparar a senha informada no login com o hash armazenado. Senhas em texto puro não poderão ser armazenadas, exibidas em logs ou compartilhadas.

## 4. Segredos e configuração

Credenciais, chaves e senhas de banco de dados deverão permanecer em variáveis de ambiente ou mecanismos seguros de gerenciamento de segredos. O arquivo `.env` não poderá ser enviado ao GitHub. Arquivos de exemplo deverão conter somente valores fictícios.

Credenciais expostas deverão ser substituídas imediatamente.

## 5. Dados dos clientes

O acesso a nomes, telefones, endereços e históricos de pedidos deverá ser restrito aos perfis autorizados. A aplicação deverá coletar somente os dados necessários ao serviço, respeitar a legislação de proteção de dados aplicável e impedir que clientes consultem pedidos de terceiros.

## 6. Cópias de segurança

O ambiente de produção deverá possuir backups periódicos do banco de dados, armazenados em local protegido e acessível somente aos responsáveis. A equipe deverá testar a restauração dos dados periodicamente e documentar o procedimento.

## 7. Se algo der errado

Em caso de incidente, a equipe deverá registrar o ocorrido, identificar os sistemas afetados, conter o problema, proteger as evidências necessárias e corrigir a vulnerabilidade. Credenciais comprometidas deverão ser revogadas ou substituídas. Incidentes envolvendo dados pessoais deverão ser avaliados quanto às obrigações legais de comunicação.

## 8. Quem revisa e quando

O responsável técnico e o revisor designado pela equipe deverão verificar esta política ao final de cada sprint e sempre que houver alterações nas permissões, nas rotas ou no tratamento de dados.

As alterações deverão passar por pull request e revisão de outra pessoa da equipe antes do merge.

## 9. Controles verificados na integração final

- Autenticação JWT e autorização por perfil.
- Proteção das senhas com bcryptjs.
- Validação de URLs HTTPS para imagens de produtos.
- HTTPS local com certificado autoassinado.
- Backup das cinco tabelas do PostgreSQL.
- Restauração de teste em ambiente isolado.
- Persistência dos registros de auditoria no Docker.
- Auditoria das requisições administrativas de produtos.

O registro detalhado dos valores anteriores e novos dos preços, a retenção automática dos logs e o reforço das permissões de produção permanecem como melhorias futuras.
