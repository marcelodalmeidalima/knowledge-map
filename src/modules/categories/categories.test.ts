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

const mockCategory = {
  id:        'cat-001',
  name:      'Cloud Fundamentals',
  type:      'tech',
  team:      ['Pre-Sales'],
  createdAt: '2026-03-20T10:00:00.000Z',
};

const mockAssociation = {
  categoryId:           'cat-001',
  itemId:               'item-001',
  itemName:             'Kubernetes',
  weightPresalesId:     3,
  weightPresalesLabel:  'Mandatory',
  weightPostsalesId:    2,
  weightPostsalesLabel: 'Important',
};

describe('Categories routes', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  // ── GET /api/categories ──────────────────────────────────────────────────

  describe('GET /api/categories', () => {
    it('returns category list for Admin', async () => {
      vi.mocked(service.listCategories).mockResolvedValue([mockCategory]);

      const res = await request(app)
        .get('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toBe('Cloud Fundamentals');
    });

    it('returns category list for Leadership', async () => {
      vi.mocked(service.listCategories).mockResolvedValue([mockCategory]);

      const res = await request(app)
        .get('/api/categories')
        .set('Authorization', `Bearer ${leaderToken}`);

      expect(res.status).toBe(200);
    });

    it('returns 401 without token', async () => {
      const res = await request(app).get('/api/categories');
      expect(res.status).toBe(401);
    });

    it('returns 403 for Frontline', async () => {
      const res = await request(app)
        .get('/api/categories')
        .set('Authorization', `Bearer ${frontlineToken}`);
      expect(res.status).toBe(403);
    });
  });

  // ── POST /api/categories ─────────────────────────────────────────────────

  describe('POST /api/categories', () => {
    it('creates category successfully', async () => {
      vi.mocked(service.createCategory).mockResolvedValue(mockCategory);

      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Cloud Fundamentals', type: 'tech', team: ['Pre-Sales'] });

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe('Cloud Fundamentals');
    });

    it('returns 409 for duplicate name', async () => {
      vi.mocked(service.createCategory).mockRejectedValue(
        new AppError('CATEGORY_NAME_CONFLICT', 'A category with this name already exists.', 409)
      );

      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Cloud Fundamentals', type: 'tech', team: ['Pre-Sales'] });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('CATEGORY_NAME_CONFLICT');
    });

    it('returns 400 for missing type', async () => {
      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Test', team: ['Pre-Sales'] });

      expect(res.status).toBe(400);
    });

    it('returns 400 for empty team array', async () => {
      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Test', type: 'tech', team: [] });

      expect(res.status).toBe(400);
    });

    it('returns 403 for Frontline', async () => {
      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${frontlineToken}`)
        .send({ name: 'Test', type: 'tech', team: ['Pre-Sales'] });

      expect(res.status).toBe(403);
    });
  });

  // ── PUT /api/categories/:id ──────────────────────────────────────────────

  describe('PUT /api/categories/:id', () => {
    it('updates category successfully', async () => {
      const updated = { ...mockCategory, type: 'business', team: ['Post-Sales'] };
      vi.mocked(service.updateCategory).mockResolvedValue(updated);

      const res = await request(app)
        .put('/api/categories/cat-001')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ type: 'business', team: ['Post-Sales'] });

      expect(res.status).toBe(200);
      expect(res.body.data.type).toBe('business');
    });

    it('returns 404 for unknown category', async () => {
      vi.mocked(service.updateCategory).mockRejectedValue(
        new AppError('NOT_FOUND', 'Category not found.', 404)
      );

      const res = await request(app)
        .put('/api/categories/nonexistent')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'New Name' });

      expect(res.status).toBe(404);
    });

    it('returns 400 for empty body', async () => {
      const res = await request(app)
        .put('/api/categories/cat-001')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});

      expect(res.status).toBe(400);
    });
  });

  // ── DELETE /api/categories/:id ───────────────────────────────────────────

  describe('DELETE /api/categories/:id', () => {
    it('soft deletes category without items', async () => {
      vi.mocked(service.deleteCategory).mockResolvedValue(undefined);

      const res = await request(app)
        .delete('/api/categories/cat-001')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(204);
    });

    it('returns 409 when category has items', async () => {
      vi.mocked(service.deleteCategory).mockRejectedValue(
        new AppError('CATEGORY_HAS_ITEMS', 'Cannot delete: remove all item associations first.', 409)
      );

      const res = await request(app)
        .delete('/api/categories/cat-001')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('CATEGORY_HAS_ITEMS');
    });
  });

  // ── GET /api/categories/:id/items ────────────────────────────────────────

  describe('GET /api/categories/:id/items', () => {
    it('returns item associations for a category', async () => {
      vi.mocked(service.listCategoryItems).mockResolvedValue([mockAssociation]);

      const res = await request(app)
        .get('/api/categories/cat-001/items')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].itemName).toBe('Kubernetes');
    });
  });

  // ── POST /api/categories/:id/items ───────────────────────────────────────

  describe('POST /api/categories/:id/items', () => {
    it('creates association successfully', async () => {
      vi.mocked(service.addItemToCategory).mockResolvedValue(mockAssociation);

      const res = await request(app)
        .post('/api/categories/cat-001/items')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ itemId: 'item-001', weightPresalesId: 3, weightPostsalesId: 2 });

      expect(res.status).toBe(201);
      expect(res.body.data.weightPresalesId).toBe(3);
    });

    it('returns 409 for duplicate association', async () => {
      vi.mocked(service.addItemToCategory).mockRejectedValue(
        new AppError('ASSOCIATION_ALREADY_EXISTS', 'This item is already associated with this category.', 409)
      );

      const res = await request(app)
        .post('/api/categories/cat-001/items')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ itemId: 'item-001', weightPresalesId: 3, weightPostsalesId: 2 });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('ASSOCIATION_ALREADY_EXISTS');
    });

    it('returns 400 for invalid weight (out of range)', async () => {
      const res = await request(app)
        .post('/api/categories/cat-001/items')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ itemId: 'item-001', weightPresalesId: 5, weightPostsalesId: 2 });

      expect(res.status).toBe(400);
    });

    it('returns 400 for missing weightPostsalesId', async () => {
      const res = await request(app)
        .post('/api/categories/cat-001/items')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ itemId: 'item-001', weightPresalesId: 3 });

      expect(res.status).toBe(400);
    });
  });

  // ── DELETE /api/categories/:categoryId/items/:itemId ─────────────────────

  describe('DELETE /api/categories/:categoryId/items/:itemId', () => {
    it('removes association without deleting item', async () => {
      vi.mocked(service.removeItemFromCategory).mockResolvedValue(undefined);

      const res = await request(app)
        .delete('/api/categories/cat-001/items/item-001')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(204);
    });

    it('returns 404 for non-existent association', async () => {
      vi.mocked(service.removeItemFromCategory).mockRejectedValue(
        new AppError('NOT_FOUND', 'Association not found.', 404)
      );

      const res = await request(app)
        .delete('/api/categories/cat-001/items/item-999')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });
});
