import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { listar } from "../repositories/pedidoArquivoRepository.js";
import { gerarCsv } from "../services/relatorioService.js";

const PASTA = path.join(import.meta.dirname, "..", "..", "data");
const ARQUIVO = path.join(PASTA, "relatorio-pedidos.csv");

const pedidos = await listar();

await mkdir(PASTA, { recursive: true });
await writeFile(ARQUIVO, gerarCsv(pedidos), "utf-8");

console.log(`${pedidos.length} pedido(s) em ${ARQUIVO}`);