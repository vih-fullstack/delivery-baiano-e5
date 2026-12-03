import * as repositorio from "../repositories/pedidoArquivoRepository.js";

function campo(valor) {
    const texto = String(valor ?? "");
    if (texto.includes(";") || texto.includes('"') || texto.includes("\n")) {
        return `"${texto.replaceAll('"', '""')}"`;
    }
    return texto;
}

function dataBr(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    const dia = d.toLocaleDateString("pt-BR");
    const hora = d.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    });
    return `${dia} ${hora}`;
}

function reaisCsv(centavos) {
    return (centavos / 100).toFixed(2).replace(".", ",");
}

export function gerarCsv(pedidos) {
    const linhas = ["id;data;cliente;bairro;total;status"];

    for (const p of pedidos) {
        const colunas = [
            p.id,
            dataBr(p.criadoEm),
            p.cliente,
            p.bairro,
            reaisCsv(p.total),
            p.status ?? "recebido",
        ];

        linhas.push(colunas.map(campo).join(";"));
    }

    return "\uFEFF" + linhas.join("\n") + "\n";
}

export async function pedidosCsv() {
    return gerarCsv(await repositorio.listar());
}