// src/middleware/autenticar.js - confere o token antes da rota
import jwt from "jsonwebtoken";
import { SEGREDO_JWT } from "../config/auth.js";
import { ErroNaoAutenticado } from "../erros.js";

// Cabeçalho esperado: Authorization: Bearer <token>
export function autenticar(req, res, next) {
    const [tipo, token] = (req.headers.authorization ?? "").split(" ");
    if (tipo !== "Bearer" || !token) {
        throw new ErrorNaoAutenticado("faça login para continuar");
    }
    try {
        req.usuario = jwt.verify(token, SEGREDO_JWT); // { id, perfil, iat, exp}
    } catch {
        throw new ErroNaoAutenticado("token inválido ou vencido");
    }
    next();
}