import { Router } from "express";
import * as controller from "../controllers/authController.js";
import { autenticar } from "../middlewares/autenticar.js";
import { autorizar } from "../middlewares/autorizar.js";
import { validarCadastro, validarLogin } from "../middlewares/validar.js";

const rotas = Router();

rotas.post("/auth/cadastro", validarCadastro, controller.cadastro);
rotas.post("/auth/login", validarLogin, controller.login);
rotas.get("/auth/eu", autenticar , controller.eu); // Só com token
rotas.delete("/auth/conta", autenticar, autorizar("cliente"), controller.excluirConta);

export default rotas;