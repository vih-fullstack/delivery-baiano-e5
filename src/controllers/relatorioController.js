import * as servico from "../services/relatorioService.js";

export async function pedidosCsv(req, res) {
    const csv = await servico.pedidosCsv();
    res.attachment("pedidos.csv");
    res.type("text/csv").send(csv);
}