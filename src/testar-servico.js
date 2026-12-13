// src/testar-servico.js - o serviço roda sem servidor, sem req e sem res
// Rodar: node src/testar-servico.js
import { criarPedido, buscarPedido } from "./services/pedidoService.js";

const joana = { id: 1, perfil: "cliente" };
const carlos = { id: 3, perfil: "cliente" };

const pedido = await criarPedido({
    cliente: "Teste",
    bairro: "Barra",
    hora: 12,
    pagamento: "pix",
    itens: [{ id: 1, qtd: 3 }],
}, joana);

console.log("criado:", pedido.id, "total:", pedido.total, "dono:", pedido.usuarioId);

try {
    await buscarPedido(999, joana);
} catch (erro) {
    console.log("esperado:", erro.message);
}

try {
    await buscarPedido(pedido.id, carlos);
} catch (erro) {
    console.log("esperado:", erro.message);
}