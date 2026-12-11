
import { test } from "node:test";
import assert from "node:assert/strict";
import * as regras from "../src/regras.js";

test("Subtotal dos produtos", () => {
    assert.equal(regras.calcularSubtotal([1200, 600], [2, 1]), 3000);
});

test("Bairro fora da área não tem taxa", () => {
    assert.equal(regras.calcularTaxa("Lua"), 0);
});

test("PRIMEIRA10 só vale na primeira compra", () => {
    assert.equal(regras.calcularDesconto(3000, "PRIMEIRA10", true), 300);
    assert.equal(regras.calcularDesconto(3000, "PRIMEIRA10", false), 0);
});

test("Horário de funcionamento", () => {
    assert.equal(regras.dentroDoHorario(11), true);
    assert.equal(regras.dentroDoHorario(22), false);
});

test("Subtotal de 2 Acarajés e 1 Xinxim de Galinha", () => {
    assert.equal(regras.subtotalDosItens([
        { id: 1, qtd: 2 },
        { id: 6, qtd: 1 }
    ]), 7970);
});

test("Cenário 1: pedido comum de R$ 130,60", () => {
    const pedido = {
        itens: [
            { id: 1, qtd: 2 },
            { id: 2, qtd: 1 },
            { id: 6, qtd: 1 }
        ],
        bairro: "Barra",
        hora: 12,
        primeiraCompra: false,
        cupom: ""
    };

    assert.equal(regras.motivoDaRecusa(pedido), "");
    assert.equal(regras.calcularTotal(pedido), 13060);
});

test("Cenário 2: pedido com cupom de R$ 64,22", () => {
    const pedido = {
        itens: [{ id: 3, qtd: 2 }],
        bairro: "Rio Vermelho",
        hora: 19,
        primeiraCompra: true,
        cupom: "PRIMEIRA10"
    };

    assert.equal(regras.motivoDaRecusa(pedido), "");
    assert.equal(regras.calcularTotal(pedido), 6422);
});

test("Cenário 3: pedido abaixo do mínimo", () => {
    const pedido = {
        itens: [{ id: 1, qtd: 1 }],
        bairro: "Pituba",
        hora: 12,
        primeiraCompra: false,
        cupom: ""
    };

    assert.equal(
        regras.motivoDaRecusa(pedido),
        "abaixo do mínimo de R$ 30,00 em itens"
    );
});

test("Cenário 4: pedido fora do horário", () => {
    const pedido = {
        itens: [{ id: 3, qtd: 1 }],
        bairro: "Itapuã",
        hora: 22,
        primeiraCompra: false,
        cupom: ""
    };

    assert.equal(
        regras.motivoDaRecusa(pedido),
        "pedidos só das 11h às 22h"
    );
});

test("Cenário 5: bairro não atendido", () => {
    const pedido = {
        itens: [{ id: 4, qtd: 1 }],
        bairro: "Liberdade",
        hora: 13,
        primeiraCompra: false,
        cupom: ""
    };

    assert.equal(
        regras.motivoDaRecusa(pedido),
        "não entregamos em Liberdade"
    );
});
