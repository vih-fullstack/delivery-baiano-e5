// src/middleware/autenticar.js - confere o token antes da rota
import jwt from "jsonwebtoken";
import { SEGREDO_JWT } from "../config/auth.js";
import { ErroNaoAutenticado } from "../erros.js";
import { buscarPorId } from "../repositories/usuarioPgRepository.js";

// Cabeçalho esperado: Authorization: Bearer <token>
export async function autenticar(req, res, next) {
    const [tipo, token] = (req.headers.authorization ?? "").split(" ");
    let dados;

    if (tipo !== "Bearer" || !token) {
        throw new ErroNaoAutenticado("faça login para continuar");
    }

    try {
        dados = jwt.verify(token, SEGREDO_JWT);
    } catch {
        throw new ErroNaoAutenticado("token inválido ou vencido");
    }

    const usuario = await buscarPorId(dados.id);

    if (!usuario || usuario.removidoEm) {
        throw new ErroNaoAutenticado("usuário não existe mais");
    }

    req.usuario = {
        id: usuario.id,
        perfil: usuario.perfil
    };

    next();
}
