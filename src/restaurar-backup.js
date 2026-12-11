// src/restaurar-backup.js - o teste de restauração (Aula 33)
// Rodar: npm run restaurar -- backups/backup-2026-12-11-09h30.json
// Restaura o arquivo numa CÓPIA das tabelas, confere e desfaz tudo no fim:
// as tabelas de verdade não mudam
import { readFile } from "node:fs/promises";
import pool from "./db.js";

const arquivo = process.argv[2];
if (!arquivo) {
  console.log("diga qual arquivo: npm run restaurar -- backups/backup-....json");
  process.exit(1);
}

const copia = JSON.parse(await readFile(arquivo, "utf8"));
const conexao = await pool.connect(); // uma conexão só, para a transação

try {
  await conexao.query("BEGIN"); // daqui até o ROLLBACK, nada é para valer
  await conexao.query("CREATE SCHEMA restauro"); // uma pasta separada no banco
  for (const [tabela, linhas] of Object.entries(copia.tabelas)) {
    // a cópia vazia, com as mesmas colunas e regras da tabela de verdade
    await conexao.query(`CREATE TABLE restauro.${tabela} (LIKE public.${tabela} INCLUDING ALL)`);
    for (const linha of linhas) {
      const colunas = Object.keys(linha);
      // listas e objetos (itens, consentimento) voltam a ser texto JSON
      const valores = colunas.map((c) =>
        typeof linha[c] === "object" && linha[c] !== null ? JSON.stringify(linha[c]) : linha[c]
      );
      const lugares = colunas.map((c, i) => `$${i + 1}`).join(", ");
      // OVERRIDING SYSTEM VALUE: grava o id do arquivo, sem gerar um novo
      await conexao.query(
        `INSERT INTO restauro.${tabela} (${colunas.join(", ")}) OVERRIDING SYSTEM VALUE VALUES (${lugares})`,
        valores
      );
    }
    const { rows } = await conexao.query(`SELECT count(*)::int AS total FROM restauro.${tabela}`);
    const confere = rows[0].total === linhas.length ? "OK" : "DIFERENTE";
    console.log(`${tabela}: ${linhas.length} no arquivo, ${rows[0].total} restauradas - ${confere}`);
  }
  console.log("restauração conferida, feito em", copia.feitoEm);
} catch (erro) {
  console.log("a restauração falhou:", erro.message);
  process.exitCode = 1;
} finally {
  await conexao.query("ROLLBACK"); // desfaz a cópia: nada fica no banco
  conexao.release();
  await pool.end();
}
