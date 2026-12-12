import { readFile } from "node:fs/promises";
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
  const arquivo = process.argv[2];

  if (!arquivo) {
    throw new Error("Informe o arquivo de backup");
  }

  const destino = new URL(process.env.DATABASE_URL);

  if (!["localhost", "127.0.0.1", "[::1]"].includes(destino.hostname)) {
    throw new Error("Restauracao de teste permitida apenas em banco local");
  }

  const copia = JSON.parse(await readFile(arquivo, "utf8"));

  if (!copia.tabelas ||
      Object.keys(copia.tabelas).length !== TABELAS.length ||
      !TABELAS.every(t => Array.isArray(copia.tabelas[t]))) {
    throw new Error("Backup incompleto ou invalido");
  }

  conexao = await pool.connect();
  await conexao.query("BEGIN");
  await conexao.query("CREATE SCHEMA restauro");

  for (const tabela of TABELAS) {
    const linhas = copia.tabelas[tabela];

    const metadados = await conexao.query(
      `SELECT column_name
       FROM information_schema.columns
       WHERE table_schema = 'public'
       AND table_name = $1`,
      [tabela]
    );

    const permitidas = new Set(
      metadados.rows.map(r => r.column_name)
    );

    await conexao.query(
      `CREATE TABLE restauro.${tabela}
       (LIKE public.${tabela} INCLUDING ALL)`
    );

    for (const linha of linhas) {
      const colunas = Object.keys(linha);

      if (!colunas.length || colunas.some(c =>
        !permitidas.has(c) || !/^[a-z_][a-z0-9_]*$/.test(c)
      )) {
        throw new Error("Coluna invalida no backup");
      }

      const valores = colunas.map(c =>
        typeof linha[c] === "object" && linha[c] !== null
          ? JSON.stringify(linha[c])
          : linha[c]
      );

      const lugares = colunas.map((c, i) =>
        `$${i + 1}`
      ).join(", ");

      await conexao.query(
        `INSERT INTO restauro.${tabela}
         (${colunas.join(", ")})
         OVERRIDING SYSTEM VALUE
         VALUES (${lugares})`,
        valores
      );
    }

    const { rows } = await conexao.query(
      `SELECT count(*)::int AS total FROM restauro.${tabela}`
    );

    if (rows[0].total !== linhas.length) {
      throw new Error(`Divergencia na tabela ${tabela}`);
    }

    console.log(`${tabela}: ${linhas.length} no arquivo, ${rows[0].total} restauradas - OK`);
  }

  console.log("Restauracao das cinco tabelas conferida.");

} catch (erro) {
  console.log("Restauracao falhou:", erro.message);
  process.exitCode = 1;

} finally {
  if (conexao) {
    await conexao.query("ROLLBACK");
    conexao.release();
  }

  await pool.end();
}
