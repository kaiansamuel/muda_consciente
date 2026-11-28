"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'muda123';
function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Token de autenticação não fornecido' });
        return;
    }
    const token = authHeader.substring(7);
    if (token !== ADMIN_PASSWORD) {
        res.status(401).json({ error: 'Token inválido' });
        return;
    }
    req.adminAuthenticated = true;
    next();
}
//# sourceMappingURL=auth.js.map