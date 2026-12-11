# LGPD – Inventário de Dados Pessoais

## 1. Inventário dos dados

A API atual usa PostgreSQL para usuários e pedidos. Referências a arquivos de dados em evidências de aulas anteriores descrevem outros ambientes, não a implantação atual.

| Dado | Onde fica | Para quê | Base legal | Quem vê | Até quando |
|---|---|---|---|---|---|
| E-mail | tabela `usuarios` | Identificar o usuário e fazer login | Execução de contrato | Sistema e responsável pelo projeto | Enquanto a conta existir |
| Nome | tabelas `usuarios` e `pedidos` | Identificar o cliente | Execução de contrato | Sistema e responsável pelo atendimento | Enquanto necessário para a conta ou pedido |
| Telefone | tabela `usuarios` | Contato com o cliente | Execução de contrato | Sistema e responsável pelo atendimento | Enquanto a conta existir ou for necessário |
| Bairro | tabela `pedidos` | Identificar a região de entrega | Execução de contrato | Responsáveis pelo atendimento e entrega | Enquanto o pedido precisar ser mantido |
| Senha (hash) | tabela `usuarios` | Verificar a senha no login | Execução de contrato | Sistema | Enquanto a conta existir |

**Observação:** o projeto registra o bairro do pedido, mas não possui um campo específico de endereço completo.

## 2. O que dá para deixar de guardar?

Os dados pessoais que não forem mais necessários para o funcionamento da conta ou para o atendimento dos pedidos podem ser excluídos, respeitando possíveis obrigações legais de conservação.

Também é importante evitar guardar informações que não sejam necessárias para o serviço de entrega.

## 3. Como o cliente pede para ver ou apagar?

O cliente pode entrar em contato com o responsável pelo Delivery Baiano e solicitar acesso aos seus dados ou a exclusão das informações pessoais.

O pedido deve ser analisado antes da exclusão, verificando se existe alguma obrigação legal que exija a conservação dos dados.

## 4. O que nunca sai do sistema?

A senha original do cliente nunca deve ser armazenada ou exibida. O sistema guarda somente o hash da senha, que é utilizado para verificar o login.

O segredo utilizado para gerar os tokens também deve permanecer protegido no arquivo `.env`, que não deve ser enviado ao GitHub.

Os dados pessoais devem ser protegidos contra acesso não autorizado.


# LGPD no Delivery

Equipe e5 - versão de 03/12/2026

## 1. Os dados pessoais que o sistema guarda

| Dado | Onde fica | Para quê | Base legal | Quem vê | Até quando |
|---|---|---|---|---|---|
| E-mail | data/usuarios.json | Entrar no sistema (login) | Execução do contrato | O próprio cliente | Enquanto a conta existir |
| Nome | data/usuarios.json e registro dos pedidos | Identificar o cliente | Execução do contrato | Cliente e pessoas autorizadas | Enquanto for necessário para o cadastro e os pedidos |
| Telefone | data/usuarios.json | Entrar em contato com o cliente, quando necessário | Execução do contrato, quando necessário ao serviço | Pessoas autorizadas | Enquanto for necessário para o atendimento |
| Endereço de entrega (bairro) | Registro dos pedidos | Identificar o local da entrega | Execução do contrato | Pessoas autorizadas responsáveis pelo pedido | Enquanto for necessário para a entrega e as obrigações legais |
| Senha (só o hash) | data/usuarios.json | Permitir o acesso seguro à conta | Execução do contrato | Sistema de autenticação | Enquanto a conta existir |

## 2. O que a equipe pode deixar de guardar

A equipe pode deixar de guardar informações que não são necessárias para o funcionamento do delivery. O telefone, por exemplo, pode ser opcional quando não houver necessidade de entrar em contato com o cliente.

Também não é necessário guardar a senha original do usuário, apenas o hash. Os dados de pedidos antigos não devem ficar armazenados por tempo indeterminado sem uma finalidade.

## 3. Como o cliente pede para ver, corrigir ou apagar os dados dele

O cliente poderá entrar em contato com a administração do delivery para solicitar acesso aos seus dados, corrigir informações incorretas ou pedir a exclusão dos dados pessoais.

Antes de realizar qualquer alteração, será necessário confirmar a identidade do cliente para evitar que outras pessoas tenham acesso às suas informações. A exclusão deverá respeitar as obrigações legais de armazenamento.

## 4. O que nunca sai do sistema

As senhas, os hashes, os tokens de acesso e o segredo JWT não devem ser compartilhados.

Os dados pessoais dos clientes também não devem ser divulgados em prints, grupos de WhatsApp ou planilhas sem autorização e necessidade.

Os arquivos que possuem informações pessoais e o arquivo .env não devem ser enviados ao GitHub. Cada integrante deve respeitar as permissões de acesso e a política de segurança da equipe.


# LGPD no Delivery

Equipe e5 - versão de 03/12/2026

## 1. Os dados pessoais que o sistema guarda

| Dado | Onde fica | Para quê | Base legal | Quem vê | Até quando |
|---|---|---|---|---|---|
| E-mail | data/usuarios.json | Entrar no sistema (login) | Execução do contrato | O próprio cliente | Enquanto a conta existir |
| Nome | data/usuarios.json e registro dos pedidos | Identificar o cliente | Execução do contrato | Cliente e pessoas autorizadas | Enquanto for necessário para o cadastro e os pedidos |
| Telefone | data/usuarios.json | Entrar em contato com o cliente, quando necessário | Execução do contrato, quando necessário ao serviço | Pessoas autorizadas | Enquanto for necessário para o atendimento |
| Endereço de entrega (bairro) | Registro dos pedidos | Identificar o local da entrega | Execução do contrato | Pessoas autorizadas responsáveis pelo pedido | Enquanto for necessário para a entrega e as obrigações legais |
| Senha (só o hash) | data/usuarios.json | Permitir o acesso seguro à conta | Execução do contrato | Sistema de autenticação | Enquanto a conta existir |

## 2. O que a equipe pode deixar de guardar

A equipe pode deixar de guardar informações que não são necessárias para o funcionamento do delivery. O telefone, por exemplo, pode ser opcional quando não houver necessidade de entrar em contato com o cliente.

Também não é necessário guardar a senha original do usuário, apenas o hash. Os dados de pedidos antigos não devem ficar armazenados por tempo indeterminado sem uma finalidade.

## 3. Como o cliente pede para ver, corrigir ou apagar os dados dele

O cliente poderá entrar em contato com a administração do delivery para solicitar acesso aos seus dados, corrigir informações incorretas ou pedir a exclusão dos dados pessoais.

Antes de realizar qualquer alteração, será necessário confirmar a identidade do cliente para evitar que outras pessoas tenham acesso às suas informações. A exclusão deverá respeitar as obrigações legais de armazenamento.

## 4. O que nunca sai do sistema

As senhas, os hashes, os tokens de acesso e o segredo JWT não devem ser compartilhados.

Os dados pessoais dos clientes também não devem ser divulgados em prints, grupos de WhatsApp ou planilhas sem autorização e necessidade.

Os arquivos que possuem informações pessoais e o arquivo .env não devem ser enviados ao GitHub. Cada integrante deve respeitar as permissões de acesso e a política de segurança da equipe.

## 5. Consentimento

O cliente precisa aceitar o aviso de privacidade para realizar o cadastro. O aviso está disponível em /privacidade.html.

O sistema guarda a versão do aviso e a data do aceite como comprovante do consentimento.

As contas da cozinha e da administração não precisam desse consentimento, pois possuem como base legal o contrato de trabalho.

## 6. Excluir a conta

O cliente pode excluir sua própria conta pela rota DELETE /auth/conta.

O nome é substituído por "Cliente removido", o e-mail e o telefone ficam como null, e o hash da senha e o consentimento são removidos.

Os pedidos permanecem armazenados sem o nome do cliente, pois os valores são necessários para a contabilidade.

A exclusão acontece no momento da solicitação. Após a exclusão, o login retorna o erro 401. O cliente poderá realizar um novo cadastro utilizando o mesmo e-mail.

## 7. Auditoria

| Campo | Exemplo | Por que guardar |
|---|---|---|
| em | 2026-12-04T14:00:00Z | Identificar o horário do acesso |
| usuarioId | 6 | Identificar quem realizou a ação |
| caminho | /auth/conta | Identificar a rota acessada |
| status | 200 | Verificar o resultado da requisição |
| ip | ::1 | Identificar a origem do acesso |

**O que nunca entra na auditoria:** senhas, tokens, dados sensíveis e o corpo completo das requisições.

**Quem pode ler:** somente a administração autorizada.

**Por quanto tempo fica:** 6 meses, conforme o guia da atividade.