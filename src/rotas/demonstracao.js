import { Router } from "express";
import { autenticar } from "../middlewares/autenticar.js";
import { autorizar } from "../middlewares/autorizar.js";
import { ErroValidacao, ErroNaoEncontrado } from "../erros.js";

const rotas = Router();
let hora = null;
export function horaSimulada() {
    return process.env.MODO_DEMONSTRACAO === "true" ? hora : null;
}
function habilitado(req, res, next) {
    if (process.env.MODO_DEMONSTRACAO !== "true") throw new ErroNaoEncontrado("modo de demonstração desativado");
    next();
}
rotas.get("/demonstracao", (req, res) => {
    res.set("Cache-Control", "no-store").json({ habilitado: process.env.MODO_DEMONSTRACAO === "true", hora: horaSimulada() });
});
rotas.post("/admin/demonstracao", habilitado, autenticar, autorizar("admin"), (req, res) => {
    const valor = req.body?.hora;
    if (valor !== null && (!Number.isInteger(valor) || valor < 0 || valor > 23)) throw new ErroValidacao("hora inválida");
    hora = valor;
    res.json({ hora });
});
export default rotas;
