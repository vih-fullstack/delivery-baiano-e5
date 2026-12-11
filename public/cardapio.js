"use strict";

const vitrine = document.getElementById("vitrine-cardapio");
const estado = document.getElementById("estado-cardapio");
const pratosOriginais = new Map(
  [...vitrine.querySelectorAll("li")].map((item) => [item.querySelector("h3").textContent, item])
);
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

async function exibirCardapio() {
  try {
    const resposta = await fetch("/produtos", { cache: "no-store" });
    if (!resposta.ok) throw new Error("Não foi possível carregar o cardápio.");
    const produtos = await resposta.json();
    const itens = produtos.map((produto) => {
      const original = pratosOriginais.get(produto.nome);
      const item = original?.cloneNode(true) ?? document.createElement("li");
      const info = item.querySelector(".prato-info") ?? document.createElement("div");
      info.className = "prato-info";
      const titulo = document.createElement("h3");
      titulo.textContent = produto.nome;
      const descricao = document.createElement("p");
      descricao.textContent = produto.descricao ?? "";
      const preco = document.createElement("p");
      preco.className = "preco";
      preco.textContent = moeda.format(produto.preco / 100);
      const disponibilidade = document.createElement("p");
      disponibilidade.textContent = produto.estoque > 0 ? "Disponível" : "Esgotado hoje";
      info.replaceChildren(titulo, descricao, preco, disponibilidade);
      if (!info.parentElement) item.append(info);
      return item;
    });
    vitrine.replaceChildren(...itens);
    estado.textContent = itens.length ? "" : "Sem produtos no cardápio hoje.";
    vitrine.hidden = false;
    vitrine.style.removeProperty("display");
  } catch {
    estado.textContent = "Não foi possível carregar o cardápio. Atualize a página e tente novamente.";
  }
}

exibirCardapio();
