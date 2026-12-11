
// src/services/pedidoService.js - as regras do pedido, sem req e sem res
import Produto from "../models/Produto.js";
import Pedido from "../models/Pedido.js";
import { buscarProduto } from "../dados/cardapio.js";
import * as repositorio from "../repositories/pedidoPgRepository.js";
import { ErroValidacao, ErroNaoEncontrado, ErroSemPermissao } from "../erros.js";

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

// O prato do cardápio vira um Produto
function produtoDoCardapio(id) {
  const dados = buscarProduto(Number(id));

  if (!dados) {
    throw new ErroValidacao(`prato ${id} não existe`);
  }

  return new Produto(
    dados.id,
    dados.nome,
    dados.preco,
    dados.estoque,
    dados.ativo
  );
}

// Cria o pedido, valida e grava
export async function criarPedido(
  { cliente, bairro, hora, itens, cupom = "", pagamento },
  usuario
) {
  if (!cliente) {
    throw new ErroValidacao("informe o nome do cliente");
  }

  if (!Array.isArray(itens) || itens.length === 0) {
    throw new ErroValidacao("o pedido precisa de pelo menos um item");
  }

  if (!PAGAMENTOS.includes(pagamento)) {
    throw new ErroValidacao("Escolha Pix ou Dinheiro");
  }

  const pedidosAnteriores = await repositorio.listar();

  const primeiraCompra = !pedidosAnteriores.some(
    (pedido) => pedido.usuarioId === usuario.id
  );

  const pedido = new Pedido(
    bairro,
    hora,
    cupom,
    primeiraCompra
  );

  for (const item of itens) {
    pedido.adicionarItem(
      produtoDoCardapio(item.id),
      item.qtd
    );
  }

  return repositorio.salvar({
    cliente,
    usuarioId: usuario.id,
    ...pedido.paraObjeto(),
    pagamento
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
