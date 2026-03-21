import { AppError } from '@/shared/errors/AppError';
import type { CreateItemDTO, UpdateItemDTO, ItemDTO } from './dto';
import * as repository from './repository';

function toDTO(i: { id: string; name: string; createdAt: Date }): ItemDTO {
  return { id: i.id, name: i.name, createdAt: i.createdAt.toISOString() };
}

export async function listItems(): Promise<ItemDTO[]> {
  const rows = await repository.findAll();
  return rows.map(toDTO);
}

export async function createItem(dto: CreateItemDTO): Promise<ItemDTO> {
  const existing = await repository.findByName(dto.name);
  if (existing) {
    throw new AppError('ITEM_NAME_CONFLICT', 'An item with this name already exists.', 409);
  }
  const created = await repository.create(dto);
  return toDTO(created);
}

export async function updateItem(id: string, dto: UpdateItemDTO): Promise<ItemDTO> {
  const item = await repository.findById(id);
  if (!item) {
    throw new AppError('NOT_FOUND', 'Item not found.', 404);
  }

  if (dto.name !== item.name) {
    const existing = await repository.findByName(dto.name);
    if (existing) {
      throw new AppError('ITEM_NAME_CONFLICT', 'An item with this name already exists.', 409);
    }
  }

  const updated = await repository.update(id, dto);
  return toDTO(updated);
}

export async function deleteItem(id: string): Promise<void> {
  const item = await repository.findById(id);
  if (!item) {
    throw new AppError('NOT_FOUND', 'Item not found.', 404);
  }

  const assocCount = await repository.countAssociations(id);
  if (assocCount > 0) {
    throw new AppError('ITEM_HAS_ASSOCIATIONS', 'Cannot delete: remove all category associations first.', 409);
  }

  await repository.softDelete(id);
}
