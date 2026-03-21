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
    email:   'test@example.com',
    profile: 'Admin',
    team:    [],
    type:    [],
    ...overrides,
  };
  return signToken(payload);
}

const adminToken      = makeToken({ profile: 'Admin' });
const leaderToken     = makeToken({ profile: 'Leadership' });
const frontlineToken  = makeToken({ profile: 'Frontline' });

const mockItem = {
  id:        'item-001',
  name:      'Kubernetes',
  createdAt: '2026-03-20T10:00:00.000Z',
};

describe('Items routes', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  // ── GET /api/items ───────────────────────────────────────────────────────

  describe('GET /api/items', () => {
    it('returns item list for Admin', async () => {
      vi.mocked(service.listItems).mockResolvedValue([mockItem]);

      const res = await request(app)
        .get('/api/items')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toBe('Kubernetes');
    });

    it('returns item list for Leadership', async () => {
      vi.mocked(service.listItems).mockResolvedValue([mockItem]);

      const res = await request(app)
        .get('/api/items')
        .set('Authorization', `Bearer ${leaderToken}`);

      expect(res.status).toBe(200);
    });

    it('returns 401 without token', async () => {
      const res = await request(app).get('/api/items');
      expect(res.status).toBe(401);
    });

    it('returns 403 for Frontline', async () => {
      const res = await request(app)
        .get('/api/items')
        .set('Authorization', `Bearer ${frontlineToken}`);
      expect(res.status).toBe(403);
    });
  });

  // ── POST /api/items ──────────────────────────────────────────────────────

  describe('POST /api/items', () => {
    it('creates item successfully', async () => {
      vi.mocked(service.createItem).mockResolvedValue(mockItem);

      const res = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Kubernetes' });

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe('Kubernetes');
    });

    it('returns 409 for duplicate name', async () => {
      vi.mocked(service.createItem).mockRejectedValue(
        new AppError('ITEM_NAME_CONFLICT', 'An item with this name already exists.', 409)
      );

      const res = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Kubernetes' });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('ITEM_NAME_CONFLICT');
    });

    it('returns 400 for empty name', async () => {
      const res = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: '' });

      expect(res.status).toBe(400);
    });

    it('returns 403 for Frontline', async () => {
      const res = await request(app)
        .post('/api/items')
        .set('Authorization', `Bearer ${frontlineToken}`)
        .send({ name: 'Kubernetes' });

      expect(res.status).toBe(403);
    });
  });

  // ── PUT /api/items/:id ───────────────────────────────────────────────────

  describe('PUT /api/items/:id', () => {
    it('updates item name successfully', async () => {
      const updated = { ...mockItem, name: 'K8s' };
      vi.mocked(service.updateItem).mockResolvedValue(updated);

      const res = await request(app)
        .put('/api/items/item-001')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'K8s' });

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe('K8s');
    });

    it('returns 404 for unknown item', async () => {
      vi.mocked(service.updateItem).mockRejectedValue(
        new AppError('NOT_FOUND', 'Item not found.', 404)
      );

      const res = await request(app)
        .put('/api/items/nonexistent')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'New Name' });

      expect(res.status).toBe(404);
    });

    it('returns 409 for name conflict on update', async () => {
      vi.mocked(service.updateItem).mockRejectedValue(
        new AppError('ITEM_NAME_CONFLICT', 'An item with this name already exists.', 409)
      );

      const res = await request(app)
        .put('/api/items/item-001')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Docker' });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('ITEM_NAME_CONFLICT');
    });
  });

  // ── DELETE /api/items/:id ────────────────────────────────────────────────

  describe('DELETE /api/items/:id', () => {
    it('soft deletes item without associations', async () => {
      vi.mocked(service.deleteItem).mockResolvedValue(undefined);

      const res = await request(app)
        .delete('/api/items/item-001')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(204);
    });

    it('returns 409 when item has associations', async () => {
      vi.mocked(service.deleteItem).mockRejectedValue(
        new AppError('ITEM_HAS_ASSOCIATIONS', 'Cannot delete: remove all category associations first.', 409)
      );

      const res = await request(app)
        .delete('/api/items/item-001')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('ITEM_HAS_ASSOCIATIONS');
    });

    it('returns 404 for unknown item', async () => {
      vi.mocked(service.deleteItem).mockRejectedValue(
        new AppError('NOT_FOUND', 'Item not found.', 404)
      );

      const res = await request(app)
        .delete('/api/items/nonexistent')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });
});
