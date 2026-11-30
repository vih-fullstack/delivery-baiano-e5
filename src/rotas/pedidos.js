// src/rotas/pedidos.js - só o mapa: qual endereço chama qual controller
import { Router } from "express";
import * as controller from "../controllers/pedidoController.js";

const rotas = Router();

rotas.post("/pedidos", controller.criar);
rotas.get("/pedidos/:id", controller.buscar);
rotas.patch("/pedidos/:id/status", controller.mudarStatus);

export default rotas;