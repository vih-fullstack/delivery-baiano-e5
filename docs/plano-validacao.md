# Plano de validação — Delivery Baiano E5

## 1. Como a equipe valida

- **Verificação:** executar `npm test` para conferir as regras de negócio e o comportamento esperado da API.
- **Validação:** testar os requisitos conforme o uso esperado pelos clientes, pela cozinha e pela administração.
- **Ambiente:** Node.js, Express, persistência local em `data/`.
- **Executado em:** validação inicial em 07/12/2026; revalidação automatizada em 08/12/2026.
- **Responsáveis:** equipe Delivery Baiano E5.
- **Versão revalidada** commit `78879dc` da branch `main`.

## 2. Matriz de rastreabilidade

| ID | Requisito | Tipo | Critério de aceite | Como conferir | Resultado | Issue |
|---|---|---|---|---|---|---|
| RQ03 | Entregas somente em bairros atendidos | Funcional | Dado um cliente autenticado, quando solicitar entrega para Liberdade, então o pedido deve ser recusado com HTTP 400 e a mensagem "não entregamos em Liberdade". | POST /pedidos e teste de regras, cenário 5 | passou — HTTP 400 para Liberdade; mensagem correta; pedido não persistido (07/12/2026) | |
| RQ04 | Respeitar horário de funcionamento | Funcional | Dado um cliente autenticado com um pedido de 3 Acarajés para a Barra, quando solicitar o pedido às 22h, então a API deve responder HTTP 400 e não gravar o pedido; às 11h, o mesmo pedido deve ser aceito. | `npm test`, teste de horário e cenário 4 | passou — HTTP 400 às 22h, HTTP 201 às 11h; pedido recusado não persistido (07/12/2026) | |
| RQ06 | Pedido mínimo de R$ 30,00 em itens | Funcional | Dado um pedido com subtotal inferior a R$ 30,00, quando for validado, então deve retornar "abaixo do mínimo de R$ 30,00 em itens". | `npm test`, cenário 3, e POST /pedidos | passou — HTTP 400 para subtotal de R$ 25,80; taxa de entrega não considerada no mínimo; pedido não persistido (07/12/2026) | |
| RQ07 | Cupom PRIMEIRA10 | Funcional | Dado um cliente autenticado realizando sua primeira compra de 3 Acarajés (R$ 38,70) para a Barra, quando utilizar o cupom PRIMEIRA10, então o desconto deve ser R$ 3,87 e o total R$ 40,83, incluindo a taxa de R$ 6,00. Em uma compra posterior, o total sem desconto deve ser R$ 44,70. | `npm test` e `POST /pedidos` com e sem cupom, teste do desconto | falhou — HTTP 201 com cupom PRIMEIRA10, total obtido 4470 centavos; esperado 4083 centavos — 07/12/2026;  corrigido e revalidado em 08/12/2026 — primeira compra com PRIMEIRA10: 4083 centavos; compras seguintes: 4470 centavos, inclusive com tentativa de forçar primeiraCompra=true. Teste automatizado aprovado na main. | #113 |
| RQ11 | Cliente consulta seus pedidos | Funcional | Dado um cliente autenticado, quando acessar GET /pedidos/meus, então a API deve responder 200 e retornar apenas os pedidos da própria conta. | Requisição P4 | passou — cliente 2 consultou seus pedidos (HTTP 200, IDs 1 e 2); segundo cliente recebeu lista vazia e HTTP 403 ao tentar acessar pedido 1 (07/12/2026) | |
| RQ12 | Cozinha consulta a fila | Funcional | Dado um usuário do perfil cozinha, quando acessar GET /pedidos, então deve receber HTTP 200 e a fila ordenada do pedido mais antigo ao mais novo. | Requisição P8 e inspeção da ordem | passou — HTTP 200 com token da cozinha; pedidos IDs 1 e 2 apresentados em ordem cronológica, ambos com status recebido (07/12/2026) | |
| RQ15 | Administrador exporta CSV | Funcional | Dado um administrador autenticado, quando acessar GET /relatorios/pedidos.csv, então recebe HTTP 200 e o relatório CSV; a cozinha recebe 403. | Requisições P11 e P12 | passou — cozinha recebeu HTTP 403; admin recebeu HTTP 200 com CSV válido, 6 colunas e 2 registros (IDs 1 e 2), em 07/12/2026 | |
| RQ17 | Restringir alterações de status por perfil | Funcional | Dado um cliente autenticado, quando tentar alterar o status de um pedido, então recebe HTTP 403; a cozinha autorizada pode realizar a alteração válida. | Requisições P9 e P10 | passou — cliente recebeu HTTP 403 ao tentar alterar status; cozinha recebeu HTTP 200 e alterou pedido 2 de "em preparo" para "saiu para entrega"; novo status confirmado por GET (07/12/2026) | |
| RQ18a | Consentimento no cadastro | Funcional | Dado um cadastro sem `aceitouPrivacidade: true`, quando enviado, então recebe 400; com aceite válido, recebe 201 e registra versão e data. | Requisições L1 a L4 | passou — cadastro sem aceite recebeu HTTP 400; cadastro com aceite recebeu HTTP 201; versão e data do consentimento registradas e persistidas (07/12/2026) | |
| RQ18b | Exclusão da própria conta | Funcional | Dado um cliente autenticado, quando excluir a conta, então seus dados identificadores são removidos, os pedidos são desidentificados e o login antigo recebe HTTP 401. Verificação complementar identificada durante a validação: o JWT emitido antes da exclusão também deve ser rejeitado com HTTP 401 em todas as rotas protegidas. | Requisições L5 a L11 | falhou — conta 7 e pedido 3 anonimizados corretamente; login antigo rejeitado com HTTP 401; JWT anterior à exclusão permaneceu válido em GET /pedidos/meus (HTTP 200), permitindo consultar o pedido 3 (07/12/2026); corrigido e revalidado em 08/12/2026 — após exclusão da conta, o JWT anterior recebeu HTTP 401 em GET /pedidos/meus e GET /auth/eu. Teste automatizado aprovado na main. | #114 |
| NF01 | Senhas armazenadas somente em hash | Não funcional | Dado um cadastro válido, quando o registro for inspecionado, então existe `senhaHash` com prefixo bcrypt e não existe senha em texto puro. | Verificar `data/usuarios.json` | passou — 6 usuários ativos com hash bcrypt e nenhuma senha em texto puro; bcrypt.compare aceitou senha correta e rejeitou senha incorreta; hash removido da conta excluída (07/12/2026) | |
| NF02 | Segredos fora do repositório | Não funcional | Dado o código publicado, quando o repositório for inspecionado, então o `.env` não está versionado e o `.env.example` contém apenas valores fictícios. | GitHub e `git check-ignore .env` | passou — .env não rastreado e protegido pelo .gitignore; .env.example contém valores demonstrativos; JWT_SEGREDO carregado de variável de ambiente (07/12/2026) | |
| NF03 | Auditoria de acessos | Não funcional | Dado um acesso às rotas auditadas, quando a resposta terminar, então o log contém data, usuário quando identificado, ação, rota, status e IP, sem senhas ou tokens. | Requisições autenticadas e análise de `data/auditoria.log` | passou — auditoria registrou data, usuário, perfil, método, rota, status HTTP e IP; middleware não registra senhas ou tokens JWT (07/12/2026) | |
| NF05 | Testes automatizados | Não funcional | Dado o projeto configurado, quando executar `npm test`, então todos os testes automatizados devem passar e o processo deve terminar sem falhas. | `npm test` | passou — npm test: 16 testes aprovados, 0 falhas (07/12/2026); revalidação em 08/12/2026 na main (commit 78879dc): npm test com 18 testes aprovados e 0 falhas. | |

## 3. Resumo da validação inicial — 07/12/2026

| Indicador | Resultado |
|---|---|
| Requisitos previstos | 14 |
| Requisitos executados | 14 |
| Requisitos aprovados | 12 |
| Requisitos reprovados | 2 |
| Requisitos não executados | 0 |
| Testes automatizados | 16 aprovados, 0 falhas |

### 3.1. Defeitos identificados

**RQ07 — Cupom PRIMEIRA10**

A API aceitava o pedido com cupom, mas não aplicava o desconto esperado sobre os itens.

- Total esperado: R$ 40,83.
- Total obtido: R$ 44,70.
- Issue: #113.
- Correção: PR #117.

**RQ18b — Exclusão da própria conta**

A exclusão removia os identificadores pessoais e impedia um novo login, porém o JWT emitido anteriormente continuava permitindo o acesso a uma rota protegida.

- Comportamento observado: HTTP 200 em `GET /pedidos/meus`.
- Comportamento esperado: HTTP 401.
- Issue: #114.
- Correção: PR #116.

As duas falhas foram registradas em issues específicas, corrigidas e integradas à branch `main`.

## 4. Revalidação das correções — 08/12/2026

### 4.1. Ambiente

- Aplicação: Delivery Baiano E5.
- Branch: `main`.
- Commit: `78879dc`.
- Tecnologias: Node.js, Express e persistência local em arquivos.
- Comando de verificação: `npm test`.

### 4.2. Resultados automatizados

| Indicador | Resultado |
|---|---|
| Testes executados | 18 |
| Testes aprovados | 18 |
| Testes reprovados | 0 |
| Testes ignorados | 0 |
| Testes cancelados | 0 |

**Resultado:** suíte automatizada aprovada no código integrado.

**Observação sobre evidências:** o resultado de 18 testes aprovados corresponde ao registro histórico da revalidação realizada em 08/12/2026. Na revisão documental, foram identificadas 12 declarações de testes nos arquivos `tests/api.test.js` e `tests/regras.test.js` do commit `78879dc`. O relatório original da execução dos 18 testes não foi localizado no repositório. Portanto, a quantidade registrada permanece como informação histórica da equipe, pendente de confirmação por evidência de execução.

### 4.3. Revalidação de RQ07

A correção do cupom PRIMEIRA10 foi integrada pelo PR #117.

O teste de regressão confirmou:

1. Primeira compra elegível com PRIMEIRA10: total de 4083 centavos (R$ 40,83).
2. Compra posterior com o mesmo cupom: total de 4470 centavos (R$ 44,70).
3. Tentativa de enviar `primeiraCompra: true` em uma compra posterior: desconto não aplicado, mantendo o total de 4470 centavos.

A elegibilidade é determinada pelo servidor a partir do histórico associado ao usuário autenticado.

**Situação:** defeito corrigido e teste de regressão aprovado.

### 4.4. Revalidação de RQ18b

A correção do middleware de autenticação foi integrada pelo PR #116.

O teste automatizado confirmou que, após excluir a conta, um JWT emitido anteriormente é rejeitado com HTTP 401 nos endpoints:

- `GET /pedidos/meus`
- `GET /auth/eu`

**Situação:** defeito corrigido e teste de regressão aprovado.

### 4.5. Escopo da revalidação

A execução inicial avaliou os 14 requisitos previstos.

Após as correções, foi executada novamente a suíte automatizada completa, com 18 testes aprovados.

Os resultados demonstram a aprovação dos cenários automatizados, incluindo os defeitos corrigidos. Não representam uma nova execução manual integral dos 14 cenários originais.

## 5. Limitações conhecidas e melhorias futuras

### 5.1. Concorrência no uso do cupom

A consulta ao histórico e a gravação do pedido não constituem uma operação atômica.

Duas requisições simultâneas do mesmo cliente podem identificar ambas a ausência de pedidos anteriores e aplicar o desconto indevidamente.

**Melhoria recomendada:** utilizar um mecanismo transacional ou controle de concorrência para garantir a exclusividade do benefício.

### 5.2. Pedidos cancelados

A implementação atual considera a existência de qualquer pedido anterior ao determinar a elegibilidade, inclusive pedidos cancelados.

**Melhoria recomendada:** definir e documentar a política de negócio para cancelamentos e sua influência sobre o benefício de primeira compra.

### 5.3. Isolamento dos testes

Os testes de integração utilizam a persistência local da aplicação, criando registros durante sua execução.

**Melhoria recomendada:** adotar armazenamento temporário ou isolado para cada execução de testes.

## 6. Encerramento da S4-01

A validação inicial identificou duas falhas funcionais ou de segurança, registradas nas Issues #113 e #114.

Ambos os defeitos foram corrigidos por Pull Requests integrados à `main`. A revalidação automatizada posterior aprovou os 18 testes disponíveis, sem falhas.

**Estado técnico:** correções concluídas e testes automatizados aprovados.

**Estado documental:** encerramento condicionado à revisão e integração deste documento e ao fechamento da Issue #118.

### Referências

- Issue #113 — Falha RQ07: cupom PRIMEIRA10.
- PR #117 — Correção do cupom PRIMEIRA10.
- Issue #114 — Falha RQ18b: JWT de conta excluída.
- PR #116 — Correção do middleware de autenticação.
- Issue #118 — S4-01: validação de requisitos e encerramento das correções.
- PR #115 — Registro dos resultados iniciais da validação.

## Atualização da integração final — 12/12/2026

Os resultados anteriores permanecem como histórico das sprints.

Na integração final, foram executados 21 testes automatizados em PostgreSQL local isolado, todos aprovados.

Foram validados:

- Autenticação e autorização por perfil.
- CRUD administrativo de produtos.
- Controle de concorrência de estoque.
- Cotação de pedidos.
- Cadastro e validação de imagens.
- Docker, Nginx e HTTPS.
- Backup e restauração de teste.
- Persistência dos registros de auditoria.
- Exportação de relatórios CSV.

Os resultados detalhados devem ser consultados em docs/validacao-final.md.

O ensaio cronometrado da apresentação permanece pendente.
