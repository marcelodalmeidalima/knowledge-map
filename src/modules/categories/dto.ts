import { z } from 'zod';

export const CreateCategorySchema = z.object({
  name: z.string().min(1),
  type: z.enum(['tech', 'business']),
  team: z.array(z.enum(['Pre-Sales', 'Post-Sales'])).min(1),
});
export type CreateCategoryDTO = z.infer<typeof CreateCategorySchema>;

export const UpdateCategorySchema = CreateCategorySchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'At least one field must be provided.' }
);
export type UpdateCategoryDTO = z.infer<typeof UpdateCategorySchema>;

export const ListCategoriesQuerySchema = z.object({
  type: z.enum(['tech', 'business']).optional(),
  team: z.enum(['Pre-Sales', 'Post-Sales']).optional(),
});
export type ListCategoriesQueryDTO = z.infer<typeof ListCategoriesQuerySchema>;

export interface CategoryDTO {
  id:        string;
  name:      string;
  type:      string;
  team:      string[];
  createdAt: string;
}

// ── Category Items (associations) ──────────────────────────────────────────

export const CreateCategoryItemSchema = z.object({
  itemId:            z.string().min(1),
  weightPresalesId:  z.number().int().min(0).max(3),
  weightPostsalesId: z.number().int().min(0).max(3),
});
export type CreateCategoryItemDTO = z.infer<typeof CreateCategoryItemSchema>;

export const UpdateCategoryItemSchema = z.object({
  weightPresalesId:  z.number().int().min(0).max(3).optional(),
  weightPostsalesId: z.number().int().min(0).max(3).optional(),
}).refine((d) => Object.keys(d).length > 0, { message: 'At least one weight must be provided.' });
export type UpdateCategoryItemDTO = z.infer<typeof UpdateCategoryItemSchema>;

export interface CategoryItemDTO {
  categoryId:           string;
  itemId:               string;
  itemName:             string;
  weightPresalesId:     number;
  weightPresalesLabel:  string;
  weightPostsalesId:    number;
  weightPostsalesLabel: string;
}
