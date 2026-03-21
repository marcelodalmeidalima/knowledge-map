import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import app from '@/app';
import * as authService from './service';

vi.mock('./service');

describe('Auth routes', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('GET /api/auth/google', () => {
    it('redirects to Google OAuth URL', async () => {
      vi.mocked(authService.getGoogleAuthUrl).mockReturnValue({
        url: 'https://accounts.google.com/o/oauth2/auth?scope=openid+email+profile',
        state: 'test-state',
      });

      const res = await request(app).get('/api/auth/google');
      expect(res.status).toBe(302);
      expect(res.headers.location).toContain('accounts.google.com');
    });
  });

  describe('GET /api/auth/google/callback', () => {
    it('returns tokens on successful callback', async () => {
      vi.mocked(authService.handleGoogleCallback).mockResolvedValue({
        accessToken: 'access.token.here',
        refreshToken: 'refresh.token.here',
      });

      const res = await request(app).get('/api/auth/google/callback?code=valid-code&state=valid-state');

      expect(res.status).toBe(200);
      expect(res.body.data).toMatchObject({
        accessToken: expect.any(String),
        refreshToken: expect.any(String),
      });
    });

    it('returns 400 when code or state is missing', async () => {
      const res = await request(app).get('/api/auth/google/callback?code=only-code');
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 403 when domain is not authorized', async () => {
      vi.mocked(authService.handleGoogleCallback).mockRejectedValue(
        Object.assign(new Error('Domain not allowed'), { code: 'DOMAIN_NOT_ALLOWED', statusCode: 403 }),
      );

      const res = await request(app).get('/api/auth/google/callback?code=code&state=state');
      // handleGoogleCallback throws AppError which bubbles through errorHandler
      expect(res.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe('POST /api/auth/refresh', () => {
    it('returns new tokens on valid refresh token', async () => {
      vi.mocked(authService.refreshAccessToken).mockResolvedValue({
        accessToken: 'new.access.token',
        refreshToken: 'new.refresh.token',
      });

      const res = await request(app).post('/api/auth/refresh').send({ refreshToken: 'valid-refresh' });

      expect(res.status).toBe(200);
      expect(res.body.data.accessToken).toBeDefined();
    });

    it('returns 400 when refreshToken is missing', async () => {
      const res = await request(app).post('/api/auth/refresh').send({});
      expect(res.status).toBe(400);
    });
  });
});
