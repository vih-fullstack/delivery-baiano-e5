# Runbook — implantação do Delivery Dona Ju

Objetivo: clonar a versão revisada, subir Docker + Nginx/HTTPS, verificar o essencial e deixar a máquina limpa. Faça primeiro o ensaio em uma máquina separada e cronometre. Veja os [requisitos](implantacao-requisitos.md).

## 1. Preparar o banco e obter a versão

- **Banco novo:** utilizar db/schema.sql e db/seed.sql em um banco vazio de teste. A compatibilidade deve ser validada.
- **Banco existente:** realizar backup e validar db/migrar-supabase.sql em uma copia descartavel antes de aplicar a migracao. Nao executar scripts historicos no banco da equipe.
- A versão v1.2.3 é candidata à apresentação. Utilize a tag somente após a validação e publicação; até lá, a v1.2.0 permanece disponível.

```bash
git clone https://github.com/vih-fullstack/delivery-baiano-e5.git
cd delivery-baiano-e5
git checkout v1.2.3
git rev-parse --short HEAD
cp .env.example .env
```

O comando de cópia é para um clone novo, não para sobrescrever configuração existente. No `.env`, a responsável cola a conexão do **Session Pooler** do Supabase e define um segredo JWT novo e longo. Não mostrar o arquivo no projetor. No banco de teste compatível, use as contas fictícias de cliente, cozinha e admin preparadas pela equipe, ou crie a conta cliente pela página.

## 2. Gerar certificado e iniciar

Execute no Git Bash (Windows); em outros shells Bash o prefixo `MSYS_NO_PATHCONV=1` é dispensável. Em um clone limpo:

```bash
mkdir -p nginx/certs
MSYS_NO_PATHCONV=1 openssl req -x509 -nodes -newkey rsa:2048 -days 30 -keyout nginx/certs/chave.pem -out nginx/certs/certificado.pem -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
docker compose up -d --build
docker compose ps
```

Abra `https://localhost:8443`. O aviso do certificado autoassinado é esperado **somente no localhost de laboratório**. Não desative globalmente a validação do navegador.

## 3. Teste rápido de funcionamento

```bash
curl -si http://localhost:8080/
curl -ksi https://localhost:8443/produtos
curl -ksi https://localhost:8443/bairros
curl -ksi https://localhost:8443/pedidos
curl -ksi https://localhost:8443/saude
```

| Checagem | Esperado para a entrega |
|---|---|
| HTTP | 301 para HTTPS em localhost:8443. |
| Produtos | HTTP 200 e catalogo consultado no PostgreSQL. Validado pelo HTTPS em 12/12/2026. |
| Pedidos sem token | 401. |
| Saúde | 200 e versão correspondente à entrega; rota validada localmente na versão v1.1.0; teste HTTPS pelo Docker aprovado. |
| Navegador e banco | Criar conta de teste com aceite, fazer login e finalizar um pedido na faixa de horário aceita; conferir o ID e o pagamento no banco de teste. |
| Mobile | Abrir o cardápio e o formulário no modo dispositivo e verificar leitura, navegação e botões. |

O `-k` acima só serve para o certificado local autoassinado. Registre saída, versão, data e resultado no [registro final](validacao-final.md), sem tokens, dados de clientes ou segredos.

## 4. Se falhar e ao encerrar

- Containers fora do ar ou erro 502: confira `docker compose ps`, `docker compose logs --tail=50 api` e `docker compose logs --tail=50 nginx`; confira as portas e os arquivos do certificado. Não divulgue logs com dados sensíveis.
- API sobe, mas cadastro/pedido falha: confira localmente a conexão e o contrato do banco. Se o schema não for compatível, registre o bloqueio; não rode `DROP TABLE` nem improvise alteração no banco da equipe.
- Sem internet ou Docker, mostre somente as evidências já validadas e diga que não houve demo ao vivo.
- No fim, rode `docker compose down`. Remova pelo gerenciador de arquivos apenas o `.env` criado para a demonstração no computador do professor, sem apagar dados do Supabase; remova também a chave e o certificado temporários se a equipe não precisar conservar o clone de laboratório.

## 5. Backup do banco

Executar na pasta do projeto:

npm run backup

O arquivo será salvo na pasta backups/, protegida pelo .gitignore e .dockerignore. Não compartilhar o arquivo, pois contém dados pessoais.

## 6. Teste de restauração

Configurar DATABASE_URL para um PostgreSQL local descartável e DATABASE_SSL=disable. Executar npm run restaurar -- seguido do caminho do backup de teste.

A restauração utiliza um schema separado e uma transação desfeita ao final, preservando os dados originais.

## 7. Conferência da versão

Configurar TEST_DATABASE_URL para um PostgreSQL local descartável, com schema e seed aplicados. Definir JWT_SEGREDO exclusivo de teste e executar npm test. Nunca executar a suíte no Supabase operacional.

O registro histórico da equipe informa 20 testes aprovados e nenhuma falha na versão 1.1.0. Esse resultado deve ser apresentado como histórico, não como uma nova execução realizada durante esta revisão.

## 8. Evidências e pendências

Registrar os resultados em docs/validacao-final.md.
Docker, Nginx e HTTPS foram validados em 12/12/2026. O ensaio cronometrado na máquina do professor permanece pendente.

## 9. Resultados da integração final

- 21 testes automatizados aprovados e zero falhas.
- Backup das cinco tabelas do PostgreSQL.
- Restauração de 51 registros fictícios em banco local, com rollback.
- Persistência do catálogo após recriação dos containers.
- Persistência da auditoria pelo volume ./data:/app/data.
- Oito verificações no navegador HTTPS aprovadas.
- Certificado autoassinado destinado ao laboratório.
- Permissões de produção ainda precisam ser reforçadas.

## Relógio opcional de demonstração

Em ambiente de apresentação autorizado, com dados de teste, acrescente `MODO_DEMONSTRACAO=true` ao .env antes de subir o Docker. Na área da equipe, entre como admin, selecione 10:00 ou 12:00 e aplique. Em outra aba, use a conta cliente. A simulação é global ao servidor e não altera o relógio do computador. Ao terminar, volte ao horário real, desative a variável e recrie o container. A API mantém o contrato anterior de hora enviada pelo cliente quando não há simulação.
