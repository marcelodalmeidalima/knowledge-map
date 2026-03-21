import crypto from 'crypto';
import { google } from 'googleapis';
import { CodeChallengeMethod, OAuth2Client } from 'google-auth-library';
import { AppError } from '@/shared/errors/AppError';
import { signToken, signRefreshToken, verifyRefreshToken } from '@/shared/utils/jwt';
import { upsertUser, findUserById } from './repository';
import type { AuthTokensDTO, GoogleProfileDTO, JwtPayload, Profile } from './dto';

const ALLOWED_DOMAINS: string[] = (process.env.ALLOWED_EMAIL_DOMAINS ?? '').split(',').filter(Boolean);

// In-memory PKCE + CSRF store (state → { codeVerifier })
const pendingStates = new Map<string, string>();

function getOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_CALLBACK_URL,
  );
}

export function getGoogleAuthUrl(): { url: string; state: string } {
  const oauth2Client = getOAuth2Client();

  const state = crypto.randomBytes(16).toString('hex');
  const codeVerifier = crypto.randomBytes(32).toString('hex');
  const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');

  pendingStates.set(state, codeVerifier);
  // Auto-cleanup after 5 minutes
  setTimeout(() => pendingStates.delete(state), 5 * 60 * 1000);

  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['openid', 'email', 'profile'],
    state,
    code_challenge: codeChallenge,
    code_challenge_method: CodeChallengeMethod.S256,
  });

  return { url, state };
}

export async function handleGoogleCallback(code: string, state: string): Promise<AuthTokensDTO> {
  const codeVerifier = pendingStates.get(state);
  if (!codeVerifier) {
    throw new AppError('INVALID_STATE', 'Invalid or expired OAuth state', 400);
  }
  pendingStates.delete(state);

  const oauth2Client = getOAuth2Client();
  const { tokens } = await oauth2Client.getToken({ code, codeVerifier });
  oauth2Client.setCredentials(tokens);

  const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
  const { data: googleUser } = await oauth2.userinfo.get();

  if (!googleUser.id || !googleUser.email || !googleUser.name) {
    throw new AppError('GOOGLE_PROFILE_INCOMPLETE', 'Google profile is incomplete', 400);
  }

  if (ALLOWED_DOMAINS.length > 0) {
    const domain = googleUser.email.split('@')[1];
    if (!ALLOWED_DOMAINS.includes(domain)) {
      throw new AppError('DOMAIN_NOT_ALLOWED', 'Email domain not authorized', 403);
    }
  }

  const googleProfile: GoogleProfileDTO = {
    googleId: googleUser.id,
    email: googleUser.email,
    name: googleUser.name,
    picture: googleUser.picture ?? '',
  };

  const user = await upsertUser(googleProfile);

  const jwtPayload: JwtPayload = {
    sub: user.id,
    email: user.email,
    profile: user.profile as Profile,
    team: user.team,
    type: user.type,
  };

  return {
    accessToken: signToken(jwtPayload),
    refreshToken: signRefreshToken({ sub: user.id }),
  };
}

export interface VerifyTokenResult {
  accessToken: string;
  refreshToken: string;
  user: { id: string; profile: string; team: string[]; type: string[] };
}

export async function verifyGoogleIdToken(idToken: string): Promise<VerifyTokenResult> {
  const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  const ticket = await client.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  if (!payload?.sub || !payload.email || !payload.name) {
    throw new AppError('INVALID_ID_TOKEN', 'Invalid Google ID token', 401);
  }

  if (ALLOWED_DOMAINS.length > 0) {
    const domain = payload.email.split('@')[1];
    if (!ALLOWED_DOMAINS.includes(domain)) {
      throw new AppError('DOMAIN_NOT_ALLOWED', 'Email domain not authorized', 403);
    }
  }

  const googleProfile: GoogleProfileDTO = {
    googleId: payload.sub,
    email: payload.email,
    name: payload.name,
    picture: payload.picture ?? '',
  };

  const user = await upsertUser(googleProfile);

  const jwtPayload: JwtPayload = {
    sub: user.id,
    email: user.email,
    profile: user.profile as Profile,
    team: user.team,
    type: user.type,
  };

  return {
    accessToken: signToken(jwtPayload),
    refreshToken: signRefreshToken({ sub: user.id }),
    user: { id: user.id, profile: user.profile, team: user.team, type: user.type },
  };
}

export async function refreshAccessToken(refreshToken: string): Promise<AuthTokensDTO> {
  let payload: { sub: string };
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError('INVALID_REFRESH_TOKEN', 'Invalid or expired refresh token', 401);
  }

  const user = await findUserById(payload.sub);
  if (!user) {
    throw new AppError('USER_NOT_FOUND', 'User not found', 401);
  }

  const jwtPayload: JwtPayload = {
    sub: user.id,
    email: user.email,
    profile: user.profile as Profile,
    team: user.team,
    type: user.type,
  };

  return {
    accessToken: signToken(jwtPayload),
    refreshToken: signRefreshToken({ sub: user.id }),
  };
}
