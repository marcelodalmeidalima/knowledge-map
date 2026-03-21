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
    sub: 'user-id-test',
    email: 'admin@example.com',
    profile: 'Admin',
    team: [],
    type: [],
    ...overrides,
  };
  return signToken(payload);
}

const adminToken = makeToken({ profile: 'Admin' });
const leaderToken = makeToken({ profile: 'Leadership' });

describe('Rules routes', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  // ── Weight Options ──────────────────────────────────────────────────────

  describe('GET /api/rules/weights', () => {
    it('returns 4 weights for Admin', async () => {
      vi.mocked(service.getWeights).mockResolvedValue([
        { id: 0, label: 'Not applicable' },
        { id: 1, label: 'Good to have' },
        { id: 2, label: 'Important' },
        { id: 3, label: 'Mandatory' },
      ]);

      const res = await request(app)
        .get('/api/rules/weights')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(4);
    });

    it('returns 401 without token', async () => {
      const res = await request(app).get('/api/rules/weights');
      expect(res.status).toBe(401);
    });

    it('returns 403 for non-Admin', async () => {
      const res = await request(app)
        .get('/api/rules/weights')
        .set('Authorization', `Bearer ${leaderToken}`);
      expect(res.status).toBe(403);
    });
  });

  describe('PUT /api/rules/weights', () => {
    const validBody = {
      weights: [
        { id: 0, label: 'Not applicable' },
        { id: 1, label: 'Nice to have' },
        { id: 2, label: 'Important' },
        { id: 3, label: 'Mandatory' },
      ],
    };

    it('updates labels and returns updated weights', async () => {
      vi.mocked(service.updateWeights).mockResolvedValue([
        { id: 0, label: 'Not applicable' },
        { id: 1, label: 'Nice to have' },
        { id: 2, label: 'Important' },
        { id: 3, label: 'Mandatory' },
      ]);

      const res = await request(app)
        .put('/api/rules/weights')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validBody);

      expect(res.status).toBe(200);
      expect(res.body.data[1].label).toBe('Nice to have');
    });

    it('returns 400 when service throws VALIDATION_ERROR', async () => {
      vi.mocked(service.updateWeights).mockRejectedValue(
        new AppError('VALIDATION_ERROR', 'Weight labels cannot be empty.', 400),
      );

      const res = await request(app)
        .put('/api/rules/weights')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ weights: [{ id: 0, label: '' }] });

      expect(res.status).toBe(400);
    });

    it('returns 403 for non-Admin', async () => {
      const res = await request(app)
        .put('/api/rules/weights')
        .set('Authorization', `Bearer ${leaderToken}`)
        .send(validBody);
      expect(res.status).toBe(403);
    });
  });

  // ── Knowledge Levels ────────────────────────────────────────────────────

  describe('GET /api/rules/knowledge-levels/:type', () => {
    it('returns tech levels', async () => {
      vi.mocked(service.getLevels).mockResolvedValue([
        { id: 0, type: 'tech', label: 'No knowledge' },
        { id: 1, type: 'tech', label: 'Know the theory' },
      ]);

      const res = await request(app)
        .get('/api/rules/knowledge-levels/tech')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data[0].type).toBe('tech');
    });

    it('returns business levels', async () => {
      vi.mocked(service.getLevels).mockResolvedValue([
        { id: 0, type: 'business', label: 'No knowledge' },
      ]);

      const res = await request(app)
        .get('/api/rules/knowledge-levels/business')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data[0].type).toBe('business');
    });

    it('returns 400 for invalid type', async () => {
      const res = await request(app)
        .get('/api/rules/knowledge-levels/invalid')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/rules/knowledge-levels/:type', () => {
    it('creates a new tech level with next ID', async () => {
      vi.mocked(service.addLevel).mockResolvedValue({ id: 5, type: 'tech', label: 'Expert level' });

      const res = await request(app)
        .post('/api/rules/knowledge-levels/tech')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ label: 'Expert level' });

      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe(5);
    });

    it('returns 400 without label', async () => {
      const res = await request(app)
        .post('/api/rules/knowledge-levels/tech')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});
      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/rules/knowledge-levels/:type/:id', () => {
    it('updates label of existing level', async () => {
      vi.mocked(service.updateLevel).mockResolvedValue({ id: 2, type: 'tech', label: 'Some practice' });

      const res = await request(app)
        .put('/api/rules/knowledge-levels/tech/2')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ label: 'Some practice' });

      expect(res.status).toBe(200);
      expect(res.body.data.label).toBe('Some practice');
    });
  });

  describe('DELETE /api/rules/knowledge-levels/:type/:id', () => {
    it('deletes a level when above minimum', async () => {
      vi.mocked(service.deleteLevel).mockResolvedValue(undefined);

      const res = await request(app)
        .delete('/api/rules/knowledge-levels/tech/4')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
    });

    it('returns 400 when minimum is reached', async () => {
      vi.mocked(service.deleteLevel).mockRejectedValue(
        new AppError('KNOWLEDGE_LEVEL_MINIMUM_REQUIRED', 'At least 2 options must remain.', 400),
      );

      const res = await request(app)
        .delete('/api/rules/knowledge-levels/tech/1')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(400);
    });
  });

  // ── Coverage Thresholds ─────────────────────────────────────────────────

  describe('GET /api/rules/thresholds/:type', () => {
    it('returns tech threshold', async () => {
      vi.mocked(service.getThreshold).mockResolvedValue({
        knowledgeLevelId: 2,
        knowledgeLevelLabel: 'Limited practice',
      });

      const res = await request(app)
        .get('/api/rules/thresholds/tech')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.knowledgeLevelId).toBe(2);
    });

    it('returns business threshold independently', async () => {
      vi.mocked(service.getThreshold).mockResolvedValue({
        knowledgeLevelId: 2,
        knowledgeLevelLabel: 'Good knowledge',
      });

      const res = await request(app)
        .get('/api/rules/thresholds/business')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.knowledgeLevelLabel).toBe('Good knowledge');
    });
  });

  describe('PUT /api/rules/thresholds/:type', () => {
    it('updates tech threshold', async () => {
      vi.mocked(service.updateThreshold).mockResolvedValue({
        knowledgeLevelId: 3,
        knowledgeLevelLabel: 'Extensive practice',
      });

      const res = await request(app)
        .put('/api/rules/thresholds/tech')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ knowledgeLevelId: 3 });

      expect(res.status).toBe(200);
      expect(res.body.data.knowledgeLevelId).toBe(3);
    });

    it('returns 400 for invalid knowledge level ID', async () => {
      vi.mocked(service.updateThreshold).mockRejectedValue(
        new AppError('INVALID_KNOWLEDGE_LEVEL_ID', "Knowledge level ID 99 does not exist for type 'tech'.", 400),
      );

      const res = await request(app)
        .put('/api/rules/thresholds/tech')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ knowledgeLevelId: 99 });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INVALID_KNOWLEDGE_LEVEL_ID');
    });
  });

  // ── Health Ranges ───────────────────────────────────────────────────────

  describe('GET /api/rules/health-ranges', () => {
    it('returns health ranges for weights 1-3', async () => {
      vi.mocked(service.getHealthRanges).mockResolvedValue([
        {
          weightId: 1,
          ranges: {
            onTrack: { min: 40, max: 100 },
            warning: { min: 0, max: 39 },
            critical: { min: null, max: null },
          },
        },
        {
          weightId: 2,
          ranges: {
            onTrack: { min: 60, max: 100 },
            warning: { min: 40, max: 59 },
            critical: { min: 0, max: 39 },
          },
        },
        {
          weightId: 3,
          ranges: {
            onTrack: { min: 80, max: 100 },
            warning: { min: 50, max: 79 },
            critical: { min: 0, max: 49 },
          },
        },
      ]);

      const res = await request(app)
        .get('/api/rules/health-ranges')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(3);
    });

    it('returns 403 for Leadership', async () => {
      const res = await request(app)
        .get('/api/rules/health-ranges')
        .set('Authorization', `Bearer ${leaderToken}`);
      expect(res.status).toBe(403);
    });
  });

  describe('PUT /api/rules/health-ranges', () => {
    const validPayload = {
      weights: [
        {
          weightId: 1,
          ranges: {
            onTrack: { min: 40, max: 100 },
            warning: { min: 0, max: 39 },
            critical: { min: null, max: null },
          },
        },
        {
          weightId: 2,
          ranges: {
            onTrack: { min: 60, max: 100 },
            warning: { min: 40, max: 59 },
            critical: { min: 0, max: 39 },
          },
        },
        {
          weightId: 3,
          ranges: {
            onTrack: { min: 80, max: 100 },
            warning: { min: 50, max: 79 },
            critical: { min: 0, max: 49 },
          },
        },
      ],
    };

    it('updates health ranges successfully', async () => {
      vi.mocked(service.updateHealthRanges).mockResolvedValue(validPayload.weights as never);

      const res = await request(app)
        .put('/api/rules/health-ranges')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPayload);

      expect(res.status).toBe(200);
    });

    it('returns 400 on range overlap', async () => {
      vi.mocked(service.updateHealthRanges).mockRejectedValue(
        new AppError('HEALTH_RANGE_OVERLAP', 'Ranges for weight 2 overlap between on_track and warning.', 400),
      );

      const res = await request(app)
        .put('/api/rules/health-ranges')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPayload);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('HEALTH_RANGE_OVERLAP');
    });

    it('allows critical null', async () => {
      vi.mocked(service.updateHealthRanges).mockResolvedValue([] as never);

      const res = await request(app)
        .put('/api/rules/health-ranges')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validPayload);

      expect(res.status).toBe(200);
    });
  });
});
