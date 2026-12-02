import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || 'muda123';
}

export function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Token de autenticação não fornecido' });
    return;
  }

  const token = authHeader.substring(7);

  if (token !== getAdminPassword()) {
    res.status(401).json({ error: 'Token inválido' });
    return;
  }

  req.adminAuthenticated = true;
  next();
}
