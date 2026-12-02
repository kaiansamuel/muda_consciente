import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import cors from 'cors';
import multer from 'multer';
import { put } from '@vercel/blob';
import productsRouter from './routes/products';
import adminRouter from './routes/admin';
import { authMiddleware } from './middleware/auth';

const app = express();
const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, '..', 'public');
const uploadsDir = path.join(publicDir, 'uploads');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Multer em memória para compatibilidade com Vercel Serverless + Vercel Blob
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // 4MB (abaixo do limite de 4.5MB da Vercel)
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Apenas imagens são permitidas'));
  },
});

// Rota de upload de imagem (protegida)
app.post(
  '/api/upload',
  authMiddleware,
  upload.single('image'),
  async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'Nenhum arquivo enviado' });
        return;
      }

      const ext = path.extname(req.file.originalname).toLowerCase() || '.jpg';
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;

      if (process.env.BLOB_READ_WRITE_TOKEN) {
        const blob = await put(`products/${uniqueName}`, req.file.buffer, {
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
          error:
            'BLOB_READ_WRITE_TOKEN não configurado. Conecte o Vercel Blob no painel da Vercel.',
        });
        return;
      }

      // Fallback local para desenvolvimento sem Vercel Blob configurado
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      fs.writeFileSync(path.join(uploadsDir, uniqueName), req.file.buffer);

      res.json({
        success: true,
        filename: `/uploads/${uniqueName}`,
      });
    } catch (error) {
      console.error('Erro ao fazer upload de imagem:', error);
      res.status(500).json({ error: 'Erro ao fazer upload da imagem' });
    }
  }
);

// Rotas da API
app.use('/api/products', productsRouter);
app.use('/api/admin', adminRouter);

// Servir arquivos estáticos localmente (na Vercel, public/ é servido via CDN)
app.use(express.static(publicDir));
app.use('/uploads', express.static(uploadsDir));

// Rota principal - servir o index.html
app.get('/', (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

// Rota do admin
app.get('/admin', (_req, res) => {
  res.sendFile(path.join(publicDir, 'admin.html'));
});

// Iniciar servidor apenas em execução local (na Vercel é exportado como Serverless Function)
if (!process.env.VERCEL && require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`📦 Admin disponível em http://localhost:${PORT}/admin`);
  });
}

export default app;
