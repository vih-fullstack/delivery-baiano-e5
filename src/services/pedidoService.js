
// src/services/pedidoService.js - as regras do pedido, sem req e sem res
import Produto from "../models/Produto.js";
import Pedido from "../models/Pedido.js";
import * as produtosRepositorio from "../repositories/produtoPgRepository.js";
import { calcularDesconto, calcularTaxa } from "../regras.js";
import * as repositorio from "../repositories/pedidoPgRepository.js";
import { ErroValidacao, ErroNaoEncontrado, ErroNaoAutenticado, ErroSemPermissao } from "../erros.js";

// Os status que um pedido pode ter
const STATUS = [
    "recebido",
    "em preparo",
    "saiu para entrega",
    "entregue",
    "cancelado"
];

// Formas de pagamento aceitas
const PAGAMENTOS = ["pix", "dinheiro"];

function agregarItens(itens) {
    if (!Array.isArray(itens) || itens.length === 0) {
        throw new ErroValidacao("o pedido precisa de pelo menos um item");
    }
    const quantidades = new Map();
    for (const { id, qtd } of itens) {
        if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new ErroValidacao("id do prato inválido");
        if (!Number.isInteger(qtd) || qtd < 1) throw new ErroValidacao("quantidade inválida");
        const total = (quantidades.get(id) ?? 0) + qtd;
        if (total > 50) throw new ErroValidacao("o pedido permite até 50 unidades por prato");
        quantidades.set(id, total);
    }
    return [...quantidades].sort(([a], [b]) => a - b).map(([id, qtd]) => ({ id, qtd }));
}

async function montarPedido({ bairro, hora, itens, cupom = "" }, usuarioId, executor) {
    const itensAgrupados = agregarItens(itens);
    const dados = await produtosRepositorio.buscarItens(itensAgrupados.map(({ id }) => id), executor, Boolean(executor));
    const porId = new Map(dados.map((produto) => [produto.id, produto]));
    const primeiraCompra = cupom === "PRIMEIRA10" && !(await repositorio.temPedido(usuarioId, executor));
    const pedido = new Pedido(bairro, hora, cupom, primeiraCompra);
    for (const { id, qtd } of itensAgrupados) {
        const prato = porId.get(id);
        if (!prato) throw new ErroValidacao(`prato ${id} não existe`);
        pedido.adicionarItem(new Produto(prato.id, prato.nome, prato.preco, prato.estoque, prato.ativo), qtd);
    }
    return { pedido, itensAgrupados, primeiraCompra };
}

export async function cotarPedido(dados, usuario) {
    const { pedido, primeiraCompra } = await montarPedido(dados, usuario.id);
    const total = pedido.total();
    const subtotal = pedido.subtotal();
    const taxa = calcularTaxa(dados.bairro);
    const desconto = calcularDesconto(subtotal, dados.cupom, primeiraCompra);
    return { subtotal, taxa, desconto, total };
}

export async function criarPedido({ cliente, pagamento, totalEsperado, ...dados }, usuario) {
    if (!cliente) throw new ErroValidacao("informe o nome do cliente");
    if (!PAGAMENTOS.includes(pagamento)) throw new ErroValidacao("Escolha Pix ou Dinheiro");

    return repositorio.emTransacao(async (executor) => {
        // Serializa as compras da mesma conta. Produtos ficam bloqueados na ordem do ID.
        if (!(await repositorio.bloquearCliente(usuario.id, executor))) {
            throw new ErroNaoAutenticado("usuário não existe mais");
        }
        const { pedido, itensAgrupados } = await montarPedido(dados, usuario.id, executor);
        const pedidoValidado = pedido.paraObjeto();
        if (totalEsperado !== undefined && pedidoValidado.total !== totalEsperado) {
            throw new ErroValidacao("o total mudou; confira a prévia do pedido novamente");
        }
        for (const { id, qtd } of itensAgrupados) {
            if (!(await produtosRepositorio.baixarEstoque(id, qtd, executor))) {
                throw new ErroValidacao(`prato ${id}: estoque insuficiente`);
            }
        }
        return repositorio.salvar({ cliente, usuarioId: usuario.id, ...pedidoValidado, pagamento }, executor);
    });
}

// Um pedido pelo número: o cliente só vê o que é dele
export async function buscarPedido(id, usuario) {
    const pedido = await repositorio.buscarPorId(id);

    if (!pedido) {
        throw new ErroNaoEncontrado(`pedido ${id} não existe`);
    }

    if (
        usuario.perfil === "cliente" &&
        pedido.usuarioId !== usuario.id
    ) {
        throw new ErroSemPermissao("esse pedido não é seu");
    }

    return pedido;
}

// Os pedidos de um cliente, do mais novo para o mais antigo
export async function listarDoCliente(usuarioId) {
    const pedidos = await repositorio.listar();

    return pedidos
        .filter((pedido) => pedido.usuarioId === usuarioId)
        .reverse();
}

// A fila da cozinha
export async function listarFila() {
    const pedidos = await repositorio.listar();

    return pedidos.filter(
        (pedido) =>
            pedido.status !== "entregue" &&
            pedido.status !== "cancelado"
    );
}

// A cozinha muda só o status
export async function mudarStatus(id, status) {
    if (!STATUS.includes(status)) {
        throw new ErroValidacao(
            `status inválido. Use um destes: ${STATUS.join(", ")}`
        );
    }

    const pedido = await repositorio.atualizarStatus(id, status);

    if (!pedido) {
        throw new ErroNaoEncontrado(`pedido ${id} não existe`);
    }

    return pedido;
}
