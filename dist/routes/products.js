"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = __importDefault(require("../database"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// GET /api/products - Lista todos os produtos
router.get('/', (req, res) => {
    try {
        const products = database_1.default.findAll();
        res.json(products);
    }
    catch (error) {
        res.status(500).json({ error: 'Erro ao buscar produtos' });
    }
});
// GET /api/products/:id - Retorna um produto específico
router.get('/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const product = database_1.default.findById(id);
        if (!product) {
            res.status(404).json({ error: 'Produto não encontrado' });
            return;
        }
        res.json(product);
    }
    catch (error) {
        res.status(500).json({ error: 'Erro ao buscar produto' });
    }
});
// POST /api/products - Cria um novo produto (protegido)
router.post('/', auth_1.authMiddleware, (req, res) => {
    try {
        const { name, price, description, image } = req.body;
        if (!name || !price) {
            res.status(400).json({ error: 'Nome e preço são obrigatórios' });
            return;
        }
        const product = database_1.default.create({
            name,
            price: parseFloat(price),
            description: description || '',
            image: image || '',
        });
        res.status(201).json(product);
    }
    catch (error) {
        res.status(500).json({ error: 'Erro ao criar produto' });
    }
});
// PUT /api/products/:id - Atualiza um produto (protegido)
router.put('/:id', auth_1.authMiddleware, (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const product = database_1.default.findById(id);
        if (!product) {
            res.status(404).json({ error: 'Produto não encontrado' });
            return;
        }
        const { name, price, description, image } = req.body;
        const updated = database_1.default.update(id, {
            name: name || product.name,
            price: price ? parseFloat(price) : product.price,
            description: description !== undefined ? description : product.description,
            image: image !== undefined ? image : product.image,
        });
        res.json(updated);
    }
    catch (error) {
        res.status(500).json({ error: 'Erro ao atualizar produto' });
    }
});
// DELETE /api/products/:id - Remove um produto (protegido)
router.delete('/:id', auth_1.authMiddleware, (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const deleted = database_1.default.delete(id);
        if (!deleted) {
            res.status(404).json({ error: 'Produto não encontrado' });
            return;
        }
        res.json({ message: 'Produto removido com sucesso' });
    }
    catch (error) {
        res.status(500).json({ error: 'Erro ao remover produto' });
    }
});
exports.default = router;
//# sourceMappingURL=products.js.map