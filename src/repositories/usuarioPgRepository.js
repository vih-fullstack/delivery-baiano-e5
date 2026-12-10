
// src/repositories/usuarioPgRepository.js
import pool from "../db.js";

function paraUsuario(linha) {
    if (!linha) {
        return undefined;
    }
    return {
        id: linha.id,
        nome: linha.nome,
        email: linha.email,
        telefone: linha.telefone,
        senhaHash: linha.senha_hash,
        perfil: linha.perfil,
        consentimento: linha.consentimento,
        criadoEm: linha.criado_em,
        removidoEm: linha.removido_em,
    };
}

export async function listar() {
    const { rows } = await pool.query(
        "SELECT * FROM usuarios ORDER BY id"
    );
    return rows.map(paraUsuario);
}

export async function buscarPorEmail(email) {
    const { rows } = await pool.query(
        "SELECT * FROM usuarios WHERE email = $1",
        [email]
    );
    return paraUsuario(rows[0]);
}

export async function buscarPorId(id) {
    const { rows } = await pool.query(
        "SELECT * FROM usuarios WHERE id = $1",
        [id]
    );
    return paraUsuario(rows[0]);
}

export async function salvar(dados) {
    const { rows } = await pool.query(
        `INSERT INTO usuarios
        (nome, email, telefone, senha_hash, perfil, consentimento)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [
            dados.nome,
            dados.email,
            dados.telefone,
            dados.senhaHash,
            dados.perfil,
            dados.consentimento
        ]
    );
    return paraUsuario(rows[0]);
}

export async function anonimizar(id) {
    await pool.query(
        `UPDATE usuarios
        SET nome = 'Cliente removido',
            email = NULL,
            telefone = NULL,
            senha_hash = NULL,
            consentimento = NULL,
            removido_em = now()
        WHERE id = $1`,
        [id]
    );
}
