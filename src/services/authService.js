
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import * as repositorio from "../repositories/usuarioArquivoRepository.js";
import * as pedidoRepositorio from "../repositories/pedidoArquivoRepository.js";
import { SEGREDO_JWT, VALIDADE_TOKEN } from "../config/auth.js";
import { ErroValidacao, ErroNaoAutenticado } from "../erros.js";

const CUSTO = 10;
const PERFIS = ["cliente", "cozinha", "admin"];

// A senhaHash nunca sai da API
function semSenha({ senhaHash, ...usuario }) {
    return usuario;
}

// Cria a conta e a senha vira hash. Pelo site, o perfil é sempre cliente:
// só o src/criar-usuario.js, no terminal, cria cozinha e admin
export async function cadastrar({ nome, email, telefone, senha }, perfil = "cliente") {
    if (!PERFIS.includes(perfil)) {
        throw new ErroValidacao("perfil inválido");
    }

    if (!nome || !email) {
        throw new ErroValidacao("informe nome e e-mail");
    }

    if (typeof senha !== "string" || senha.length < 8) {
        throw new ErroValidacao("a senha precisa de pelo menos 8 caracteres");
    }

    if (await repositorio.buscarPorEmail(email)) {
        throw new ErroValidacao("e-mail já cadastrado");
    }

    const senhaHash = await bcrypt.hash(senha, CUSTO);

    const usuario = await repositorio.salvar({
        nome,
        email,
        telefone,
        senhaHash,
        perfil
    });

    return semSenha(usuario);
}

// Confere e-mail e senha e devolve o token
export async function entrar({ email, senha }) {
    const usuario = await repositorio.buscarPorEmail(email);

    const confere = usuario &&
        (await bcrypt.compare(String(senha), usuario.senhaHash));

    if (!confere) {
        throw new ErroNaoAutenticado("e-mail ou senha inválidos");
    }

    const dados = {
        id: usuario.id,
        perfil: usuario.perfil
    };

    const token = jwt.sign(dados, SEGREDO_JWT, {
        expiresIn: VALIDADE_TOKEN
    });

    return { token };
}

// Busca os dados do usuário logado
export async function buscarUsuario(id) {
    const usuario = await repositorio.buscarPorId(id);

    if (!usuario || usuario.removidoEm) {
        throw new ErroNaoAutenticado("usuário não existe mais");
    }

    return semSenha(usuario);
}

// LGPD: o cliente exclui a própria conta
export async function excluirConta(id) {
    await buscarUsuario(id);
    await repositorio.anonimizar(id);

    const pedidosAnonimizados =
        await pedidoRepositorio.anonimizarCliente(id);

    return {
        mensagem: "conta excluída: seus dados pessoais foram apagados",
        pedidosAnonimizados
    };
}
