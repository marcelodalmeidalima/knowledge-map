import type { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '@/shared/utils/response';
import { GoogleCallbackQuerySchema } from './dto';
import { getGoogleAuthUrl, handleGoogleCallback, refreshAccessToken, verifyGoogleIdToken } from './service';
import { AppError } from '@/shared/errors/AppError';

export async function googleRedirect(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { url } = getGoogleAuthUrl();
    res.redirect(url);
  } catch (err) {
    next(err);
  }
}

export async function googleCallback(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = GoogleCallbackQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new AppError('VALIDATION_ERROR', 'Invalid callback parameters', 400);
    }

    const tokens = await handleGoogleCallback(parsed.data.code, parsed.data.state);
    sendSuccess(res, tokens, 'Authentication successful');
  } catch (err) {
    next(err);
  }
}

export async function googleToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { idToken } = req.body as { idToken?: string };
    if (!idToken) {
      throw new AppError('VALIDATION_ERROR', 'idToken is required', 400);
    }
    const result = await verifyGoogleIdToken(idToken);
    sendSuccess(res, result, 'Token verified');
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken } = req.body as { refreshToken?: string };
    if (!refreshToken) {
      throw new AppError('VALIDATION_ERROR', 'refreshToken is required', 400);
    }
    const tokens = await refreshAccessToken(refreshToken);
    sendSuccess(res, tokens, 'Token refreshed');
  } catch (err) {
    next(err);
  }
}
