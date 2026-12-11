# Validação final — Aula 35

**Estado do registro:** preenchido por leitura estática da base `3b637e2` em 11/12/2026. Nenhum teste automatizado, requisição manual, ensaio Docker ou operação no Supabase foi executado para este registro. “Existe no código” não equivale a “passou”.

| Rubrica | Cenário | Leitura do código / resultado final |
|---|---|---|
| US16/US18 | Cadastro na página com aceite, login; recusa sem aceite. | Implementação encontrada após o PR #128. **Pendente** de validar no navegador com o banco. |
| US01/US02 | Mostrar cardápio e indicar esgotados. | Tela inicial estática; API lê CSV e filtra ativos. **Incompleto:** aviso de esgotados consistente e cardápio ligado ao banco. |
| US03–US08 | Montar pedido, ver subtotal, taxa e total antes de confirmar; regras de bairro, horário, mínimo e Pix/dinheiro. | Regras e pagamento implementados; total é exibido após envio. **Incompleto:** prévia de valores. Validar recusas separadamente. |
| US09/US10 | Confirmar pedido, persistir e preservar o preço do dia. | Repository grava itens com preço e pagamento; **pendente** de confirmar Supabase e persistência após reinício. |
| US12/US13 | Cozinha entra, vê a fila e atualiza o status. | Rotas implementadas; **pendente** de demonstrar com perfil cozinha no ambiente final. |
| US14/US17 | Admin altera o cardápio; cliente e cozinha não podem. | Controle de perfil presente em outras rotas; **bloqueado**: não há CRUD de produtos para demonstrar. |
| Should | Cupom na primeira compra, pedidos da própria conta, CSV de vendas. | Implementação encontrada; **pendente** de revalidar na versão final, se houver tempo. |
| Segurança | Hash, aceite e logs sem segredos; 401 sem token, 403 com perfil errado, 400 para entrada inválida. | Conferir permissões, hashes e logs com dados fictícios; **pendente**. |
| Código | `npm test` verde e revisão por outra pessoa da equipe. | A suíte existe. **Não executada nesta revisão**; registrar o resultado da tag final e a revisão do PR. |
| Implantação | Clone limpo, banco preparado, Docker + Nginx + HTTPS em até 3 min. | Arquivos Docker e Nginx existem. **Bloqueio** para banco do zero: SQL não corresponde aos repositories. |
| Implantação | `GET /saude` responde a versão. | **Bloqueado**: rota ausente. |
| Implantação | Tela de celular e tag da versão apresentada. | **Pendente** de repetir no código final e identificar a tag adequada. |

## Ensaio e evidência

Rodar pelo [runbook](runbook-implantacao.md). No banco de teste e no horário do delivery, registrar/login com conta fictícia; selecionar um bobó de camarão para Barra, sem cupom, e pagar via Pix. Com o CSV auditado, o **total esperado** é 5.090 centavos (4.490 + 600). Conferir HTTP 201, ID, itens e pagamento no banco; comparar depois de reiniciar a API. Para testar status, trocar para a conta da cozinha. Não marcar como aprovado antes de observar.

| Data/hora | Tag ou commit | Ambiente | Caso | Esperado | Observado | Status | Evidência sem dados pessoais |
|---|---|---|---|---|---|---|---|
| A preencher no ensaio | — | — | — | — | Não executado | Pendente | — |

[Requisições anteriores](requisicoes.md) e [plano de validação](plano-validacao.md) são evidências históricas de outras versões/ambientes; não transferir seus resultados para a versão final.
