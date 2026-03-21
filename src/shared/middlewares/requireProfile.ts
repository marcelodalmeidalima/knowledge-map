import type { Request, Response, NextFunction } from 'express';
import { AppError } from '@/shared/errors/AppError';
import type { Profile } from '@/modules/auth/dto';

export function requireProfile(...allowedProfiles: Profile[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('UNAUTHORIZED', 'Not authenticated', 401));
    }
    const userProfile = req.user.profile as Profile;
    if (!allowedProfiles.includes(userProfile)) {
      return next(new AppError('FORBIDDEN', 'Insufficient profile permissions', 403));
    }
    next();
  };
}
