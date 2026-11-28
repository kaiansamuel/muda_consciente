"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'muda123';
// POST /api/admin/login - Autentica o admin
router.post('/login', (req, res) => {
    const { password } = req.body;
    if (!password) {
        res.status(400).json({ error: 'Senha é obrigatória' });
        return;
    }
    if (password === ADMIN_PASSWORD) {
        res.json({
            success: true,
            token: ADMIN_PASSWORD,
            message: 'Login realizado com sucesso'
        });
        return;
    }
    res.status(401).json({ error: 'Senha inválida' });
});
exports.default = router;
//# sourceMappingURL=admin.js.map