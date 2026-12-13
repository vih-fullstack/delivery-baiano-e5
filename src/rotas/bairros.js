import { Router } from "express";
import pool from "../db.js";

const rotas = Router();

rotas.get("/bairros", async (req, res) => {
    const { rows } = await pool.query(
        "SELECT id, nome, taxa_entrega FROM bairros ORDER BY id"
    );

    res.json(rows);
});

export default rotas;
