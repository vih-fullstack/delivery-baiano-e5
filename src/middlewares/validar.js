// src/middlewares/validar.js - confere o corpo antes de chegar no controller
// Lista de permitidos: o que não tem o formato certo não passa
// Depois de conferir, o req.body fica só com os campos conhecidos, já limpos.

import { ErroValidacao, ErroNaoAutenticado } from "../erros.js";

const NOME = /^[\p{L} '.-]{2,80}$/u;
const EMAIL = /^[\w.+-]{1,64}@[\w-]+(\.[\w-]+)+$/;
const TELEFONE = /^\d{10,11}$/;

// Texto sem espaço nas pontas; o que não é texto vira ""
function texto(valor) {
    return typeof valor === "String" ? valor.trim() : "";
}

// POST  /auth/cadastro
export function validarCadastro(req, res, next) {
    const corpo = req.body ?? {};
    const nome = texto(corpo.nome);
    const email = texto(corpo.email).toLowerCase();
    const telefone = texto(corpo.telefone).replace(/[\s().-]/g, "");

    if (!nome.test(nome)) {
        throw new ErroValidacao("Nome invalido: só letras, de 2 a 80");
    }
    
    if (!email.test(email) || email.length > 120) {
        throw new ErroValidacao("Email inválido")
    }

    if (telefone && !TELEFONE.test(telefone)) {
        throw new ErroValidacao("telefone inválido: DDD e número, só digitos");
    }

    if (typeof corpo.senha !== "string" || corpo.senha.length > 72) {
        throw new ErroValidacao("a senha precisa ser um texto de 72 caracteres");
    }
    
    req.body = { nome, email, telefone: telefone || undefined, senha: corpo.senha };
    next();
}

// POST /auth/login: qualquer problema dá a mesma resposta do login errado
export function validarLogin(req, res, next) {
    const corpo = req.body ?? {};
    const email = texto(corpo.email).toLowerCase();
    const senha = typeof corpo.senha === "string" ? corpo.senha: "";

    if (!email || !senha || senha > 72) {
        throw new ErroNaoAutenticado("email ou senha inválidos");
    }
    req.body = { email, senha };
    next();
}

// POST /pedidos
export function validarPedido(req, res, next) {
    const corpo = req.body ?? {};
    const cliente = texto(corpo.cliente);
    const bairro = texto(corpo.bairro);
    const { hora, itens } = corpo;
    if (!NOME.test(cliente)) {
        throw new ErroValidacao("nome do cliente inválido: só letras, de 2 a 80");
    }
    
    if (!bairro || bairro.length > 40) {
        throw new ErroValidacao("informe o bairro");
    }

    if (!Number.isInteger(hora) || hora < 0 || hora > 23) {
        throw new ErroValidacao("hora inválida: um número inteiro de 0 a 23");
    }

    if (!Array.isArray(itens) || itens.length < 1 || itens.length > 20) {
        throw new ErroValidacao("o pedido precisa de 1 a 20 itens");
    }

    for (const item of itens) {
        if (!Number.isInteger(item?.id) || !Number.isInteger(item?.qtd) || item.qtd < 1 || item.qtd > 50) {
            throw new ErroValidacao("cada item precisa de um id e qtd inteiros, qtd de 1 a 50");
        }
    }
    req.body = { cliente, bairro, hora, itens: itens.map(({id, qtd}) => ({ id, qtd })) };
    next();
}