import { Router, Response } from 'express';
import { del } from '@vercel/blob';
import ProductDB from '../database';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// GET /api/products - Lista todos os produtos
router.get('/', async (_req, res: Response) => {
  try {
    const products = await ProductDB.findAll();
    res.json(products);
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    res.status(500).json({ error: 'Erro ao buscar produtos' });
  }
});

// GET /api/products/:id - Retorna um produto específico
router.get('/:id', async (req, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    const product = await ProductDB.findById(id);
    if (!product) {
      res.status(404).json({ error: 'Produto não encontrado' });
      return;
    }
    res.json(product);
  } catch (error) {
    console.error('Erro ao buscar produto:', error);
    res.status(500).json({ error: 'Erro ao buscar produto' });
  }
});

// POST /api/products - Cria um novo produto (protegido)
router.post('/', authMiddleware, async (req, res: Response) => {
  try {
    const { name, price, description, image } = req.body;
    const parsedPrice = Number(price);

    if (!name || price === undefined || price === '' || Number.isNaN(parsedPrice)) {
      res.status(400).json({ error: 'Nome e preço são obrigatórios' });
      return;
    }

    const product = await ProductDB.create({
      name: String(name).trim(),
      price: parsedPrice,
      description: description ? String(description) : '',
      image: image ? String(image) : '',
    });

    res.status(201).json(product);
  } catch (error) {
    console.error('Erro ao criar produto:', error);
    res.status(500).json({ error: 'Erro ao criar produto' });
  }
});

// PUT /api/products/:id - Atualiza um produto (protegido)
router.put('/:id', authMiddleware, async (req, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    const product = await ProductDB.findById(id);
    if (!product) {
      res.status(404).json({ error: 'Produto não encontrado' });
      return;
    }

    const { name, price, description, image } = req.body;
    const parsedPrice =
      price !== undefined && price !== '' ? Number(price) : product.price;

    if (Number.isNaN(parsedPrice)) {
      res.status(400).json({ error: 'Preço inválido' });
      return;
    }

    const updated = await ProductDB.update(id, {
      name: name ? String(name).trim() : product.name,
      price: parsedPrice,
      description:
        description !== undefined ? String(description) : product.description,
      image: image !== undefined ? String(image) : product.image,
    });

    res.json(updated);
  } catch (error) {
    console.error('Erro ao atualizar produto:', error);
    res.status(500).json({ error: 'Erro ao atualizar produto' });
  }
});

// DELETE /api/products/:id - Remove um produto (protegido)
router.delete('/:id', authMiddleware, async (req, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      res.status(400).json({ error: 'ID inválido' });
      return;
    }

    const existing = await ProductDB.findById(id);
    if (!existing) {
      res.status(404).json({ error: 'Produto não encontrado' });
      return;
    }

    const deleted = await ProductDB.delete(id);
    if (!deleted) {
      res.status(404).json({ error: 'Produto não encontrado' });
      return;
    }

    // Limpa imagem no Vercel Blob se aplicável (melhor esforço)
    if (
      process.env.BLOB_READ_WRITE_TOKEN &&
      existing.image &&
      existing.image.includes('blob.vercel-storage.com')
    ) {
      try {
        await del(existing.image);
      } catch (blobError) {
        console.warn('Não foi possível remover imagem antiga do Blob:', blobError);
      }
    }

    res.json({ message: 'Produto removido com sucesso' });
  } catch (error) {
    console.error('Erro ao remover produto:', error);
    res.status(500).json({ error: 'Erro ao remover produto' });
  }
});

export default router;
