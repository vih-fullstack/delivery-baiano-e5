import {
  criarPedido,
  buscarPedido
} from "./services/pedidoService.js";

const pedido = await criarPedido({
  cliente: "Teste",
  bairro: "Barra",
  hora: 12,
  itens: [{ id: 1, qtd: 3}],
});

console.log("criado:", pedido.id, "total:", pedido.total);

try {
  await buscarPedido(999);
} catch (erro) {
  console.log("esperado:", erro.message);
}