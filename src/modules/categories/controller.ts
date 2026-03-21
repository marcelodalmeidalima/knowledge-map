import type { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '@/shared/utils/response';
import { AppError } from '@/shared/errors/AppError';
import { CreateCategorySchema, UpdateCategorySchema, ListCategoriesQuerySchema, CreateCategoryItemSchema, UpdateCategoryItemSchema } from './dto';
import * as service from './service';

// ── Categories ──────────────────────────────────────────────────────────────

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = ListCategoriesQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new AppError('VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Invalid query.', 400);
    }
    const data = await service.listCategories(parsed.data);
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = CreateCategorySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError('VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Validation error.', 400);
    }
    const data = await service.createCategory(parsed.data);
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params['id'] as string;
    const parsed = UpdateCategorySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError('VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Validation error.', 400);
    }
    const data = await service.updateCategory(id, parsed.data);
    sendSuccess(res, data, 'Category updated successfully.');
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params['id'] as string;
    await service.deleteCategory(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// ── Category Items (associations) ──────────────────────────────────────────

export async function listItems(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params['id'] as string;
    const data = await service.listCategoryItems(id);
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

export async function addItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = req.params['id'] as string;
    const parsed = CreateCategoryItemSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError('VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Validation error.', 400);
    }
    const data = await service.addItemToCategory(id, parsed.data);
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function updateItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { categoryId, itemId } = req.params as { categoryId: string; itemId: string };
    const parsed = UpdateCategoryItemSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError('VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Validation error.', 400);
    }
    const data = await service.updateItemWeights(categoryId, itemId, parsed.data);
    sendSuccess(res, data, 'Association updated successfully.');
  } catch (err) {
    next(err);
  }
}

export async function removeItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { categoryId, itemId } = req.params as { categoryId: string; itemId: string };
    await service.removeItemFromCategory(categoryId, itemId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
