// Backup das cinco tabelas do banco.
// Contem dados pessoais: nunca enviar ao GitHub.
import { mkdir, writeFile } from "node:fs/promises";
import dayjs from "dayjs";
import pool from "./db.js";

const TABELAS = [
    "usuarios",
    "produtos",
    "bairros",
    "cupons",
    "pedidos"
];

let conexao;

try {
    conexao = await pool.connect();

    await conexao.query(
        "BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY"
    );

    const copia = {
        feitoEm: new Date().toISOString(),
        tabelas: {}
    };

    for (const tabela of TABELAS) {
        const { rows } = await conexao.query(
            `SELECT * FROM public.${tabela} ORDER BY id`
        );

        copia.tabelas[tabela] = rows;
        console.log(`${tabela}: ${rows.length} linhas`);
    }

    await conexao.query("COMMIT");

    await mkdir("backups", {
        recursive: true,
        mode: 0o700
    });

    const nome = `backups/backup-${dayjs().format("YYYY-MM-DD-HH[h]mmss-SSS")}.json`;

    await writeFile(nome, JSON.stringify(copia, null, 2), {
        mode: 0o600,
        flag: "wx"
    });

    console.log("backup salvo em", nome);

} catch (erro) {
    if (conexao) {
        await conexao.query("ROLLBACK").catch(() => {});
    }

    console.log("o backup falhou:", erro.message);
    process.exitCode = 1;

} finally {
    if (conexao) conexao.release();
    await pool.end();
}
