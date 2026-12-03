# LGPD – Inventário de Dados Pessoais

## 1. Inventário dos dados

| Dado | Onde fica | Para quê | Base legal | Quem vê | Até quando |
|---|---|---|---|---|---|
| E-mail | `data/usuarios.json` | Identificar o usuário e fazer login | Execução de contrato | Sistema e responsável pelo projeto | Enquanto a conta existir |
| Nome | `data/usuarios.json` e `data/pedidos.json` | Identificar o cliente | Execução de contrato | Sistema e responsável pelo atendimento | Enquanto necessário para a conta ou pedido |
| Telefone | `data/usuarios.json` | Contato com o cliente | Execução de contrato | Sistema e responsável pelo atendimento | Enquanto a conta existir ou for necessário |
| Bairro | `data/pedidos.json` | Identificar a região de entrega | Execução de contrato | Responsáveis pelo atendimento e entrega | Enquanto o pedido precisar ser mantido |
| Senha (hash) | `data/usuarios.json` | Verificar a senha no login | Execução de contrato | Sistema | Enquanto a conta existir |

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
