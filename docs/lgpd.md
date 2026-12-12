# LGPD – Proteção de Dados no Delivery Baiano E5

## 1. Dados pessoais armazenados

O sistema utiliza PostgreSQL para armazenar os dados dos usuários e pedidos. A auditoria é registrada em arquivo.

| Dado | Onde fica | Finalidade |
|---|---|---|
| Nome | Tabela `usuarios` e tabela `pedidos` | Identificar o cliente |
| E-mail | Tabela `usuarios` | Identificar o usuário e permitir o login |
| Telefone | Tabela `usuarios` | Entrar em contato com o cliente |
| Hash da senha | Tabela `usuarios` | Verificar a senha no login |
| Bairro | Tabela `pedidos` | Identificar a região de entrega |
| Dados do pedido | Tabela `pedidos` | Registrar itens, valores, pagamento e status |
| Registros de auditoria | Arquivo `data/auditoria.log` | Registrar ações realizadas no sistema |

O projeto registra o bairro do pedido, mas não possui um campo específico para endereço completo.

## 2. Uso e armazenamento dos dados

Os dados pessoais devem ser utilizados somente para as finalidades necessárias ao funcionamento do delivery, como cadastro, login, atendimento e entrega dos pedidos.

Informações que não forem mais necessárias devem ser avaliadas para exclusão ou anonimização, respeitando as obrigações legais de conservação.

## 3. Direitos dos clientes

O cliente poderá solicitar acesso, correção ou exclusão de seus dados pessoais entrando em contato com a administração do delivery.

Antes de realizar qualquer alteração, a identidade do solicitante deverá ser confirmada para evitar acesso indevido às informações.

## 4. Proteção das informações

As senhas originais não são armazenadas. O sistema utiliza `bcryptjs` para gerar hashes e verificar as senhas durante o login.

O segredo utilizado para gerar os tokens JWT deve permanecer protegido em variável de ambiente. O arquivo `.env` não pode ser enviado ao GitHub.

Tokens, senhas e dados pessoais não devem ser compartilhados em prints, grupos de mensagens ou arquivos sem necessidade e autorização.

## 5. Consentimento e aviso de privacidade

Durante o cadastro, o sistema registra a versão do aviso de privacidade e a data do aceite quando o cliente aceita o aviso.

O registro do consentimento é armazenado junto aos dados do usuário. A equipe deve respeitar a finalidade informada e as bases legais aplicáveis ao tratamento dos dados.

## 6. Exclusão da conta

O cliente autenticado pode solicitar a exclusão da própria conta pela rota `DELETE /auth/conta`.

Conforme a implementação atual, o sistema:
- Substitui o nome do usuário por "Cliente removido".
- Remove o e-mail e o telefone.
- Remove o hash da senha e o registro de consentimento.
- Registra a data da anonimização.
- Substitui o nome do cliente nos pedidos por "Cliente removido".

Os pedidos permanecem armazenados no banco de dados, incluindo o vínculo pelo identificador do usuário. Portanto, a exclusão da conta não significa que todos os registros relacionados ao pedido sejam apagados.

## 7. Auditoria

O sistema registra informações de auditoria em `data/auditoria.log`, por meio do middleware `src/middlewares/auditar.js`.

| Campo | Finalidade |
|---|---|
| `em` | Registrar data e hora da ação |
| `usuarioId` | Identificar o usuário, quando autenticado |
| `perfil` | Identificar o perfil de acesso |
| `metodo` | Registrar o método HTTP utilizado |
| `caminho` | Identificar a rota acessada |
| `status` | Registrar o resultado da requisição |
| `ip` | Registrar o endereço IP |

A auditoria é aplicada às rotas iniciadas por `/auth`, `/pedidos`, `/relatorios` e `/admin/produtos`.

O middleware não registra diretamente senhas, tokens ou o corpo completo das requisições. O acesso aos arquivos de auditoria deve ser restrito às pessoas autorizadas.

**Observação:** o código verificado não comprova uma rotina automática de exclusão dos registros após seis meses. O prazo de retenção deverá ser definido e documentado pela equipe.

## 8. Backup e persistência

Os backups abrangem as cinco tabelas do PostgreSQL e podem conter dados pessoais. Devem permanecer em armazenamento protegido, fora do GitHub e das imagens Docker.

A restauração de teste utiliza exclusivamente um banco local descartável.

O Docker Compose mantém os registros de auditoria no diretório data. A persistência foi validada após a recriação dos containers.

## 9. Recuperação de senha

A interface apresenta a opção Esqueci minha senha com aviso de desenvolvimento futuro. Não há envio de e-mails nem recuperação efetiva de credenciais nesta versão.
