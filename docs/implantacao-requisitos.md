# Requisitos de implantação

Entrega da Aula 35: **14/12/2026, às 08h**. Na máquina do professor, a equipe dispõe de até **3 minutos para subir o sistema**, antes do pitch. Este documento é um checklist de pré-requisitos, não um resultado de validação.

| Item | Requisito e conferência |
|---|---|
| Ferramentas | Git, Docker com Compose v2 e OpenSSL. Use `git --version`, `docker compose version` e `openssl version`. Docker precisa estar em execução; acesso à rede para o clone, imagens, dependências e Supabase. |
| Versão | Usar uma tag que corresponda ao código validado para a apresentação. A tag histórica `v1.0.0` não comprova que o código mais recente esteja nela. |
| Rede | Portas locais livres: 8080 (HTTP) e 8443 (HTTPS). A API escuta em 3000 internamente. |
| Variáveis | Criar `.env` local a partir de `.env.example`. Configurar `JWT_SEGREDO` e `DATABASE_URL`; `JWT_VALIDADE` é opcional. A responsável pelo Supabase configura a conexão no local. |
| HTTPS | Criar a pasta `nginx/certs/` e gerar certificado autoassinado para `localhost`, com os arquivos `certificado.pem` e `chave.pem`. A configuração já prevê esses arquivos, mas a existência e o funcionamento do certificado ainda precisam ser validados. Não compartilhar a chave privada. |
| Banco | Para um banco novo, o esquema e o seed precisam ser compatíveis com os repositories. **Bloqueio atual:** não usar o schema destrutivo num banco existente; consulte a [modelagem](modelagem.md). |
| Demonstração | Usar dados fictícios e contas de cada perfil; não colocar as senhas nos slides, nos commits ou nos prints. Separar evidências verificadas como plano B. |
| Encerramento | Parar os containers e apagar a cópia local do `.env` criada para a apresentação na máquina do professor. Não apagar dados do Supabase. |

O Node.js da API já vem na imagem do Dockerfile (`node:24-alpine`); para rodar fora do Docker, instale uma versão de Node compatível. Procedimento e verificação: [runbook](runbook-implantacao.md).
