import { Router, Response } from 'express';
import { getAdminPassword } from '../middleware/auth';

const router = Router();

// POST /api/admin/login - Autentica o admin
router.post('/login', (req, res: Response) => {
  const { password } = req.body;

  if (!password) {
    res.status(400).json({ error: 'Senha é obrigatória' });
    return;
  }

  const adminPassword = getAdminPassword();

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

export default router;
