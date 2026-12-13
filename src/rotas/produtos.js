import { Router } from "express";
import { autenticar } from "../middlewares/autenticar.js";
import { autorizar } from "../middlewares/autorizar.js";
import { ErroNaoEncontrado, ErroValidacao } from "../erros.js";
import * as repositorio from "../repositories/produtoPgRepository.js";

const rotas = Router();
const admin = [autenticar, autorizar("admin")];
const opcoesAdmin = { incluirInativos: true };
const CAMPOS = ["nome", "descricao", "preco", "estoque", "ativo", "imagem_url"];

function lerId(valor) {
    const id = Number(valor);
    if (!/^\d+$/.test(valor) || id < 1 || id > 2147483647) {
        throw new ErroValidacao("id de produto inválido");
    }
    return id;
}

function encontrado(produto, id) {
    if (!produto) throw new ErroNaoEncontrado(`prato ${id} não existe`);
    return produto;
}

function validar(corpo, parcial) {
    if (!corpo || typeof corpo !== "object" || Array.isArray(corpo)) {
        throw new ErroValidacao("informe os dados do produto");
    }
    if (Object.keys(corpo).some((campo) => !CAMPOS.includes(campo))) {
        throw new ErroValidacao("campo de produto desconhecido");
    }
    const dados = parcial ? {} : { descricao: null, ativo: true };
    if (!parcial || Object.hasOwn(corpo, "nome")) {
        if (typeof corpo.nome !== "string" || !corpo.nome.trim() || corpo.nome.trim().length > 80) {
            throw new ErroValidacao("informe um nome de até 80 caracteres");
        }
        dados.nome = corpo.nome.trim();
    }
    if (Object.hasOwn(corpo, "descricao")) {
        if (corpo.descricao !== null && (typeof corpo.descricao !== "string" || corpo.descricao.length > 500)) {
            throw new ErroValidacao("descrição deve ter até 500 caracteres");
        }
        dados.descricao = corpo.descricao?.trim() || null;
    }
    if (!parcial || Object.hasOwn(corpo, "preco")) {
        if (!Number.isInteger(corpo.preco) || corpo.preco < 1 || corpo.preco > 1000000) {
            throw new ErroValidacao("preço deve ser inteiro em centavos, de 1 a 1000000");
        }
        dados.preco = corpo.preco;
    }
    if (!parcial || Object.hasOwn(corpo, "estoque")) {
        if (!Number.isInteger(corpo.estoque) || corpo.estoque < 0 || corpo.estoque > 2147483647) {
            throw new ErroValidacao("estoque deve ser um inteiro não negativo");
        }
        dados.estoque = corpo.estoque;
    }
    if (Object.hasOwn(corpo, "ativo")) {
        if (typeof corpo.ativo !== "boolean") throw new ErroValidacao("ativo deve ser true ou false");
        dados.ativo = corpo.ativo;
    }
    if (Object.hasOwn(corpo, "imagem_url")) {
        const valor = corpo.imagem_url;

        if (valor === null || valor === "") {
            dados.imagem_url = null;
        } else {
            if (typeof valor !== "string" || valor.length > 2048) {
                throw new ErroValidacao("link de imagem invalido");
            }

            let url;
            try {
                url = new URL(valor);
            } catch {
                throw new ErroValidacao("link de imagem invalido");
            }

            if (url.protocol !== "https:" || url.username || url.password) {
                throw new ErroValidacao("use um link HTTPS de imagem");
            }

            dados.imagem_url = url.href;
        }
    }

    if (!Object.keys(dados).length) throw new ErroValidacao("informe pelo menos um campo do produto");
    return dados;
}

async function gravar(operacao) {
    try {
        return await operacao();
    } catch (erro) {
        if (erro.code === "23505") throw new ErroValidacao("já existe um produto com esse nome");
        throw erro;
    }
}

rotas.get("/produtos", async (req, res) => res.json(await repositorio.listar()));
rotas.get("/produtos/:id", async (req, res) => {
    const id = lerId(req.params.id);
    res.json(encontrado(await repositorio.buscarPorId(id), id));
});
rotas.get("/admin/produtos", ...admin, async (req, res) => res.json(await repositorio.listar(opcoesAdmin)));
rotas.get("/admin/produtos/:id", ...admin, async (req, res) => {
    const id = lerId(req.params.id);
    res.json(encontrado(await repositorio.buscarPorId(id, opcoesAdmin), id));
});
rotas.post("/admin/produtos", ...admin, async (req, res) => {
    const dados = validar(req.body, false);
    res.status(201).json(await gravar(() => repositorio.salvar(dados)));
});
rotas.put("/admin/produtos/:id", ...admin, async (req, res) => {
    const id = lerId(req.params.id);
    const dados = validar(req.body, false);
    const produto = await gravar(() => repositorio.atualizar(id, dados));
    res.json(encontrado(produto, id));
});

rotas.patch("/admin/produtos/:id", ...admin, async (req, res) => {
    const id = lerId(req.params.id);
    const dados = validar(req.body, true);
    const produto = await gravar(() => repositorio.atualizar(id, dados));
    res.json(encontrado(produto, id));
});
rotas.delete("/admin/produtos/:id", ...admin, async (req, res) => {
    const id = lerId(req.params.id);
    encontrado(await repositorio.atualizar(id, { ativo: false }), id);
    res.status(204).end();
});

export default rotas;
