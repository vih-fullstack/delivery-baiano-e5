import pool from "../db.js";

const CAMPOS = "id, nome, descricao, preco_centavos AS preco, estoque_dia AS estoque, ativo, imagem_url";
const COLUNAS = { nome: "nome", descricao: "descricao", preco: "preco_centavos", estoque: "estoque_dia", ativo: "ativo", imagem_url: "imagem_url" };

export async function listar({ incluirInativos = false } = {}) {
    const { rows } = await pool.query(`SELECT ${CAMPOS} FROM produtos WHERE ($1 OR ativo) ORDER BY id`, [incluirInativos]);
    return rows;
}

export async function buscarPorId(id, { incluirInativos = false } = {}) {
    const { rows } = await pool.query(`SELECT ${CAMPOS} FROM produtos WHERE id = $1 AND ($2 OR ativo)`, [id, incluirInativos]);
    return rows[0];
}

export async function salvar({ nome, descricao, preco, estoque, ativo, imagem_url = null }) {
    const { rows } = await pool.query(
        `INSERT INTO produtos (nome, descricao, preco_centavos, estoque_dia, ativo, imagem_url)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${CAMPOS}`,
        [nome, descricao, preco, estoque, ativo, imagem_url]
    );
    return rows[0];
}

export async function atualizar(id, dados) {
    const chaves = Object.keys(COLUNAS).filter((chave) => Object.hasOwn(dados, chave));
    const definicoes = chaves.map((chave, i) => `${COLUNAS[chave]} = $${i + 2}`);
    const { rows } = await pool.query(
        `UPDATE produtos SET ${definicoes.join(", ")} WHERE id = $1 RETURNING ${CAMPOS}`,
        [id, ...chaves.map((chave) => dados[chave])]
    );
    return rows[0];
}

export async function buscarItens(ids, executor = pool, bloquear = false) {
    const { rows } = await executor.query(
        `SELECT ${CAMPOS} FROM produtos WHERE id = ANY($1::integer[]) ORDER BY id${bloquear ? " FOR UPDATE" : ""}`,
        [ids]
    );
    return rows;
}

export async function baixarEstoque(id, qtd, executor) {
    const { rowCount } = await executor.query(
        "UPDATE produtos SET estoque_dia = estoque_dia - $2 WHERE id = $1 AND ativo AND estoque_dia >= $2",
        [id, qtd]
    );
    return rowCount === 1;
}
