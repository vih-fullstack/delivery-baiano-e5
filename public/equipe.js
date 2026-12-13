"use strict";

const id = (nome) => document.getElementById(nome);
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const estados = ["recebido", "em preparo", "saiu para entrega", "entregue", "cancelado"];
const login = id("login-equipe");
const formulario = id("produto-form");
let token = "";
let perfil = "";
let editando = null;
let ocupado = false;

function avisar(texto = "", erro = false) {
  id("mensagem").textContent = texto;
  id("mensagem").classList.toggle("erro", erro);
}

async function api(caminho, metodo = "GET", corpo, acesso = token) {
  const headers = { Accept: "application/json" };
  if (acesso) headers.Authorization = "Bearer " + acesso;
  if (corpo !== undefined) headers["Content-Type"] = "application/json";
  const resposta = await fetch(caminho, {
    method: metodo,
    headers,
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
    cache: "no-store"
  });
  if (resposta.status === 204) return null;
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok || dados === null) {
    const erro = new Error(dados?.erro || "Resposta inesperada (HTTP " + resposta.status + ").");
    erro.status = resposta.status;
    throw erro;
  }
  return dados;
}

function criar(tag, texto, classe) {
  const node = document.createElement(tag);
  if (texto !== undefined) node.textContent = texto;
  if (classe) node.className = classe;
  return node;
}

function botao(rotulo, agir) {
  const node = criar("button", rotulo);
  node.type = "button";
  node.addEventListener("click", agir);
  return node;
}

function limparEdicao() {
  editando = null;
  formulario.reset();
  atualizarPreview();
  id("titulo-formulario").textContent = "Novo produto";
  id("cancelar-edicao").hidden = true;
}

function sair() {
  token = "";
  perfil = "";
  id("fila").replaceChildren();
  id("produtos").replaceChildren();
  id("perfil").textContent = "";
  id("painel").hidden = true;
  id("administracao").hidden = true;
  id("relogio-demo").hidden = true;
  login.hidden = false;
  login.reset();
  limparEdicao();
  id("email-equipe").focus();
}

async function executar(acao, controles = []) {
  if (ocupado) return;
  ocupado = true;
  for (const controle of controles) controle.disabled = true;
  avisar("Aguarde...");
  try {
    avisar(await acao());
  } catch (erro) {
    if (token && erro.status === 401) {
      sair();
      avisar("Sua sessão terminou. Entre novamente.", true);
    } else {
      avisar(erro.message, true);
    }
  } finally {
    ocupado = false;
    for (const controle of controles) controle.disabled = false;
  }
}

async function carregarFila() {
  const dados = await api("/pedidos");
  const lista = id("fila");
  lista.replaceChildren();
  if (!dados.length) lista.append(criar("p", "Nenhum pedido na fila."));

  for (const pedido of dados) {
    const artigo = criar("article", undefined, "cartao");
    artigo.append(criar("h3", "Pedido #" + pedido.id + " • " + pedido.bairro));
    artigo.append(criar("p", "Status: " + pedido.status + " • Total: " + moeda.format(pedido.total / 100)));
    if (pedido.pagamento) artigo.append(criar("p", "Pagamento: " + pedido.pagamento));
    const itens = criar("ul");
    for (const item of pedido.itens ?? []) {
      itens.append(criar("li", item.qtd + " × " + (item.nome ?? ("Produto #" + item.id))));
    }
    artigo.append(itens);

    const controles = criar("div", undefined, "acoes");
    const seletor = criar("select");
    seletor.id = "status-" + pedido.id;
    const rotulo = criar("label", "Novo status");
    rotulo.htmlFor = seletor.id;
    for (const estado of estados) {
      const opcao = criar("option", estado);
      opcao.value = estado;
      seletor.append(opcao);
    }
    seletor.value = pedido.status;
    const salvar = botao("Atualizar status", () => {
      const status = seletor.value;
      if (status === pedido.status) return avisar("Escolha um status diferente.");
      executar(async () => {
        await api("/pedidos/" + pedido.id + "/status", "PATCH", { status });
        await carregarFila();
        return "Status do pedido #" + pedido.id + " atualizado.";
      }, [salvar, seletor]);
    });
    controles.append(rotulo, seletor, salvar);
    artigo.append(controles);
    lista.append(artigo);
  }
}

function editar(produto) {
  if (ocupado || perfil !== "admin") return;
  editando = produto.id;
  id("titulo-formulario").textContent = "Editar produto #" + produto.id;
  id("produto-nome").value = produto.nome;
  id("produto-imagem").value = produto.imagem_url ?? "";
  atualizarPreview();
  id("produto-descricao").value = produto.descricao ?? "";
  id("produto-preco").value = produto.preco;
  id("produto-estoque").value = produto.estoque;
  id("produto-ativo").checked = produto.ativo;
  id("cancelar-edicao").hidden = false;
  id("produto-nome").focus();
}

async function carregarProdutos() {
  const dados = await api("/admin/produtos");
  const lista = id("produtos");
  lista.replaceChildren();
  if (!dados.length) lista.append(criar("p", "Nenhum produto cadastrado."));

  for (const produto of dados) {
    const artigo = criar("article", undefined, "cartao");
    artigo.append(criar("h3", produto.nome));
    if (produto.descricao) artigo.append(criar("p", produto.descricao));
    const situacao = !produto.ativo ? "Inativo" : produto.estoque === 0 ? "Esgotado" : "Ativo";
    artigo.append(criar("p", moeda.format(produto.preco / 100) + " • Estoque: " + produto.estoque + " • " + situacao));
    const controles = criar("div", undefined, "acoes");
    controles.append(botao("Editar", () => editar(produto)));
    if (produto.ativo) {
      const desativar = botao("Desativar", () => executar(async () => {
        await api("/admin/produtos/" + produto.id, "DELETE");
        if (editando === produto.id) limparEdicao();
        await carregarProdutos();
        return "Produto retirado do cardápio. O histórico foi mantido.";
      }, [desativar]));
      controles.append(desativar);
    }
    artigo.append(controles);
    lista.append(artigo);
  }
}

login.addEventListener("submit", (evento) => {
  evento.preventDefault();
  executar(async () => {
    const senha = id("senha-equipe").value;
    id("senha-equipe").value = "";
    const { token: candidato } = await api("/auth/login", "POST", { email: id("email-equipe").value.trim(), senha }, "");
    const usuario = await api("/auth/eu", "GET", undefined, candidato);
    if (!["cozinha", "admin"].includes(usuario.perfil)) {
      throw new Error("Esta área é reservada para cozinha e administração.");
    }
    token = candidato;
    perfil = usuario.perfil;
    login.hidden = true;
    id("painel").hidden = false;
    id("administracao").hidden = perfil !== "admin";
    id("perfil").textContent = perfil === "admin" ? "Administração" : "Cozinha";
    id("sair-equipe").focus();
    await Promise.all([carregarFila(), perfil === "admin" ? carregarProdutos() : null]);
    if (perfil === "admin") await carregarDemo();
    return "Sessão iniciada.";
  }, [login.querySelector('button[type="submit"]')]);
});

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  if (perfil !== "admin") return;
  const alteracao = editando;
  executar(async () => {
    const corpo = {
      nome: id("produto-nome").value.trim(),
      imagem_url: id("produto-imagem").value.trim() || null,
      descricao: id("produto-descricao").value.trim(),
      preco: Number(id("produto-preco").value),
      estoque: Number(id("produto-estoque").value),
      ativo: id("produto-ativo").checked
    };
    await api("/admin/produtos" + (alteracao === null ? "" : "/" + alteracao), alteracao === null ? "POST" : "PATCH", corpo);
    limparEdicao();
    await carregarProdutos();
    return "Produto salvo.";
  }, [formulario.querySelector('button[type="submit"]')]);
});

id("cancelar-edicao").addEventListener("click", () => { if (!ocupado) limparEdicao(); });
id("sair-equipe").addEventListener("click", () => {
  if (ocupado) return;
  sair();
  avisar("Você saiu da área da equipe.");
});
id("recarregar-fila").addEventListener("click", () =>
  executar(async () => { await carregarFila(); return "Fila atualizada."; }, [id("recarregar-fila")]));
id("recarregar-produtos").addEventListener("click", () =>
  executar(async () => { await carregarProdutos(); return "Lista de produtos atualizada."; }, [id("recarregar-produtos")]));
login.querySelector('button[type="submit"]').disabled = false;

id("exportar-csv").addEventListener("click", () => {
  if (perfil !== "admin") return;

  executar(async () => {
    const resposta = await fetch("/relatorios/pedidos.csv", {
      headers: {
        Authorization: "Bearer " + token,
        Accept: "text/csv"
      },
      cache: "no-store"
    });

    if (!resposta.ok) {
      const erro = new Error("Não foi possível baixar o relatório.");
      erro.status = resposta.status;
      throw erro;
    }

    const arquivo = await resposta.blob();
    const url = URL.createObjectURL(arquivo);
    const link = document.createElement("a");

    link.href = url;
    link.download = "relatorio-pedidos.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    return "Relatório exportado com sucesso.";
  }, [id("exportar-csv")]);
});


function atualizarPreview() {
  const imagem = id("preview-imagem");
  const valor = id("produto-imagem").value.trim();

  imagem.hidden = true;
  imagem.removeAttribute("src");

  try {
    const url = new URL(valor);
    if (url.protocol === "https:" && !url.username && !url.password) {
      imagem.src = url.href;
      imagem.hidden = false;
    }
  } catch {}
}

id("produto-imagem").addEventListener("input", atualizarPreview);

id("preview-imagem").addEventListener("error", () => {
  id("preview-imagem").hidden = true;
});

async function carregarDemo() {
  const dados = await api("/demonstracao");
  id("relogio-demo").hidden = !dados.habilitado || perfil !== "admin";
  id("estado-demo").textContent = dados.hora === null ? "Horário real" : "Simulação: " + String(dados.hora).padStart(2,"0") + ":00";
}
for (const [controle, obter] of [["aplicar-demo", () => Number(id("hora-demo").value.split(":")[0])], ["real-demo", () => null]]) {
  id(controle).addEventListener("click", () => executar(async () => {
    if (perfil !== "admin") return;
    if (controle === "aplicar-demo" && !id("hora-demo").value) throw new Error("Escolha uma hora.");
    await api("/admin/demonstracao", "POST", { hora: obter() });
    await carregarDemo();
    return "Horário atualizado.";
  }, [id(controle)]));
}
