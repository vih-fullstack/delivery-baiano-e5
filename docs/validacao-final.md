# Validação final — Aula 35

## Resultado da integração final — 12/12/2026

### Testes automatizados

- Ambiente: PostgreSQL local isolado.
- Total de testes: 21.
- Aprovados: 21.
- Falhas: 0.
- Ignorados: 0.

### Validação funcional

| Funcionalidade | Resultado |
|---|---|
| Cadastro e login | Aprovado |
| Autenticação JWT | Aprovado |
| Autorização por perfil | Aprovado |
| Cardápio integrado ao Supabase | Aprovado |
| Controle de estoque | Aprovado |
| Indicação de produto esgotado | Aprovado |
| Concorrência de estoque | Aprovado |
| Cotação antes da confirmação | Aprovado |
| Registro de pagamento | Aprovado |
| Acompanhamento de pedidos | Aprovado |
| Painel da cozinha | Aprovado |
| Cancelamento de pedidos | Aprovado |
| CRUD administrativo | Aprovado |
| Imagens por URL HTTPS | Aprovado |
| Exportação CSV | Aprovado |

### Implantação e infraestrutura

| Verificação | Resultado |
|---|---|
| Docker e Docker Compose | Aprovado |
| Nginx | Aprovado |
| Redirecionamento HTTP para HTTPS | Aprovado |
| Rota de saúde | HTTP 200 |
| Pedidos sem autenticação | HTTP 401 |
| Conexão com Supabase | Aprovado |
| Persistência do catálogo | Aprovado |
| Persistência da auditoria | Aprovado |
| Backup das cinco tabelas | Aprovado |
| Restauração local de 51 registros | Aprovado |
| Oito verificações no navegador HTTPS | Aprovado |

### Limitações e pendências

- Recuperação de senha apenas visual.
- Cancelamento não repõe estoque automaticamente.
- Certificado autoassinado destinado ao laboratório.
- Restauração testada em banco local, sem alterar o Supabase operacional.
- Ensaio cronometrado da apresentação pendente.
- Publicação da versão final pendente.

Os registros a seguir representam o histórico das etapas de desenvolvimento.

## Histórico das validações anteriores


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


## Registro historico da branch do Dot

Resultados registrados antes da integracao final. Os resultados posteriores da integração estão registrados no início deste documento.

### Evidências históricas da branch do Dot

**Resultado em 11/12/2026, versão candidata 1.1.0.** Escopo verificado: Node.js 24, PostgreSQL local descartável e Chromium em largura de 360 px, por HTTP local. Não executado: Docker/Nginx/HTTPS, Supabase da equipe, clonagem cronometrada na máquina do professor. Esta página não atesta o ambiente final.

| Critério | Executado / observado |
|---|---|
| Suíte Node | `npm test` com banco local recém-criado, schema e seed: **21 passaram, 0 falharam**. |
| US16/US18 | Cadastro com aceite e login no navegador. A suíte também conferiu recusa do cadastro sem aceite e bloqueio de conta excluída. |
| US01/US02 e mobile | Cardápio consultou PostgreSQL; prato em estoque zero exibiu “Esgotado hoje”. Vitrine, pedido e área da equipe caberam em tela de 360 px, sem rolagem horizontal. Imagens externas não fizeram parte do ensaio. |
| US03–US10 | Cotação e confirmação distintas no navegador: um bobó para Barra, via Pix, sem cupom, total R$ 50,90. A confirmação devolveu um ID; o pedido apareceu para a cozinha. A suíte verificou o preço unitário registrado e recusou pagamento inválido/ausente e cotação desatualizada. |
| Estoque | Duas conexões disputaram uma unidade: uma confirmação 201, uma recusa 400, saldo zero. Cotações não baixaram estoque. |
| US12/US13 | Cozinha abriu a fila e mudou o pedido do navegador para “em preparo”. |
| US14/US17 | Admin criou, editou e desativou produto no navegador. A suíte verificou 401 sem token, 403 para cliente/cozinha e que item desativado sai do catálogo sem perder o registro administrativo. |
| Migração | Em cópia descartável do modelo operacional antigo, migração e seed preservaram pedido anterior e estoque existente; o modelo histórico incompatível foi recusado sem alteração parcial. |
| Saúde | `GET /saude` retornou HTTP 200 e a versão do pacote. |
| Repositório | Revisão por integrante e tag final: pendentes. |
| Implantação final | Docker, Nginx, HTTPS, tempo de montagem e Supabase: **pendentes**. Usar [runbook](runbook-implantacao.md). |

O horário do navegador foi fixado dentro da janela de pedidos para o ensaio. Foram usados apenas dados fictícios. Não confunda relatórios históricos em [requisicoes.md](requisicoes.md) e [plano-validacao.md](plano-validacao.md) com esta rodada.

## Preenchimento na máquina da apresentação

| Data/hora | Tag/commit | Ambiente | Caso | Esperado | Observado | Status |
|---|---|---|---|---|---|---|
| A preencher | — | Docker + HTTPS | Subida cronometrada e smoke | Até 3 minutos e versão correta | Não executado | Pendente |
| A preencher | — | Supabase de teste | Pedido pela página, status e persistência após reiniciar | Mesmo ID/status no banco | Não executado | Pendente |

Não inclua tokens, credenciais ou dados pessoais nos prints.

## Validação definitiva da candidata v1.2.0

Data: 12/12/2026.

- Primeira execução: 21 aprovados, 0 falhas.
- Segunda execução: 21 aprovados, 0 falhas.
- Preparação automática do estoque no teste PRIMEIRA10.
- Docker reconstruído com sucesso.
- Nginx e HTTPS funcionando.
- GET /saude: HTTP 200, versão 1.2.0, banco ok.
- Redirecionamento HTTP para HTTPS: HTTP 301.
- GET /pedidos sem autenticação: HTTP 401.
- Testes automatizados realizados em PostgreSQL local descartável.
- Certificado autoassinado destinado ao laboratório.
- Revisão do Pull Request, publicação da tag e ensaio final pendentes.
