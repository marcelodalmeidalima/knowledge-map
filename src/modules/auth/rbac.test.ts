import { describe, it, expect } from 'vitest';
import request from 'supertest';
import express from 'express';
import { signToken } from '@/shared/utils/jwt';
import { requireAuth } from '@/shared/middlewares/requireAuth';
import { requireProfile } from '@/shared/middlewares/requireProfile';
import { requireTeam } from '@/shared/middlewares/requireTeam';
import { errorHandler } from '@/shared/middlewares/errorHandler';
import { sendSuccess } from '@/shared/utils/response';
import type { JwtPayload } from './dto';

// Build a fresh isolated Express app for RBAC tests
function buildTestApp() {
  const app = express();
  app.use(express.json());

  app.get('/open', (_req, res) => sendSuccess(res, { ok: true }));
  app.get('/auth-only', requireAuth, (_req, res) => sendSuccess(res, { ok: true }));
  app.get('/admin-only', requireAuth, requireProfile('Admin'), (_req, res) => sendSuccess(res, { ok: true }));
  app.get('/team-required', requireAuth, requireTeam, (_req, res) => sendSuccess(res, { ok: true }));

  app.use(errorHandler);
  return app;
}

const testApp = buildTestApp();

function makeToken(overrides: Partial<JwtPayload> = {}): string {
  const payload: JwtPayload = {
    sub: 'user-id-test',
    email: 'test@example.com',
    profile: 'Frontline',
    team: [],
    type: [],
    ...overrides,
  };
  return signToken(payload);
}

describe('RBAC middleware', () => {
  describe('requireAuth', () => {
    it('allows request with valid Bearer token', async () => {
      const token = makeToken();
      const res = await request(testApp).get('/auth-only').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
    });

    it('rejects request without token (401)', async () => {
      const res = await request(testApp).get('/auth-only');
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    });

    it('rejects request with invalid token (401)', async () => {
      const res = await request(testApp).get('/auth-only').set('Authorization', 'Bearer invalid.token');
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    });
  });

  describe('requireProfile', () => {
    it('allows Admin to access admin-only route', async () => {
      const token = makeToken({ profile: 'Admin' });
      const res = await request(testApp).get('/admin-only').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
    });

    it('rejects Frontline from admin-only route (403)', async () => {
      const token = makeToken({ profile: 'Frontline' });
      const res = await request(testApp).get('/admin-only').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });
  });

  describe('requireTeam', () => {
    it('allows user with team assigned', async () => {
      const token = makeToken({ team: ['Pre-Sales'] });
      const res = await request(testApp).get('/team-required').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
    });

    it('rejects user without team (403 TEAM_NOT_ASSIGNED)', async () => {
      const token = makeToken({ team: [] });
      const res = await request(testApp).get('/team-required').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('TEAM_NOT_ASSIGNED');
    });
  });
});
