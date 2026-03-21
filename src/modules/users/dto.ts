import { z } from 'zod';

// ── Constants ────────────────────────────────────────────────────────────────

export const NOT_ASSIGNED_LABEL = 'Not assigned' as const;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export const VALID_PROFILES = ['Admin', 'Leadership', 'Frontline'] as const;
export const VALID_TEAMS    = ['Pre-Sales', 'Post-Sales'] as const;
export const VALID_TYPES    = ['Tech', 'Business'] as const;

// ── GET /api/users ───────────────────────────────────────────────────────────

export const GetUsersQuerySchema = z.object({
  page:  z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});

export type GetUsersQueryDTO = z.infer<typeof GetUsersQuerySchema>;

export interface UserListItemDTO {
  id:        string;
  name:      string;
  email:     string;
  profile:   string;
  team:      string[] | typeof NOT_ASSIGNED_LABEL;
  type:      string[] | typeof NOT_ASSIGNED_LABEL;
  createdAt: string;
}

export interface PaginatedUsersDTO {
  data: UserListItemDTO[];
  meta: {
    total: number;
    page:  number;
    limit: number;
    pages: number;
  };
}

// ── PATCH /api/users/:id ─────────────────────────────────────────────────────

export const UpdateUserSchema = z.object({
  profile: z.enum(VALID_PROFILES).optional(),
  team:    z.array(z.enum(VALID_TEAMS)).optional(),
  type:    z.array(z.enum(VALID_TYPES)).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided.' }
);

export type UpdateUserDTO = z.infer<typeof UpdateUserSchema>;

export interface UpdatedUserDTO {
  id:      string;
  profile: string;
  team:    string[];
  type:    string[];
}
