import { Router } from "express";
import * as controller from "../controllers/authController.js";
import { autenticar } from "../middlewares/autenticar.js";

const rotas = Router();

rotas.post("/auth/cadastro", controller.cadastro);
rotas.post("/auth/login", controller.login);
rotas.get("/auth/eu", autenticar , controller.eu); // Só com token

export default rotasAuth;