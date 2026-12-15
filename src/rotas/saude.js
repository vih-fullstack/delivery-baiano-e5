// src/rotas/saude.js - GET /saude: o Delivery está de pé? (Aula 34)
// Sem login e sem dado pessoal: é a primeira conferência do teste de fumaça
import { Router } from "express";
import { readFileSync } from "node:fs";
import path from "node:path";
import pool from "../db.js";

// A versão vem do package.json: a mesma da tag no GitHub (v1.1.0)
const arquivo = path.join(import.meta.dirname, "..", "..", "package.json");
const { version } = JSON.parse(readFileSync(arquivo, "utf8"));

const rotas = Router();

rotas.get("/saude", async (req, res) => {
    const resposta = {
        status: "ok",
        versao: version,
        banco: "ok",
        horario: new Date().toISOString(),
    };
    try {
        await pool.query("SELECT 1"); // a consulta mais simples que existe
    } catch (erro) {
        console.error("saude: o banco não respondeu:", erro.message || erro.code); // o detalhe fica no log
        resposta.status = "com problema";
        resposta.banco = "fora do ar";
        return res.status(503).json(resposta); // 503: serviço indisponível
    }
    res.json(resposta);
});

export default rotas;
