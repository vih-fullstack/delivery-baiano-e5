
// src/controllers/pedidoController.js - lê a requisição, chama o serviço, responde
// O req.usuario ({ id, perfil }) vem do middleware autenticar.
import * as servico from "../services/pedidoService.js";

// POST /pedidos - o pedido fica no nome de quem está logado
export async function criar(req, res) {
    const pedido = await servico.criarPedido(req.body, req.usuario);
    res.status(201).json(pedido);
}

export async function cotar(req, res) {
    res.json(await servico.cotarPedido(req.body, req.usuario));
}

// GET /pedidos - a fila da cozinha
export async function fila(req, res) {
    res.json(await servico.listarFila());
}

// GET /pedidos/meus - os pedidos do cliente logado
export async function meus(req, res) {
    res.json(await servico.listarDoCliente(req.usuario.id));
}

// GET /pedidos/7
export async function buscar(req, res) {
    const pedido = await servico.buscarPedido(Number(req.params.id), req.usuario);
    res.json(pedido);
}

// PATCH /pedidos/7/status
export async function mudarStatus(req, res) {
    const { status } = req.body ?? {};
    const pedido = await servico.mudarStatus(Number(req.params.id), status);
    res.json(pedido);
}
