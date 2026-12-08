
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import { SEGREDO_JWT } from "../src/config/auth.js";

let servidor;

before(() => new Promise((pronto) => {
    servidor = app.listen(0, pronto);
}));

after(() => servidor.close());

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
      "Content-Type": "application/json",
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
        headers: { "Content-Type": "application/json" },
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
})
