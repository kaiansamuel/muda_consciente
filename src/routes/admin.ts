import { Router, Response } from 'express';

const router = Router();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'muda123';

// POST /api/admin/login - Autentica o admin
router.post('/login', (req, res: Response) => {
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

export default router;