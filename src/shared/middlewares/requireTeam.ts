import type { Request, Response, NextFunction } from 'express';
import { AppError } from '@/shared/errors/AppError';

export function requireTeam(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    return next(new AppError('UNAUTHORIZED', 'Not authenticated', 401));
  }
  if (!req.user.team || req.user.team.length === 0) {
    return next(new AppError('TEAM_NOT_ASSIGNED', 'User has no team assigned', 403));
  }
  next();
}
