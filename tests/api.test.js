
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
// A suíte cria contas e pedidos. Nunca use o banco compartilhado para executá-la.
const urlTeste = process.env.TEST_DATABASE_URL;
if (!urlTeste || !["localhost", "127.0.0.1", "[::1]"].includes(new URL(urlTeste).hostname)) {
    throw new Error("Configure TEST_DATABASE_URL com um PostgreSQL local descartável, após schema e seed.");
}
process.env.DATABASE_URL = urlTeste;
process.env.DATABASE_SSL = "disable";
const { default: app } = await import("../src/app.js");
const { SEGREDO_JWT } = await import("../src/config/auth.js");
const { default: pool } = await import("../src/db.js");

let servidor;

before(() => new Promise((pronto) => {
    servidor = app.listen(0, pronto);
}));

after(async () => {
    await new Promise((resolve, reject) => servidor.close(erro => erro ? reject(erro) : resolve()));
    await pool.end();
});

function url(caminho) {
    return `http://localhost:${servidor.address().port}${caminho}`;
}

function tokenDe(perfil) {
    return jwt.sign(
        { id: 999, perfil },
        SEGREDO_JWT,
        { expiresIn: "5m" }
    );
}

test("GET /produtos responde 200", async () => {
    const resposta = await fetch(url("/produtos"));
    assert.equal(resposta.status, 200);

    const pratos = await resposta.json();
    assert.ok(Array.isArray(pratos));
});

test("Rota inexistente responde 404", async () => {
    const resposta = await fetch(url("/rota-que-nao-existe"));
    assert.equal(resposta.status, 404);
});

test("POST /pedidos sem token responde 401", async () => {
    const resposta = await fetch(url("/pedidos"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
    });

    assert.equal(resposta.status, 401);
});

test("Token adulterado responde 401", async () => {
    const resposta = await fetch(url("/auth/eu"), {
        headers: {
            Authorization: `Bearer ${tokenDe("cliente")}x`
        }
    });

    assert.equal(resposta.status, 401);
});

test("Cliente acessando a fila da cozinha responde 403", async () => {
    const email = `teste-perfil-${Date.now()}@exemplo.com`;
    const senha = "SenhaTeste123!";

    const cadastro = await fetch(url("/auth/cadastro"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            nome: "Cliente Teste",
            email,
            senha,
            aceitouPrivacidade: true
        })
    });

    assert.equal(cadastro.status, 201);

    const login = await fetch(url("/auth/login"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, senha })
    });

    assert.equal(login.status, 200);

    const { token } = await login.json();

    const resposta = await fetch(url("/pedidos"), {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    assert.equal(resposta.status, 403);
});

test("Cadastro sem consentimento responde 400", async () => {
    const cadastro = {
        nome: "Teste Silva",
        email: `teste${Date.now()}@exemplo.com`,
        telefone: "71999990000",
        senha: "segredo123"
    };

    const resposta = await fetch(url("/auth/cadastro"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(cadastro)
    });

    assert.equal(resposta.status, 400);
});

test("JWT de conta excluída não acessa rotas protegidas", async () => {
    const email = `teste-exclusao-${Date.now()}@exemplo.com`;
    const senha = "SenhaTeste123!";

    const cadastro = await fetch(url("/auth/cadastro"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            nome: "Teste Exclusão",
            email,
            senha,
            aceitouPrivacidade: true
        })
    });

    assert.equal(cadastro.status, 201);

    const login = await fetch(url("/auth/login"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, senha })
    });

    assert.equal(login.status, 200);

    const { token } = await login.json();
    assert.ok(token);

    const exclusao = await fetch(url("/auth/conta"), {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    assert.equal(exclusao.status, 200);

    const respostaPedidos = await fetch(url("/pedidos/meus"), {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    assert.equal(respostaPedidos.status, 401);

    const respostaUsuario = await fetch(url("/auth/eu"), {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    assert.equal(respostaUsuario.status, 401);
});

test("PRIMEIRA10 aplica desconto somente na primeira compra", async () => {

    await pool.query(
        "UPDATE produtos SET estoque_dia = 30 WHERE id = 1"
    );

    const email = `teste-cupom-${Date.now()}@exemplo.com`;
    const senha = "SenhaTeste123!";

    const cadastro = await fetch(url("/auth/cadastro"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            nome: "Cliente Cupom",
            email,
            senha,
            aceitouPrivacidade: true
        })
    });

    assert.equal(cadastro.status, 201);

    const login = await fetch(url("/auth/login"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, senha })
    });

    assert.equal(login.status, 200);

    const { token } = await login.json();

    const criarPedido = () => fetch(url("/pedidos"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
            cliente: "Cliente Cupom",
            bairro: "Barra",
            hora: 12,
            itens: [{ id: 1, qtd: 3 }],
            cupom: "PRIMEIRA10",
            pagamento: "pix"
        })
    });

    const primeiraResposta = await criarPedido();
    assert.equal(primeiraResposta.status, 201);

    const primeiroPedido = await primeiraResposta.json();

    assert.equal(primeiroPedido.total, 5973);
    assert.equal(primeiroPedido.pagamento, "pix");

    const segundaResposta = await criarPedido();
    assert.equal(segundaResposta.status, 201);

    const segundoPedido = await segundaResposta.json();

    assert.equal(segundoPedido.total, 6570);
    assert.equal(segundoPedido.pagamento, "pix");

    const terceiraResposta = await fetch(url("/pedidos"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
            cliente: "Cliente Cupom",
            bairro: "Barra",
            hora: 12,
            itens: [{ id: 1, qtd: 3 }],
            cupom: "PRIMEIRA10",
            pagamento: "dinheiro",
            primeiraCompra: true
        })
    });

    assert.equal(terceiraResposta.status, 201);

    const terceiroPedido = await terceiraResposta.json();

    assert.equal(terceiroPedido.total, 6570);
    assert.equal(terceiroPedido.pagamento, "dinheiro");
});

test("Pedido com pagamento inválido ou ausente responde 400", async () => {
    const email = `teste-pagamento-${Date.now()}@exemplo.com`;
    const senha = "SenhaTeste123!";

    const cadastro = await fetch(url("/auth/cadastro"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            nome: "Cliente Pagamento",
            email,
            senha,
            aceitouPrivacidade: true
        })
    });

    assert.equal(cadastro.status, 201);

    const login = await fetch(url("/auth/login"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, senha })
    });

    assert.equal(login.status, 200);

    const { token } = await login.json();

    for (const pagamento of ["cartao", "", undefined]) {
        const resposta = await fetch(url("/pedidos"), {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                cliente: "Cliente Pagamento",
                bairro: "Barra",
                hora: 12,
                itens: [{ id: 1, qtd: 3 }],
                cupom: "",
                pagamento
            })
        });

        assert.equal(resposta.status, 400);
    }
});

test("GET /saude informa a versão sem expor configuração", async () => {
    const resposta = await fetch(url("/saude"));
    assert.equal(resposta.status, 200);
    const { default: fs } = await import("node:fs/promises");
    const { version } = JSON.parse(await fs.readFile(new URL("../package.json", import.meta.url), "utf8"));
    const corpo = await resposta.json();
    assert.equal(corpo.status, "ok");
    assert.equal(corpo.versao, version);
    assert.equal(corpo.banco, "ok");
    assert.ok(Number.isFinite(Date.parse(corpo.horario)));
});

test("CRUD administrativo, cotação e última unidade concorrente", async () => {
    const { cadastrar } = await import("../src/services/authService.js");
    const { randomUUID } = await import("node:crypto");
    const chave = randomUUID().slice(0, 8);
    const senha = "SenhaTemporaria123!";
    const acessar = async (perfil) => {
        const email = `e5-${perfil}-${randomUUID()}@example.test`;
        const nome = "Pessoa de Teste";
        if (perfil === "cliente") {
            const resposta = await fetch(url("/auth/cadastro"), {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nome, email, senha, aceitouPrivacidade: true })
            });
            assert.equal(resposta.status, 201);
        } else {
            await cadastrar({ nome, email, senha }, perfil);
        }
        const resposta = await fetch(url("/auth/login"), {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, senha })
        });
        assert.equal(resposta.status, 200);
        return (await resposta.json()).token;
    };
    const admin = await acessar("admin");
    const cozinha = await acessar("cozinha");
    const cliente = await acessar("cliente");
    const outroCliente = await acessar("cliente");
    const req = (caminho, token, method = "GET", dados) => fetch(url(caminho), {
        method,
        headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(dados ? { "Content-Type": "application/json" } : {})
        },
        body: dados ? JSON.stringify(dados) : undefined
    });
    const rota = "/admin/produtos";
    const produto = { nome: `Prato de teste ${chave}`, preco: 3200, estoque: 1 };
    assert.equal((await req(rota)).status, 401);
    for (const perfil of [cliente, cozinha]) {
        assert.equal((await req(rota, perfil, "POST", produto)).status, 403);
    }
    assert.equal((await req(rota, admin, "POST", { ...produto, estoque: -1 })).status, 400);
    const criado = await req(rota, admin, "POST", produto);
    assert.equal(criado.status, 201);
    const { id } = await criado.json();
    const caminho = `${rota}/${id}`;
    assert.equal((await req(caminho, admin)).status, 200);
    const alterado = await req(caminho, admin, "PATCH", { preco: 3500 });
    assert.equal(alterado.status, 200);
    assert.equal((await alterado.json()).preco, 3500);

    // Validacao das imagens dos produtos
    const foto = "https://example.com/prato.jpg";

    const comFoto = await req(caminho, admin, "PATCH", {
        imagem_url: foto
    });
    assert.equal(comFoto.status, 200);
    assert.equal((await comFoto.json()).imagem_url, foto);

    const fotoPublica = await req(`/produtos/${id}`);
    assert.equal(fotoPublica.status, 200);
    assert.equal((await fotoPublica.json()).imagem_url, foto);

    for (const invalida of [
        "http://example.com/foto.jpg",
        "javascript:alert(1)",
        "link-invalido",
        "https://usuario:senha@example.com/foto.jpg",
        123
    ]) {
        const resposta = await req(caminho, admin, "PATCH", {
            imagem_url: invalida
        });
        assert.equal(resposta.status, 400);
    }

    const novaFoto = "https://example.com/novo-prato.jpg";
    const editada = await req(caminho, admin, "PATCH", {
        imagem_url: novaFoto
    });
    assert.equal(editada.status, 200);
    assert.equal((await editada.json()).imagem_url, novaFoto);

    const semFoto = await req(caminho, admin, "PATCH", {
        imagem_url: null
    });
    assert.equal(semFoto.status, 200);
    assert.equal((await semFoto.json()).imagem_url, null);

    const cadastroFoto = await req(rota, admin, "POST", {
        ...produto,
        nome: produto.nome + " com foto",
        imagem_url: foto
    });
    assert.equal(cadastroFoto.status, 201);
    const produtoComFoto = await cadastroFoto.json();
    assert.equal(produtoComFoto.imagem_url, foto);

    assert.equal((await req(
        `${rota}/${produtoComFoto.id}`,
        admin,
        "DELETE"
    )).status, 204);


    const pedido = {
        cliente: "Pessoa de Teste", bairro: "Barra", hora: 12,
        itens: [{ id, qtd: 1 }], pagamento: "pix"
    };
    const cotacao = await req("/pedidos/cotacao", cliente, "POST", pedido);
    assert.equal(cotacao.status, 200);
    assert.deepEqual(await cotacao.json(), { subtotal: 3500, taxa: 600, desconto: 0, total: 4100 });
    assert.equal((await (await req(`/produtos/${id}`)).json()).estoque, 1);
    assert.equal((await req("/pedidos", cliente, "POST", { ...pedido, totalEsperado: 3800 })).status, 400);
    assert.equal((await req("/pedidos", cliente, "POST", { ...pedido, itens: [...pedido.itens, ...pedido.itens] })).status, 400);

    const tentativas = await Promise.all([cliente, outroCliente].map(token =>
        req("/pedidos", token, "POST", { ...pedido, totalEsperado: 4100 })
    ));
    assert.deepEqual(tentativas.map(resposta => resposta.status).sort(), [201, 400]);
    const salvo = await tentativas.find(resposta => resposta.status === 201).json();
    assert.equal(salvo.itens[0].precoUnitario, 3500);
    assert.equal(salvo.pagamento, "pix");
    const fila = await req("/pedidos", cozinha);
    assert.equal(fila.status, 200);
    assert.ok((await fila.json()).some(item => item.id === salvo.id));
    const atualizar = await req(`/pedidos/${salvo.id}/status`, cozinha, "PATCH", { status: "em preparo" });
    assert.equal(atualizar.status, 200);
    assert.equal((await atualizar.json()).status, "em preparo");
    assert.equal((await (await req(`/produtos/${id}`)).json()).estoque, 0);
    assert.equal((await req(caminho, admin, "DELETE")).status, 204);
    assert.equal((await req(`/produtos/${id}`)).status, 404);
    assert.equal((await (await req(caminho, admin)).json()).ativo, false);
});

test("Relógio de demonstração: desativado por padrão e protegido", async () => {
    const anterior = process.env.MODO_DEMONSTRACAO;
    try {
        process.env.MODO_DEMONSTRACAO = "false";
        assert.deepEqual(await (await fetch(url("/demonstracao"))).json(), { habilitado: false, hora: null });
        const alterar = (hora, token) => fetch(url("/admin/demonstracao"), {
            method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
            body: JSON.stringify({ hora })
        });
        assert.equal((await alterar(12)).status, 404);
        process.env.MODO_DEMONSTRACAO = "true";
        assert.equal((await alterar(12)).status, 401);
        const email = "teste-relogio-" + Date.now() + "@exemplo.com";
        const senha = "SenhaTeste123!";
        const cadastro = await fetch(url("/auth/cadastro"), {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nome:"Cliente Relogio",email,senha,aceitouPrivacidade:true})});
        assert.equal(cadastro.status,201);
        const entrar = async () => (await (await fetch(url("/auth/login"), {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,senha})})).json()).token;
        const cliente = await entrar();
        assert.equal((await alterar(12, cliente)).status,403);
        await pool.query("UPDATE usuarios SET perfil = 'admin' WHERE email = $1",[email]);
        const admin = await entrar();
        assert.equal((await alterar(24,admin)).status,400);
        assert.equal((await alterar(10,admin)).status,200);
        assert.equal((await (await fetch(url("/demonstracao"))).json()).hora,10);
        assert.equal((await alterar(12,admin)).status,200);
        assert.equal((await (await fetch(url("/demonstracao"))).json()).hora,12);
        assert.equal((await alterar(null,admin)).status,200);
    } finally {
        if (anterior === undefined) delete process.env.MODO_DEMONSTRACAO;
        else process.env.MODO_DEMONSTRACAO = anterior;
    }
});
