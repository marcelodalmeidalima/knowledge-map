import type { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '@/shared/utils/response';
import { AppError } from '@/shared/errors/AppError';
import { GetUsersQuerySchema, UpdateUserSchema } from './dto';
import * as service from './service';

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = GetUsersQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new AppError('VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Invalid query params.', 400);
    }
    const data = await service.getUsers(parsed.data);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const raw = req.params['id'];
    const id = Array.isArray(raw) ? raw[0] : raw;
    const parsed = UpdateUserSchema.safeParse(req.body);
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? 'Validation error.';
      throw new AppError('VALIDATION_ERROR', msg, 400);
    }
    const data = await service.updateUser(id, parsed.data);
    sendSuccess(res, data, 'User updated successfully.');
  } catch (err) {
    next(err);
  }
}
