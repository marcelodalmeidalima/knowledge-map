import type { Request, Response, NextFunction } from 'express';
import { verifyToken } from '@/shared/utils/jwt';

export function redirectIfAuthenticated(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return next();
  }
  try {
    verifyToken(authHeader.slice(7));
    res.redirect(302, process.env.FRONTEND_URL ?? 'http://localhost:3000');
  } catch {
    next();
  }
}
