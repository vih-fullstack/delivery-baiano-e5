import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

const PASTA = path.join(import.meta.dirname, "..","..", "data");
const ARQUIVO = path.join(PASTA, "auditoria.log");

export async function registrar(linha) {
    await mkdir(PASTA, {recursive: true});

    await appendFile(
        ARQUIVO,
        JSON.stringify(linha) + "\n",
        "utf-8"
    );
}