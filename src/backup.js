// src/backup.js - copia as tabelas do banco para um arquivo (Aula 33)
// Rodar na pasta do repositório: npm run backup
// O arquivo tem dados pessoais e hash de senha: fica em backups/, FORA do Git (LGPD)
import { mkdir, writeFile } from "node:fs/promises";
import dayjs from "dayjs";
import pool from "./db.js";

const TABELAS = ["usuarios", "pedidos"]; // as tabelas do seu banco

try {
  const copia = { feitoEm: new Date().toISOString(), tabelas: {} };
  for (const tabela of TABELAS) {
    const { rows } = await pool.query(`SELECT * FROM ${tabela} ORDER BY id`);
    copia.tabelas[tabela] = rows;
    console.log(`${tabela}: ${rows.length} linhas`);
  }
  await mkdir("backups", { recursive: true });
  const nome = `backups/backup-${dayjs().format("YYYY-MM-DD-HH[h]mm")}.json`;
  await writeFile(nome, JSON.stringify(copia, null, 2));
  console.log("backup salvo em", nome);
} catch (erro) {
  console.log("o backup falhou:", erro.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
