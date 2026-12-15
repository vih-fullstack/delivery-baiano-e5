import pool from "./db.js";

try {
    const { rows } = await pool.query(
        "SELECT now() AS agora, current_database() AS banco"
    );

    console.log(
        "conectou no banco",
        rows[0].banco,
        "às",
        rows[0].agora.toLocaleString("pt-BR")
    );

    const tabelas = await pool.query(
        "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY 1"
    );

    console.log(
        "tabelas:",
        tabelas.rows.map((t) => t.table_name).join(", ") || "nenhuma"
    );
} catch (erro) {
    console.error("erro ao testar o banco:", erro.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}
