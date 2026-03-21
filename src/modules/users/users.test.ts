import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '@/app';
import { signToken } from '@/shared/utils/jwt';
import { AppError } from '@/shared/errors/AppError';
import type { JwtPayload } from '@/modules/auth/dto';
import * as service from './service';

vi.mock('./service');

function makeToken(overrides: Partial<JwtPayload> = {}): string {
  const payload: JwtPayload = {
    sub:     'user-id-test',
    email:   'admin@example.com',
    profile: 'Admin',
    team:    [],
    type:    [],
    ...overrides,
  };
  return signToken(payload);
}

const adminToken    = makeToken({ profile: 'Admin' });
const frontlineToken = makeToken({ profile: 'Frontline' });
const leaderToken   = makeToken({ profile: 'Leadership' });

describe('Users routes', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  // ── GET /api/users ──────────────────────────────────────────────────────────

  describe('GET /api/users', () => {
    it('returns paginated user list for Admin', async () => {
      vi.mocked(service.getUsers).mockResolvedValue({
        data: [
          {
            id:        'u1',
            name:      'João Silva',
            email:     'joao@empresa.com',
            profile:   'Frontline',
            team:      'Not assigned',
            type:      'Not assigned',
            createdAt: '2026-03-20T10:00:00Z',
          },
          {
            id:        'u2',
            name:      'Ana Costa',
            email:     'ana@empresa.com',
            profile:   'Leadership',
            team:      ['Pre-Sales'],
            type:      ['Tech'],
            createdAt: '2026-03-19T08:30:00Z',
          },
        ],
        meta: { total: 2, page: 1, limit: 20, pages: 1 },
      });

      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.meta.total).toBe(2);
    });

    it('returns "Not assigned" for users with empty team/type', async () => {
      vi.mocked(service.getUsers).mockResolvedValue({
        data: [{
          id:        'u1',
          name:      'Test',
          email:     'test@test.com',
          profile:   'Frontline',
          team:      'Not assigned',
          type:      'Not assigned',
          createdAt: '2026-03-20T10:00:00Z',
        }],
        meta: { total: 1, page: 1, limit: 20, pages: 1 },
      });

      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data[0].team).toBe('Not assigned');
      expect(res.body.data[0].type).toBe('Not assigned');
    });

    it('returns pagination metadata correctly', async () => {
      vi.mocked(service.getUsers).mockResolvedValue({
        data: [],
        meta: { total: 45, page: 2, limit: 20, pages: 3 },
      });

      const res = await request(app)
        .get('/api/users?page=2&limit=20')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.meta).toEqual({ total: 45, page: 2, limit: 20, pages: 3 });
    });

    it('returns 401 without token', async () => {
      const res = await request(app).get('/api/users');
      expect(res.status).toBe(401);
    });

    it('returns 403 for Frontline', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${frontlineToken}`);
      expect(res.status).toBe(403);
    });

    it('returns 403 for Leadership', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${leaderToken}`);
      expect(res.status).toBe(403);
    });
  });

  // ── PATCH /api/users/:id ────────────────────────────────────────────────────

  describe('PATCH /api/users/:id', () => {
    it('updates profile successfully', async () => {
      vi.mocked(service.updateUser).mockResolvedValue({
        id:      'u1',
        profile: 'Leadership',
        team:    [],
        type:    [],
      });

      const res = await request(app)
        .patch('/api/users/u1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ profile: 'Leadership' });

      expect(res.status).toBe(200);
      expect(res.body.data.profile).toBe('Leadership');
      expect(res.body.message).toBe('User updated successfully.');
    });

    it('updates team successfully', async () => {
      vi.mocked(service.updateUser).mockResolvedValue({
        id:      'u1',
        profile: 'Frontline',
        team:    ['Pre-Sales'],
        type:    [],
      });

      const res = await request(app)
        .patch('/api/users/u1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ team: ['Pre-Sales'] });

      expect(res.status).toBe(200);
      expect(res.body.data.team).toEqual(['Pre-Sales']);
    });

    it('updates multiple types', async () => {
      vi.mocked(service.updateUser).mockResolvedValue({
        id:      'u1',
        profile: 'Frontline',
        team:    [],
        type:    ['Tech', 'Business'],
      });

      const res = await request(app)
        .patch('/api/users/u1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ type: ['Tech', 'Business'] });

      expect(res.status).toBe(200);
      expect(res.body.data.type).toEqual(['Tech', 'Business']);
    });

    it('allows removing all teams (team: [])', async () => {
      vi.mocked(service.updateUser).mockResolvedValue({
        id:      'u1',
        profile: 'Frontline',
        team:    [],
        type:    [],
      });

      const res = await request(app)
        .patch('/api/users/u1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ team: [] });

      expect(res.status).toBe(200);
      expect(res.body.data.team).toEqual([]);
    });

    it('returns 400 for empty body', async () => {
      const res = await request(app)
        .patch('/api/users/u1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});

      expect(res.status).toBe(400);
    });

    it('returns 400 for LAST_ADMIN_PROTECTION', async () => {
      vi.mocked(service.updateUser).mockRejectedValue(
        new AppError('LAST_ADMIN_PROTECTION', 'Cannot change profile: at least one Admin must remain in the system.', 400)
      );

      const res = await request(app)
        .patch('/api/users/u1')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ profile: 'Frontline' });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('LAST_ADMIN_PROTECTION');
    });

    it('returns 404 for unknown user', async () => {
      vi.mocked(service.updateUser).mockRejectedValue(
        new AppError('NOT_FOUND', 'User not found.', 404)
      );

      const res = await request(app)
        .patch('/api/users/nonexistent')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ profile: 'Frontline' });

      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });

    it('returns 401 without token', async () => {
      const res = await request(app)
        .patch('/api/users/u1')
        .send({ profile: 'Frontline' });
      expect(res.status).toBe(401);
    });

    it('returns 403 for non-Admin', async () => {
      const res = await request(app)
        .patch('/api/users/u1')
        .set('Authorization', `Bearer ${leaderToken}`)
        .send({ profile: 'Frontline' });
      expect(res.status).toBe(403);
    });
  });
});
