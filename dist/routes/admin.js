"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// POST /api/admin/login - Autentica o admin
router.post('/login', (req, res) => {
    const { password } = req.body;
    if (!password) {
        res.status(400).json({ error: 'Senha é obrigatória' });
        return;
    }
    const adminPassword = (0, auth_1.getAdminPassword)();
    if (password === adminPassword) {
        res.json({
            success: true,
            token: adminPassword,
            message: 'Login realizado com sucesso',
        });
        return;
    }
    res.status(401).json({ error: 'Senha inválida' });
});
exports.default = router;
//# sourceMappingURL=admin.js.map