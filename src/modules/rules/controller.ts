import type { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '@/shared/utils/response';
import { AppError } from '@/shared/errors/AppError';
import { CreateKnowledgeLevelSchema, UpdateKnowledgeLevelSchema, KnowledgeLevelTypeSchema } from './dto';
import * as service from './service';

// ── Weight Options ──────────────────────────────────────────────────────────

export async function getWeights(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await service.getWeights();
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

export async function putWeights(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await service.updateWeights(req.body);
    sendSuccess(res, data, 'Weight labels updated.');
  } catch (err) {
    next(err);
  }
}

// ── Knowledge Level Options ─────────────────────────────────────────────────

function parseType(req: Request) {
  const raw = Array.isArray(req.params.type) ? req.params.type[0] : req.params.type;
  const result = KnowledgeLevelTypeSchema.safeParse(raw);
  if (!result.success) {
    throw new AppError('VALIDATION_ERROR', "Type must be 'tech' or 'business'.", 400);
  }
  return result.data;
}

export async function getKnowledgeLevels(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const type = parseType(req);
    const data = await service.getLevels(type);
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

export async function postKnowledgeLevel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const type = parseType(req);
    const parsed = CreateKnowledgeLevelSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError('VALIDATION_ERROR', 'label is required.', 400);
    }
    const data = await service.addLevel(type, parsed.data);
    sendSuccess(res, data, undefined, 201);
  } catch (err) {
    next(err);
  }
}

export async function putKnowledgeLevel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const type = parseType(req);
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const id = parseInt(rawId, 10);
    if (isNaN(id)) {
      throw new AppError('VALIDATION_ERROR', 'Invalid knowledge level ID.', 400);
    }
    const parsed = UpdateKnowledgeLevelSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError('VALIDATION_ERROR', 'label is required.', 400);
    }
    const data = await service.updateLevel(id, type, parsed.data);
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

export async function deleteKnowledgeLevel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const type = parseType(req);
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const id = parseInt(rawId, 10);
    if (isNaN(id)) {
      throw new AppError('VALIDATION_ERROR', 'Invalid knowledge level ID.', 400);
    }
    await service.deleteLevel(id, type);
    sendSuccess(res, null, 'Knowledge level deleted.');
  } catch (err) {
    next(err);
  }
}

// ── Coverage Threshold ──────────────────────────────────────────────────────

export async function getThreshold(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const type = parseType(req);
    const data = await service.getThreshold(type);
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

export async function putThreshold(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const type = parseType(req);
    const data = await service.updateThreshold(type, req.body);
    const msg = type === 'tech' ? 'Tech coverage threshold updated.' : 'Business coverage threshold updated.';
    sendSuccess(res, data, msg);
  } catch (err) {
    next(err);
  }
}

// ── Health Ranges ───────────────────────────────────────────────────────────

export async function getHealthRanges(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await service.getHealthRanges();
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

export async function putHealthRanges(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await service.updateHealthRanges(req.body);
    sendSuccess(res, data, 'Health ranges updated.');
  } catch (err) {
    next(err);
  }
}
