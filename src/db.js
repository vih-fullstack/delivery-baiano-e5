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

// Pool gerencia as conexões com o banco
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 10000,
});

// Avisa no terminal se a conexão cair
pool.on("error", (erro) => {
  console.error("banco:", erro.message);
});

export default pool;