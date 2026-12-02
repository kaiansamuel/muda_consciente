"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const cors_1 = __importDefault(require("cors"));
const multer_1 = __importDefault(require("multer"));
const blob_1 = require("@vercel/blob");
const products_1 = __importDefault(require("./routes/products"));
const admin_1 = __importDefault(require("./routes/admin"));
const auth_1 = require("./middleware/auth");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
const publicDir = path_1.default.join(__dirname, '..', 'public');
const uploadsDir = path_1.default.join(publicDir, 'uploads');
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Multer em memória para compatibilidade com Vercel Serverless + Vercel Blob
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: { fileSize: 4 * 1024 * 1024 }, // 4MB (abaixo do limite de 4.5MB da Vercel)
    fileFilter: (_req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path_1.default.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (extname && mimetype) {
            return cb(null, true);
        }
        cb(new Error('Apenas imagens são permitidas'));
    },
});
// Rota de upload de imagem (protegida)
app.post('/api/upload', auth_1.authMiddleware, upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            res.status(400).json({ error: 'Nenhum arquivo enviado' });
            return;
        }
        const ext = path_1.default.extname(req.file.originalname).toLowerCase() || '.jpg';
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        if (process.env.BLOB_READ_WRITE_TOKEN) {
            const blob = await (0, blob_1.put)(`products/${uniqueName}`, req.file.buffer, {
                access: 'public',
                contentType: req.file.mimetype,
            });
            res.json({
                success: true,
                filename: blob.url,
                url: blob.url,
            });
            return;
        }
        if (process.env.VERCEL) {
            res.status(500).json({
                error: 'BLOB_READ_WRITE_TOKEN não configurado. Conecte o Vercel Blob no painel da Vercel.',
            });
            return;
        }
        // Fallback local para desenvolvimento sem Vercel Blob configurado
        if (!fs_1.default.existsSync(uploadsDir)) {
            fs_1.default.mkdirSync(uploadsDir, { recursive: true });
        }
        fs_1.default.writeFileSync(path_1.default.join(uploadsDir, uniqueName), req.file.buffer);
        res.json({
            success: true,
            filename: `/uploads/${uniqueName}`,
        });
    }
    catch (error) {
        console.error('Erro ao fazer upload de imagem:', error);
        res.status(500).json({ error: 'Erro ao fazer upload da imagem' });
    }
});
// Rotas da API
app.use('/api/products', products_1.default);
app.use('/api/admin', admin_1.default);
// Servir arquivos estáticos localmente (na Vercel, public/ é servido via CDN)
app.use(express_1.default.static(publicDir));
app.use('/uploads', express_1.default.static(uploadsDir));
// Rota principal - servir o index.html
app.get('/', (_req, res) => {
    res.sendFile(path_1.default.join(publicDir, 'index.html'));
});
// Rota do admin
app.get('/admin', (_req, res) => {
    res.sendFile(path_1.default.join(publicDir, 'admin.html'));
});
// Iniciar servidor apenas em execução local (na Vercel é exportado como Serverless Function)
if (!process.env.VERCEL && require.main === module) {
    app.listen(PORT, () => {
        console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
        console.log(`📦 Admin disponível em http://localhost:${PORT}/admin`);
    });
}
exports.default = app;
//# sourceMappingURL=server.js.map