import { describe, it, expect } from 'vitest';
import request from 'supertest';
import express, { NextFunction, Request, Response } from 'express';
import { AppError } from '@/shared/errors/AppError';
import { errorHandler } from '@/shared/middlewares/errorHandler';
import { sendSuccess } from '@/shared/utils/response';

// Build a fresh isolated app for each test group to avoid route pollution
function buildTestApp() {
  const testApp = express();
  testApp.use(express.json());

  testApp.get('/health', (_req, res) => {
    sendSuccess(res, { status: 'ok' }, 'Service is running');
  });

  testApp.get('/test-app-error', (_req: Request, _res: Response, next: NextFunction) => {
    next(new AppError('NOT_FOUND', 'Resource not found', 404));
  });

  testApp.get('/test-generic-error', (_req: Request, _res: Response, next: NextFunction) => {
    next(new Error('Something went wrong'));
  });

  testApp.use(errorHandler);
  return testApp;
}

const app = buildTestApp();

describe('GET /health', () => {
  it('returns 200 with status ok', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      data: { status: 'ok' },
      message: 'Service is running',
    });
  });
});

describe('Error handler middleware', () => {
  it('handles AppError with correct statusCode and code', async () => {
    const res = await request(app).get('/test-app-error');

    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({
      error: {
        code: 'NOT_FOUND',
        message: 'Resource not found',
      },
    });
    expect(res.body.error.stack).toBeUndefined();
  });

  it('handles generic errors with 500 and INTERNAL_SERVER_ERROR code', async () => {
    const res = await request(app).get('/test-generic-error');

    expect(res.status).toBe(500);
    expect(res.body).toMatchObject({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
      },
    });
    expect(res.body.error.stack).toBeUndefined();
  });
});
