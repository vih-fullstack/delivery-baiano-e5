import { registrar } from "../repositories/auditoriaArquivoRepository.js";

const AUDITADAS = ["/auth", "/pedidos", "/relatorios", "/admin/produtos", "/admin/demonstracao"];

export function auditar(req, res, next) {
    const caminho = req.originalUrl.split("?")[0];

    if (!AUDITADAS.some((inicio) => caminho.startsWith(inicio))) {
        return next();
    }

    res.on("finish", () => {
        const linha = {
            em: new Date().toISOString(),
            usuarioId: req.usuario?.id ?? null,
            perfil: req.usuario?.perfil ?? null,
            metodo: req.method,
            caminho,
            status: res.statusCode,
            ip: req.ip,
        };

        registrar(linha).catch((erro) => {
            console.error("auditoria falhou:", erro.message);
        });
    });

    next();
}