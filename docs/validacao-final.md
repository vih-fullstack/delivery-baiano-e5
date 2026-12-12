# Validação final — Aula 35

**Estado do registro:** atualizado em 11/12/2026 com os resultados locais da versão v1.1.0. Os testes de implantação Docker e HTTPS permanecem pendentes.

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
| Código | `npm test` verde e revisão por outra pessoa da equipe. | **Resultado histórico:** 20 testes aprovados e nenhuma falha, conforme registro da equipe em 11/12/2026. A execução ocorreu na branch `fix/acompanhar-pedido`, antes do merge do PR #133. Nova execução após a integração e revisão por outro integrante permanecem pendentes. |
| Implantação | Clone limpo, banco preparado, Docker + Nginx + HTTPS em até 3 min. | Arquivos Docker e Nginx existem. **Bloqueio** para banco do zero: SQL não corresponde aos repositories. |
| Implantação | `GET /saude` responde a versão. | **Aprovado localmente:** HTTP 200, versão 1.1.0 e banco conectado. |
| Implantação | Tela de celular e tag da versão apresentada. | Tag `v1.1.0` identificada no GitHub, apontando para o commit `e0c79f7`. Ensaio em tela de celular e apresentação da versão ainda pendentes. |

## Ensaio e evidência

Rodar pelo [runbook](runbook-implantacao.md). No banco de teste e no horário do delivery, registrar/login com conta fictícia; selecionar um bobó de camarão para Barra, sem cupom, e pagar via Pix. Com o CSV auditado, o **total esperado** é 5.090 centavos (4.490 + 600). Conferir HTTP 201, ID, itens e pagamento no banco; comparar depois de reiniciar a API. Para testar status, trocar para a conta da cozinha. Não marcar como aprovado antes de observar.

| Data/hora | Tag ou commit | Ambiente | Caso | Esperado | Observado | Status | Evidência sem dados pessoais |
|---|---|---|---|---|---|---|---|
| A preencher no ensaio | — | — | — | — | Não executado | Pendente | — |

[Requisições anteriores](requisicoes.md) e [plano de validação](plano-validacao.md) são evidências históricas de outras versões/ambientes; não transferir seus resultados para a versão final.

## Resultados da versão v1.1.0

- Data: 11/12/2026.
- Responsável pelos testes: Victória Gabriela.
- Commit: e0c79f7.
- Pull Request: #131.
- Ambiente: Windows, Git Bash, Node.js e Supabase.
- Testes automatizados: 20.
- Testes aprovados: 20.
- Falhas: 0.
- GET /saude: HTTP 200.
- Versão retornada: 1.1.0.
- Banco: ok.
- Backup: 27 usuários e 17 pedidos.
- Restauração: 44 registros conferidos com sucesso.
- Proteção dos backups no Git e Docker: confirmada pelas regras de exclusão.
- Docker, Nginx e HTTPS: não testados.
- Ensaio da apresentação: pendente.


## Validação complementar - 11/12/2026

Responsável: Victória Gabriela - Integrante 2.

### Testes manuais

- GET /produtos: HTTP 200.
- GET /pedidos sem autenticação: HTTP 401.
- GET /saude: HTTP 200, versão 1.1.0 e banco conectado.
- Navegação pelo cardápio: funcionando.
- Acesso à página de pedidos: funcionando.
- Página exclusiva de acompanhamento: funcionando.
- Histórico de pedidos: funcionando.
- Exibição de produtos, quantidades e valores: funcionando.
- Exibição das etapas da entrega: funcionando.

### Melhoria adicional

- Criada a página acompanhar.html.
- Adicionado histórico detalhado de pedidos.
- Implementada atualização automática a cada 15 segundos.
- Integrado o acompanhamento ao menu principal.
- Commit da funcionalidade: 893fde9.
- Commit de integração na main: d875c9a.

### Testes automatizados

- Total: 20.
- Aprovados: 20.
- Falhas: 0.
- Duração: 5,51 segundos.
- Executados na branch fix/acompanhar-pedido antes do merge.

### Pendências

- Validação completa de Docker, Nginx e HTTPS.
- Demonstração do perfil cozinha e administrador.
- Confirmação da persistência após reinício.
- Testes restantes da interface de acompanhamento.
- Ensaio coletivo da apresentação.

