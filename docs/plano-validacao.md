# Plano de validação — Delivery Baiano E5

## 1. Como a equipe valida

- **Verificação:** executar `npm test` para conferir as regras de negócio e o comportamento esperado da API.
- **Validação:** testar os requisitos conforme o uso esperado pelos clientes, pela cozinha e pela administração.
- **Ambiente:** Node.js, Express, persistência local em `data/`.
- **Executado em:** a preencher.
- **Responsáveis:** a preencher.

## 2. Matriz de rastreabilidade

| ID | Requisito | Tipo | Critério de aceite | Como conferir | Resultado | Issue |
|---|---|---|---|---|---|---|
| RQ03 | Entregas somente em bairros atendidos | Funcional | Dado um cliente autenticado, quando solicitar entrega para Liberdade, então o pedido deve ser recusado com HTTP 400 e a mensagem "não entregamos em Liberdade". | POST /pedidos e teste de regras, cenário 5 | | |
| RQ04 | Respeitar horário de funcionamento | Funcional | Dado um cliente autenticado com um pedido de 3 Acarajés para a Barra, quando solicitar o pedido às 22h, então a API deve responder HTTP 400 e não gravar o pedido; às 11h, o mesmo pedido deve ser aceito. | `npm test`, teste de horário e cenário 4 | | |
| RQ06 | Pedido mínimo de R$ 30,00 em itens | Funcional | Dado um pedido com subtotal inferior a R$ 30,00, quando for validado, então deve retornar "abaixo do mínimo de R$ 30,00 em itens". | `npm test`, cenário 3, e POST /pedidos | | |
| RQ07 | Cupom PRIMEIRA 10 | Funcional | Dado um cliente autenticado realizando sua primeira compra de 3 Acarajés (R$ 38,70) para a Barra, quando utilizar o cupom PRIMEIRA10, então o desconto deve ser R$ 3,87 e o total R$ 40,83, incluindo a taxa de R$ 6,00. Em uma compra posterior, o total sem desconto deve ser R$ 44,70. | `npm test` e `POST /pedidos` com e sem cupom, teste do desconto | | |
| RQ11 | Cliente consulta seus pedidos | Funcional | Dado um cliente autenticado, quando acessar GET /pedidos/meus, então a API deve responder 200 e retornar apenas os pedidos da própria conta. | Requisição P4 | | |
| RQ12 | Cozinha consulta a fila | Funcional | Dado um usuário do perfil cozinha, quando acessar GET /pedidos, então deve receber HTTP 200 e a fila ordenada do pedido mais antigo ao mais novo. | Requisição P8 e inspeção da ordem | | |
| RQ15 | Administrador exporta CSV | Funcional | Dado um administrador autenticado, quando acessar GET /relatorios/pedidos.csv, então recebe HTTP 200 e o relatório CSV; a cozinha recebe 403. | Requisições P11 e P12 | | |
| RQ17 | Restringir alterações de status por perfil | Funcional | Dado um cliente autenticado, quando tentar alterar o status de um pedido, então recebe HTTP 403; a cozinha autorizada pode realizar a alteração válida. | Requisições P9 e P10 | | |
| RQ18a | Consentimento no cadastro | Funcional | Dado um cadastro sem `aceitouPrivacidade: true`, quando enviado, então recebe 400; com aceite válido, recebe 201 e registra versão e data. | Requisições L1 a L4 | | |
| RQ18b | Exclusão da própria conta | Funcional | Dado um cliente autenticado, quando excluir a conta, então seus dados identificadores são removidos, os pedidos são desidentificados e o login antigo recebe 401. | Requisições L5 a L11 | | |
| NF01 | Senhas armazenadas somente em hash | Não funcional | Dado um cadastro válido, quando o registro for inspecionado, então existe `senhaHash` com prefixo bcrypt e não existe senha em texto puro. | Verificar `data/usuarios.json` | | |
| NF02 | Segredos fora do repositório | Não funcional | Dado o código publicado, quando o repositório for inspecionado, então o `.env` não está versionado e o `.env.example` contém apenas valores fictícios. | GitHub e `git check-ignore .env` | | |
| NF03 | Auditoria de acessos | Não funcional | Dado um acesso às rotas auditadas, quando a resposta terminar, então o log contém data, usuário quando identificado, ação, rota, status e IP, sem senhas ou tokens. | Requisições autenticadas e análise de `data/auditoria.log` | | |
| NF05 | Testes automatizados | Não funcional | Dado o projeto configurado, quando executar `npm test`, então todos os testes automatizados devem passar e o processo deve terminar sem falhas. | `npm test` | | |

## 3. Resumo

- **Requisitos previstos:** 14.
- **Passaram:** a preencher.
- **Falharam:** a preencher.
- **Não executados:** a preencher, com justificativa.
- **Issues de defeitos:** a preencher.

Os resultados serão registrados após a execução dos testes. Cada falha identificada deverá ser documentada em uma issue com a label `bug`.
