// src/repositories/usuarioArquivoRepository.js - guarda os usuários em data/usuarios.json
// Quando o banco chegar, só este arquivo muda (as outras camadas ficam iguais)
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const PASTA = path.join(import.meta.dirname, "..", "..", "data");
const ARQUIVO = path.join(PASTA, "usuarios.json");

// Todos os usuários gravados; se o arquivo ainda não existe, lista vazia
export async function listar() {
    try {
        const texto = await readFile(ARQUIVO, "utf-8");
        return JSON.parse(texto);
    } catch (erro) {
        if (erro.code === "ENOENT") {
            return [];
        }
        throw erro;
    }
}

// O usuário com esse e-mail, ou undefined
export async function buscarPorEmail(email) {
    const usuarios = await listar();
    return usuarios.find((usuario) => usuario.email === email);
}

// O usuário com esse id, ou undefined
export async function buscarPorId(id) {
    const usuarios = await listar();
    return usuarios.find((usuario) => usuario.id === id);
}

// Dá o próximo id, grava a lista inteira e devolve o usuário com o id
export async function salvar(dados) {
    const usuarios = await listar();
    const maiorId = usuarios.reduce((maior, usuario) => Math.max(maior, usuario.id), 0);
    const novo = { id: maiorId + 1, ...dados, criadoEm: new Date().toISOString() };
    usuarios.push(novo);
    await mkdir(PASTA, { recursive: true });
    await writeFile(ARQUIVO, JSON.stringify(usuarios, null, 2), "utf-8");
    return novo;
}

// LGPD: remove os dados pessoais da conta
export async function anonimizar(id) {
    const usuarios = await listar();
    const usuario = usuarios.find((u) => u.id === id);

    if (!usuario) {
        return;
    }

    usuario.nome = "Cliente removido";
    usuario.email = null;
    usuario.telefone = null;
    delete usuario.senhaHash;
    delete usuario.consentimento;
    usuario.removidoEm = new Date().toISOString();

    await writeFile(ARQUIVO, JSON.stringify(usuarios, null, 2), "utf-8");
}
