import * as servico  from "../services/authService.js";

// POST /auth/cadastro
export async function cadastro(req, res) {
    const usuario = await servico.cadastrar(req.body ?? {});
    res.status(201).json(usuario);
}

// POST /auth/login
export async function login(req, res) {
    const resposta = await servico.entrar(req.body ?? {});
    res.json(resposta);
}

// GET /auth/eu - o middleware autenticar já pôs o req.usuario
export async function eu(req, res) {
    const usuario = await servico.buscarUsuario(req.usuario.id);
    res.json(usuario);
}

// DELETE /auth/conta
export async function excluirConta(req, res) {
    const resposta = await servico.excluirConta(req.usuario.id);
    res.json(resposta);
}