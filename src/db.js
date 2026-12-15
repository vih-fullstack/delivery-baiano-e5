import pg from "pg";

// Carrega as variáveis do arquivo .env
try {
    process.loadEnvFile();
} catch (erro) {
    if (erro.code !== "ENOENT") throw erro;
}

if (!process.env.DATABASE_URL) {
    throw new Error("falta o DATABASE_URL no .env");
}

const sslLocalDesativado = process.env.DATABASE_SSL === "disable";
if (sslLocalDesativado) {
    const { hostname } = new URL(process.env.DATABASE_URL);
    if (!["localhost", "127.0.0.1", "[::1]"].includes(hostname)) {
        throw new Error("DATABASE_SSL=disable só pode ser usado com PostgreSQL local");
    }
}

// Supabase mantém TLS por padrão.
const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: sslLocalDesativado ? false : { rejectUnauthorized: false },
    connectionTimeoutMillis: 10000,
});

// Avisa no terminal se a conexão cair
pool.on("error", (erro) => {
    console.error("banco:", erro.message);
});

export default pool;