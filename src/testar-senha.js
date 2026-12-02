import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Hash sem salt
const sha = (texto) => createHash("sha256").update(texto).digest("hex");

console.log("sha256 de 123456:", sha("123456"));
console.log("de novo: ", sha("123456"));

// bcrypt
const hash1 = await bcrypt.hash("acaraje123", 10);
const hash2 = await bcrypt.hash("acaraje123", 10);

console.log("\nbcrypt 1:", hash1);
console.log("bcrypt 2:", hash2);

console.log("senha certa confere?", await bcrypt.compare("acaraje123", hash1));
console.log("senha errada confere?", await bcrypt.compare("acaraje124", hash1));

// JWT
const token = jwt.sign(
    { id: 1, perfil: "cliente" },
    "segredo-da-aula",
    { expiresIn: "2h" }
);

console.log("\ntoken:", token);

const meio = token.split(".")[1];

console.log("o meio, sem o segredo:", Buffer.from(meio, "base64url").toString());
console.log("verify com o segredo:", jwt.verify(token, "segredo-da-aula"));