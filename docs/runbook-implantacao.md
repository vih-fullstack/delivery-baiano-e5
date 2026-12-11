# Runbook — implantação do Delivery Dona Ju

Objetivo: clonar a versão revisada, subir Docker + Nginx/HTTPS, verificar o essencial e deixar a máquina limpa. Faça primeiro o ensaio em uma máquina separada e cronometre. Veja os [requisitos](implantacao-requisitos.md).

## 1. Preparar o banco e obter a versão

- **Banco novo e vazio de teste:** execute `db/schema.sql`, depois `db/seed.sql` no SQL Editor do Supabase (ou no PostgreSQL local). O seed cria pratos e bairros sem credenciais padrão e não repõe estoques já gravados.
- **Banco de teste existente:** valide o esquema primeiro em uma cópia com backup. Para o modelo operacional de `db/supabase.sql`, veja [modelagem](modelagem.md) e a migração `db/migrar-supabase.sql`. Não execute os scripts históricos e não aplique a migração se a estrutura for outra. Nenhuma alteração foi aplicada ao Supabase do grupo.
- Defina a tag final aprovada após a validação. Substitua `TAG_VALIDADA` pelo nome real, não pelo texto literal.

```bash
git clone https://github.com/vih-fullstack/delivery-baiano-e5.git
cd delivery-baiano-e5
git checkout TAG_VALIDADA
git rev-parse --short HEAD
cp .env.example .env
```

Para ensaiar antes da publicação da tag, troque `git checkout TAG_VALIDADA` por `git switch --track origin/fix/apresentacao-integracao`. O comando de cópia é para um clone novo, não para sobrescrever configuração existente. No `.env`, a responsável cola a conexão do **Session Pooler** do Supabase e define um segredo JWT novo e longo. Não mostrar o arquivo no projetor. No banco de teste, crie uma conta cliente pela página. A partir do container já em execução, use o CLI `docker compose exec api node src/criar-usuario.js PERFIL NOME EMAIL SENHA_TEMPORARIA` para criar os papéis `cozinha` e `admin`, com dados fictícios. Use senha temporária e não a exiba em slides, gravações ou terminal projetado. Se usar Git Bash, pode ler a senha em variável com `read -rs SENHA` e passar `"$SENHA"` em vez de gravá-la no histórico. Abra **Área da equipe** no cardápio para testar esses perfis.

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
curl -ksi https://localhost:8443/pedidos
curl -ksi https://localhost:8443/saude
```

| Checagem | Esperado para a entrega |
|---|---|
| HTTP | 301 para HTTPS em localhost:8443. |
| Produtos | 200, pratos ativos consultados no PostgreSQL. |
| Pedidos sem token | 401. |
| Saúde | 200, status `ok` e versão correspondente à entrega. Não é uma checagem de conexão ao banco. |
| Navegador e banco | Criar conta de teste com aceite, fazer login e finalizar um pedido na faixa de horário aceita; conferir o ID e o pagamento no banco de teste. |
| Mobile | Abrir cardápio, pedido e área da equipe no modo dispositivo; conferir leitura, navegação e botões. |

O `-k` acima só serve para o certificado local autoassinado. Registre saída, versão, data e resultado no [registro final](validacao-final.md), sem tokens, dados de clientes ou segredos.

## 4. Suíte automatizada (não usa o Supabase compartilhado)

Em outro banco PostgreSQL **local e descartável**, aplique schema e seed. Após `npm ci`, configure `TEST_DATABASE_URL` com a conexão de loopback e `JWT_SEGREDO` temporário; rode `npm test`. Os testes criam contas/pedidos e consomem estoque, então recomece com um banco limpo a cada execução. Para testar somente regras sem banco, use `node --test tests/regras.test.js`.

## 5. Se falhar e ao encerrar

- Containers fora do ar ou erro 502: confira `docker compose ps`, `docker compose logs --tail=50 api` e `docker compose logs --tail=50 nginx`; confira as portas e os arquivos do certificado. Não divulgue logs com dados sensíveis.
- API sobe, mas cadastro/pedido falha: confira localmente a conexão e o contrato do banco. Se o schema não for compatível, registre o bloqueio; não rode `DROP TABLE` nem improvise alteração no banco da equipe.
- Sem internet ou Docker, mostre somente as evidências já validadas e diga que não houve demo ao vivo.
- No fim, rode `docker compose down`. Remova pelo gerenciador de arquivos apenas o `.env` criado para a demonstração no computador do professor, sem apagar dados do Supabase; remova também a chave e o certificado temporários se a equipe não precisar conservar o clone de laboratório.
