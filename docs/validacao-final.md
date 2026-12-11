# Validação final — Aula 35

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
