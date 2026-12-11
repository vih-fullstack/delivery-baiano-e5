
import express from "express";
import path from "node:path";
import { readFileSync } from "node:fs";

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
import rotasProdutos from "./rotas/produtos.js";
import rotasPedidos from "./rotas/pedidos.js";
import rotasAuth from "./rotas/auth.js";
import rotasRelatorios from "./rotas/relatorios.js";
import { auditar } from "./middlewares/auditar.js";

import {
    ErroValidacao,
    ErroNaoEncontrado,
    ErroNaoAutenticado,
    ErroSemPermissao
} from "./erros.js";

const app = express();

// Middleware de log
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Auditoria de acessos - LGPD / NF03
app.use(auditar);

// Leitura de JSON
app.use(express.json());

// Arquivos estáticos da pasta public
app.use(express.static(path.join(import.meta.dirname, "..", "public")));

// Vivacidade do processo: a conexão com o banco é verificada nos fluxos da API.
app.get("/saude", (req, res) => res.json({ status: "ok", versao: version }));

// Rotas de produtos
app.use(rotasProdutos);
app.use(rotasPedidos);
app.use(rotasAuth);
app.use(rotasRelatorios);

// Rota não encontrada
app.use((req, res, next) => {
    next(new ErroNaoEncontrado(`rota ${req.method} ${req.url} não encontrada`));
});

// Central de erros
app.use((err, req, res, next) => {
    if (err instanceof ErroNaoAutenticado) {
        return res.status(401).json({ erro: err.message });
    }

    if (err instanceof ErroSemPermissao) {
        return res.status(403).json({ erro: err.message });
    }

    if (err instanceof ErroValidacao) {
        return res.status(400).json({ erro: err.message });
    }

    if (err instanceof ErroNaoEncontrado) {
        return res.status(404).json({ erro: err.message });
    }

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ erro: "JSON inválido" });
    }

    console.error(err);
    res.status(500).json({ erro: "Erro interno do servidor" });
});

export default app;
