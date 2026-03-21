import { z } from 'zod';

export const CreateItemSchema = z.object({
  name: z.string().min(1),
});
export type CreateItemDTO = z.infer<typeof CreateItemSchema>;

export const UpdateItemSchema = z.object({
  name: z.string().min(1),
});
export type UpdateItemDTO = z.infer<typeof UpdateItemSchema>;

export interface ItemDTO {
  id:        string;
  name:      string;
  createdAt: string;
}
