// src/criar-usuario.js - a conta da cozinha ou da admin, criada pelo terminal
// Pelo site, toda conta nasce cliente. Rodar na pasta do repositório:
// node src/criar-usuario.js admin "Dona Ju" ju@delivery.com senha-da-ju-123
import { cadastrar } from "./services/authService.js";

const [perfil, nome, email, senha] = process.argv.slice(2);

if (perfil !== "cozinha" && perfil !== "admin") {
    console.log('Use: node src/criar-usuario.js <cozinha|admin> "Nome" e-mail senha');
    process.exit(1);
}

try {
    const usuario = await cadastrar({ nome, email, senha }, perfil);
    console.log(`conta criada: ${usuario.id} ${usuario.email} (${usuario.perfil})`);
} catch (erro) {
    console.log("não deu:", erro.message);
    process.exit(1);
}