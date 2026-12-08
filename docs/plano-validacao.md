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
| RQ03 | Entregas somente em bairros atendidos | Funcional | Dado um cliente autenticado, quando solicitar entrega para Liberdade, então o pedido deve ser recusado com HTTP 400 e a mensagem "não entregamos em Liberdade". | POST /pedidos e teste de regras, cenário 5 | passou — HTTP 400 para Liberdade; mensagem correta; pedido não persistido (07/12/2026) | |
| RQ04 | Respeitar horário de funcionamento | Funcional | Dado um cliente autenticado com um pedido de 3 Acarajés para a Barra, quando solicitar o pedido às 22h, então a API deve responder HTTP 400 e não gravar o pedido; às 11h, o mesmo pedido deve ser aceito. | `npm test`, teste de horário e cenário 4 | passou — HTTP 400 às 22h, HTTP 201 às 11h; pedido recusado não persistido (07/12/2026) | |
| RQ06 | Pedido mínimo de R$ 30,00 em itens | Funcional | Dado um pedido com subtotal inferior a R$ 30,00, quando for validado, então deve retornar "abaixo do mínimo de R$ 30,00 em itens". | `npm test`, cenário 3, e POST /pedidos | passou — HTTP 400 para subtotal de R$ 25,80; taxa de entrega não considerada no mínimo; pedido não persistido (07/12/2026) | |
| RQ07 | Cupom PRIMEIRA 10 | Funcional | Dado um cliente autenticado realizando sua primeira compra de 3 Acarajés (R$ 38,70) para a Barra, quando utilizar o cupom PRIMEIRA10, então o desconto deve ser R$ 3,87 e o total R$ 40,83, incluindo a taxa de R$ 6,00. Em uma compra posterior, o total sem desconto deve ser R$ 44,70. | `npm test` e `POST /pedidos` com e sem cupom, teste do desconto | falhou — HTTP 201 com cupom PRIMEIRA10, total obtido R$ 44,70 (4470 centavos); esperado R$ 40,83 (4083 centavos) — 07/12/2026 | #113 |
| RQ11 | Cliente consulta seus pedidos | Funcional | Dado um cliente autenticado, quando acessar GET /pedidos/meus, então a API deve responder 200 e retornar apenas os pedidos da própria conta. | Requisição P4 | passou — cliente 2 consultou seus pedidos (HTTP 200, IDs 1 e 2); segundo cliente recebeu lista vazia e HTTP 403 ao tentar acessar pedido 1 (07/12/2026) | |
| RQ12 | Cozinha consulta a fila | Funcional | Dado um usuário do perfil cozinha, quando acessar GET /pedidos, então deve receber HTTP 200 e a fila ordenada do pedido mais antigo ao mais novo. | Requisição P8 e inspeção da ordem | passou — HTTP 200 com token da cozinha; pedidos IDs 1 e 2 apresentados em ordem cronológica, ambos com status recebido (07/12/2026) | |
| RQ15 | Administrador exporta CSV | Funcional | Dado um administrador autenticado, quando acessar GET /relatorios/pedidos.csv, então recebe HTTP 200 e o relatório CSV; a cozinha recebe 403. | Requisições P11 e P12 | passou — cozinha recebeu HTTP 403; admin recebeu HTTP 200 com CSV válido, 6 colunas e 2 registros (IDs 1 e 2), em 07/12/2026 | |
| RQ17 | Restringir alterações de status por perfil | Funcional | Dado um cliente autenticado, quando tentar alterar o status de um pedido, então recebe HTTP 403; a cozinha autorizada pode realizar a alteração válida. | Requisições P9 e P10 | passou — cliente recebeu HTTP 403 ao tentar alterar status; cozinha recebeu HTTP 200 e alterou pedido 2 de "em preparo" para "saiu para entrega"; novo status confirmado por GET (07/12/2026) | |
| RQ18a | Consentimento no cadastro | Funcional | Dado um cadastro sem `aceitouPrivacidade: true`, quando enviado, então recebe 400; com aceite válido, recebe 201 e registra versão e data. | Requisições L1 a L4 | passou — cadastro sem aceite recebeu HTTP 400; cadastro com aceite recebeu HTTP 201; versão e data do consentimento registradas e persistidas (07/12/2026) | |
| RQ18b | Exclusão da própria conta | Funcional | Dado um cliente autenticado, quando excluir a conta, então seus dados identificadores são removidos, os pedidos são desidentificados e o login antigo recebe HTTP 401. Verificação complementar identificada durante a validação: o JWT emitido antes da exclusão também deve ser rejeitado com HTTP 401 em todas as rotas protegidas. | Requisições L5 a L11 | falhou — conta 7 e pedido 3 anonimizados corretamente; login antigo rejeitado com HTTP 401; JWT anterior à exclusão permaneceu válido em GET /pedidos/meus (HTTP 200), permitindo consultar o pedido 3 (07/12/2026) | #114 |
| NF01 | Senhas armazenadas somente em hash | Não funcional | Dado um cadastro válido, quando o registro for inspecionado, então existe `senhaHash` com prefixo bcrypt e não existe senha em texto puro. | Verificar `data/usuarios.json` | passou — 6 usuários ativos com hash bcrypt e nenhuma senha em texto puro; bcrypt.compare aceitou senha correta e rejeitou senha incorreta; hash removido da conta excluída (07/12/2026) | |
| NF02 | Segredos fora do repositório | Não funcional | Dado o código publicado, quando o repositório for inspecionado, então o `.env` não está versionado e o `.env.example` contém apenas valores fictícios. | GitHub e `git check-ignore .env` | passou — .env não rastreado e protegido pelo .gitignore; .env.example contém valores demonstrativos; JWT_SEGREDO carregado de variável de ambiente (07/12/2026) | |
| NF03 | Auditoria de acessos | Não funcional | Dado um acesso às rotas auditadas, quando a resposta terminar, então o log contém data, usuário quando identificado, ação, rota, status e IP, sem senhas ou tokens. | Requisições autenticadas e análise de `data/auditoria.log` | passou — auditoria registrou data, usuário, perfil, método, rota, status HTTP e IP; middleware não registra senhas ou tokens JWT (07/12/2026) | |
| NF05 | Testes automatizados | Não funcional | Dado o projeto configurado, quando executar `npm test`, então todos os testes automatizados devem passar e o processo deve terminar sem falhas. | `npm test` | passou — npm test: 16 testes aprovados, 0 falhas (07/12/2026) | |

## 3. Resumo

- **Requisitos previstos:** 14.
- **Passaram:** a preencher.
- **Falharam:** a preencher.
- **Não executados:** a preencher, com justificativa.
- **Issues de defeitos:** a preencher.

Os resultados serão registrados após a execução dos testes. Cada falha identificada deverá ser documentada em uma issue com a label `bug`.
