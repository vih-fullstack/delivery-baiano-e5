
// src/repositories/pedidoPgRepository.js
import pool from "../db.js";

function paraPedido(linha) {
    if (!linha) {
        return undefined;
    }

    return {
        id: linha.id,
        criadoEm: linha.criado_em.toISOString(),
        status: linha.status,
        cliente: linha.cliente,
        usuarioId: linha.usuario_id,
        bairro: linha.bairro,
        hora: linha.hora,
        itens: linha.itens,
        total: linha.total_centavos,
        pagamento: linha.pagamento,
    };
}

export async function listar() {
    const { rows } = await pool.query(
        "SELECT * FROM pedidos ORDER BY id"
    );

    return rows.map(paraPedido);
}

export async function buscarPorId(id) {
    if (!Number.isInteger(id)) {
        return undefined;
    }

    const { rows } = await pool.query(
        "SELECT * FROM pedidos WHERE id = $1",
        [id]
    );

    return paraPedido(rows[0]);
}

export async function salvar(dados, executor = pool) {
    const { rows } = await executor.query(
        `INSERT INTO pedidos
        (usuario_id, cliente, bairro, hora, itens, total_centavos, pagamento)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
            dados.usuarioId,
            dados.cliente,
            dados.bairro,
            dados.hora,
            JSON.stringify(dados.itens),
            dados.total,
            dados.pagamento
        ]
    );

    return paraPedido(rows[0]);
}

export async function atualizarStatus(id, status) {
    const { rows } = await pool.query(
        `UPDATE pedidos
        SET status = $1
        WHERE id = $2
        RETURNING *`,
        [status, id]
    );

    return paraPedido(rows[0]);
}

export async function anonimizarCliente(usuarioId) {
    const { rowCount } = await pool.query(
        `UPDATE pedidos
        SET cliente = 'Cliente removido'
        WHERE usuario_id = $1`,
        [usuarioId]
    );

    return rowCount;
}

export async function emTransacao(executar) {
    const conexao = await pool.connect();
    try {
        await conexao.query("BEGIN");
        const resultado = await executar(conexao);
        await conexao.query("COMMIT");
        return resultado;
    } catch (erro) {
        await conexao.query("ROLLBACK").catch(() => {});
        throw erro;
    } finally {
        conexao.release();
    }
}

export async function bloquearCliente(usuarioId, executor) {
    const { rowCount } = await executor.query(
        "SELECT id FROM usuarios WHERE id = $1 AND removido_em IS NULL FOR UPDATE",
        [usuarioId]
    );
    return rowCount === 1;
}

export async function temPedido(usuarioId, executor = pool) {
    const { rows } = await executor.query(
        "SELECT EXISTS (SELECT 1 FROM pedidos WHERE usuario_id = $1) AS tem_pedido",
        [usuarioId]
    );
    return rows[0].tem_pedido;
}
