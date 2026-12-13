import { horaSimulada } from "../rotas/demonstracao.js";

import { ErroValidacao, ErroNaoAutenticado } from "../erros.js";

const NOME = /^[\p{L} '.-]{2,80}$/u;
const EMAIL = /^[\w.+-]{1,64}@[\w-]+(\.[\w-]+)+$/;
const TELEFONE = /^\d{10,11}$/;
const PAGAMENTOS = ["pix", "dinheiro"];

function texto(valor) {
    return typeof valor === "string" ? valor.trim() : "";
}

// POST /auth/cadastro
export function validarCadastro(req, res, next) {
    const corpo = req.body ?? {};
    const nome = texto(corpo.nome);
    const email = texto(corpo.email).toLowerCase();
    const telefone = texto(corpo.telefone).replace(/[\s().-]/g, "");

    if (!NOME.test(nome)) {
        throw new ErroValidacao("nome inválido: só letras, de 2 a 80");
    }

    if (!EMAIL.test(email) || email.length > 120) {
        throw new ErroValidacao("e-mail inválido");
    }

    if (telefone && !TELEFONE.test(telefone)) {
        throw new ErroValidacao("telefone inválido: DDD e número, só dígitos");
    }

    if (typeof corpo.senha !== "string" || corpo.senha.length > 72) {
        throw new ErroValidacao("a senha precisa ser um texto de até 72 caracteres");
    }

    if (corpo.aceitouPrivacidade !== true) {
        throw new ErroValidacao("para criar a conta, aceite o aviso de privacidade");
    }

    req.body = {
        nome,
        email,
        telefone: telefone || undefined,
        senha: corpo.senha,
        aceitouPrivacidade: true,
    };

    next();
}

// POST /auth/login
export function validarLogin(req, res, next) {
    const corpo = req.body ?? {};
    const email = texto(corpo.email).toLowerCase();
    const senha = typeof corpo.senha === "string" ? corpo.senha : "";

    if (!email || !senha || senha.length > 72) {
        throw new ErroNaoAutenticado("e-mail ou senha inválidos");
    }

    req.body = { email, senha };

    next();
}

// POST /pedidos
export function validarPedido(req, res, next) {
    const corpo = req.body ?? {};
    const cliente = texto(corpo.cliente);
    const bairro = texto(corpo.bairro);
    const { itens } = corpo;
    const hora = horaSimulada() ?? corpo.hora;
    const pagamento = texto(corpo.pagamento).toLowerCase();

    const cupom = typeof corpo.cupom === "string"
        ? corpo.cupom.trim()
        : "";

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

    if (!PAGAMENTOS.includes(pagamento)) {
        throw new ErroValidacao("Escolha Pix ou Dinheiro");
    }

    for (const item of itens) {
        if (
            !Number.isInteger(item?.id) ||
            !Number.isInteger(item?.qtd) ||
            item.qtd < 1 ||
            item.qtd > 50
        ) {
            throw new ErroValidacao("cada item precisa de id e qtd inteiros, qtd de 1 a 50");
        }
    }

    const { totalEsperado } = corpo;
    if (totalEsperado !== undefined && (!Number.isSafeInteger(totalEsperado) || totalEsperado < 0)) {
        throw new ErroValidacao("total esperado deve ser um inteiro não negativo");
    }

    req.body = {
        cliente,
        bairro,
        hora,
        itens: itens.map(({ id, qtd }) => ({ id, qtd })),
        cupom,
        pagamento,
        totalEsperado
    };

    next();
}
