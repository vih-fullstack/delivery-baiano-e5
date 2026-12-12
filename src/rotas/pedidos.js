
// src/rotas/pedidos.js - o mapa, com quem pode cada rota
import { Router } from "express";
import * as controller from "../controllers/pedidoController.js";
import { autenticar } from "../middlewares/autenticar.js";
import { autorizar } from "../middlewares/autorizar.js";
import { validarPedido } from "../middlewares/validar.js";

const rotas = Router();
const cozinhaOuAdmin = autorizar("cozinha", "admin");

rotas.post("/pedidos/cotacao", autenticar, autorizar("cliente"), validarPedido, controller.cotar);
rotas.post("/pedidos", autenticar, autorizar("cliente"), validarPedido, controller.criar);
rotas.get("/pedidos", autenticar, cozinhaOuAdmin, controller.fila);
rotas.get("/pedidos/meus", autenticar, autorizar("cliente"), controller.meus);
rotas.get("/pedidos/:id", autenticar, controller.buscar);
rotas.patch("/pedidos/:id/status", autenticar, cozinhaOuAdmin, controller.mudarStatus);

export default rotas;
