import { z } from 'zod';

export const PROFILES = ['Admin', 'Leadership', 'Frontline'] as const;
export type Profile = (typeof PROFILES)[number];
export const DEFAULT_PROFILE: Profile = 'Frontline';

export const GoogleCallbackQuerySchema = z.object({
  code: z.string().min(1),
  state: z.string().min(1),
});

export interface GoogleProfileDTO {
  googleId: string;
  email: string;
  name: string;
  picture: string;
}

export interface AuthTokensDTO {
  accessToken: string;
  refreshToken: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  profile: Profile;
  team: string[];
  type: string[];
}
