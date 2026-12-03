import { Router } from "express";
import * as controller from "../controllers/relatorioController.js";
import { autenticar } from "../middlewares/autenticar.js";
import { autorizar } from "../middlewares/autorizar.js";

const rotas = Router();

rotas.get(
    "/relatorios/pedidos.csv",
    autenticar,
    autorizar("admin"),
    controller.pedidosCsv
);

export default rotas;