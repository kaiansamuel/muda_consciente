"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const blob_1 = require("@vercel/blob");
const database_1 = __importDefault(require("../database"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// GET /api/products - Lista todos os produtos
router.get('/', async (_req, res) => {
    try {
        const products = await database_1.default.findAll();
        res.json(products);
    }
    catch (error) {
        console.error('Erro ao buscar produtos:', error);
        res.status(500).json({ error: 'Erro ao buscar produtos' });
    }
});
// GET /api/products/:id - Retorna um produto específico
router.get('/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (Number.isNaN(id)) {
            res.status(400).json({ error: 'ID inválido' });
            return;
        }
        const product = await database_1.default.findById(id);
        if (!product) {
            res.status(404).json({ error: 'Produto não encontrado' });
            return;
        }
        res.json(product);
    }
    catch (error) {
        console.error('Erro ao buscar produto:', error);
        res.status(500).json({ error: 'Erro ao buscar produto' });
    }
});
// POST /api/products - Cria um novo produto (protegido)
router.post('/', auth_1.authMiddleware, async (req, res) => {
    try {
        const { name, price, description, image } = req.body;
        const parsedPrice = Number(price);
        if (!name || price === undefined || price === '' || Number.isNaN(parsedPrice)) {
            res.status(400).json({ error: 'Nome e preço são obrigatórios' });
            return;
        }
        const product = await database_1.default.create({
            name: String(name).trim(),
            price: parsedPrice,
            description: description ? String(description) : '',
            image: image ? String(image) : '',
        });
        res.status(201).json(product);
    }
    catch (error) {
        console.error('Erro ao criar produto:', error);
        res.status(500).json({ error: 'Erro ao criar produto' });
    }
});
// PUT /api/products/:id - Atualiza um produto (protegido)
router.put('/:id', auth_1.authMiddleware, async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (Number.isNaN(id)) {
            res.status(400).json({ error: 'ID inválido' });
            return;
        }
        const product = await database_1.default.findById(id);
        if (!product) {
            res.status(404).json({ error: 'Produto não encontrado' });
            return;
        }
        const { name, price, description, image } = req.body;
        const parsedPrice = price !== undefined && price !== '' ? Number(price) : product.price;
        if (Number.isNaN(parsedPrice)) {
            res.status(400).json({ error: 'Preço inválido' });
            return;
        }
        const updated = await database_1.default.update(id, {
            name: name ? String(name).trim() : product.name,
            price: parsedPrice,
            description: description !== undefined ? String(description) : product.description,
            image: image !== undefined ? String(image) : product.image,
        });
        res.json(updated);
    }
    catch (error) {
        console.error('Erro ao atualizar produto:', error);
        res.status(500).json({ error: 'Erro ao atualizar produto' });
    }
});
// DELETE /api/products/:id - Remove um produto (protegido)
router.delete('/:id', auth_1.authMiddleware, async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (Number.isNaN(id)) {
            res.status(400).json({ error: 'ID inválido' });
            return;
        }
        const existing = await database_1.default.findById(id);
        if (!existing) {
            res.status(404).json({ error: 'Produto não encontrado' });
            return;
        }
        const deleted = await database_1.default.delete(id);
        if (!deleted) {
            res.status(404).json({ error: 'Produto não encontrado' });
            return;
        }
        // Limpa imagem no Vercel Blob se aplicável (melhor esforço)
        if (process.env.BLOB_READ_WRITE_TOKEN &&
            existing.image &&
            existing.image.includes('blob.vercel-storage.com')) {
            try {
                await (0, blob_1.del)(existing.image);
            }
            catch (blobError) {
                console.warn('Não foi possível remover imagem antiga do Blob:', blobError);
            }
        }
        res.json({ message: 'Produto removido com sucesso' });
    }
    catch (error) {
        console.error('Erro ao remover produto:', error);
        res.status(500).json({ error: 'Erro ao remover produto' });
    }
});
exports.default = router;
//# sourceMappingURL=products.js.map