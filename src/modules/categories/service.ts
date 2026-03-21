import { AppError } from '@/shared/errors/AppError';
import { prisma } from '@/config/database';
import type { CreateCategoryDTO, UpdateCategoryDTO, ListCategoriesQueryDTO, CategoryDTO, CategoryItemDTO, CreateCategoryItemDTO, UpdateCategoryItemDTO } from './dto';
import * as repository from './repository';

function toDTO(c: { id: string; name: string; type: string; team: string[]; createdAt: Date }): CategoryDTO {
  return { id: c.id, name: c.name, type: c.type, team: c.team, createdAt: c.createdAt.toISOString() };
}

function toItemDTO(r: {
  categoryId: string;
  itemId: string;
  weightPresalesId: number;
  weightPostsalesId: number;
  item: { name: string };
  weightPresales: { label: string };
  weightPostsales: { label: string };
}): CategoryItemDTO {
  return {
    categoryId:           r.categoryId,
    itemId:               r.itemId,
    itemName:             r.item.name,
    weightPresalesId:     r.weightPresalesId,
    weightPresalesLabel:  r.weightPresales.label,
    weightPostsalesId:    r.weightPostsalesId,
    weightPostsalesLabel: r.weightPostsales.label,
  };
}

// ── Categories ──────────────────────────────────────────────────────────────

export async function listCategories(filters: ListCategoriesQueryDTO): Promise<CategoryDTO[]> {
  const rows = await repository.findAll(filters);
  return rows.map(toDTO);
}

export async function createCategory(dto: CreateCategoryDTO): Promise<CategoryDTO> {
  const existing = await repository.findByName(dto.name);
  if (existing) {
    throw new AppError('CATEGORY_NAME_CONFLICT', 'A category with this name already exists.', 409);
  }
  const created = await repository.create(dto);
  return toDTO(created);
}

export async function updateCategory(id: string, dto: UpdateCategoryDTO): Promise<CategoryDTO> {
  const category = await repository.findById(id);
  if (!category) {
    throw new AppError('NOT_FOUND', 'Category not found.', 404);
  }

  if (dto.name && dto.name !== category.name) {
    const existing = await repository.findByName(dto.name);
    if (existing) {
      throw new AppError('CATEGORY_NAME_CONFLICT', 'A category with this name already exists.', 409);
    }
  }

  const updated = await repository.update(id, dto);
  return toDTO(updated);
}

export async function deleteCategory(id: string): Promise<void> {
  const category = await repository.findById(id);
  if (!category) {
    throw new AppError('NOT_FOUND', 'Category not found.', 404);
  }

  const itemCount = await repository.countItems(id);
  if (itemCount > 0) {
    throw new AppError('CATEGORY_HAS_ITEMS', 'Cannot delete: remove all item associations first.', 409);
  }

  await repository.softDelete(id);
}

// ── Category Items (associations) ──────────────────────────────────────────

export async function listCategoryItems(categoryId: string): Promise<CategoryItemDTO[]> {
  const category = await repository.findById(categoryId);
  if (!category) {
    throw new AppError('NOT_FOUND', 'Category not found.', 404);
  }

  const rows = await repository.findItemsByCategory(categoryId);
  return rows.map(toItemDTO);
}

export async function addItemToCategory(categoryId: string, dto: CreateCategoryItemDTO): Promise<CategoryItemDTO> {
  const category = await repository.findById(categoryId);
  if (!category) {
    throw new AppError('NOT_FOUND', 'Category not found.', 404);
  }

  const existing = await repository.findAssociation(categoryId, dto.itemId);
  if (existing) {
    throw new AppError('ASSOCIATION_ALREADY_EXISTS', 'This item is already associated with this category.', 409);
  }

  // Validate weight IDs exist
  const [presalesWeight, postsalesWeight] = await Promise.all([
    prisma.weightOption.findUnique({ where: { id: dto.weightPresalesId } }),
    prisma.weightOption.findUnique({ where: { id: dto.weightPostsalesId } }),
  ]);
  if (!presalesWeight) {
    throw new AppError('INVALID_WEIGHT_ID', `Weight ID ${dto.weightPresalesId} does not exist.`, 400);
  }
  if (!postsalesWeight) {
    throw new AppError('INVALID_WEIGHT_ID', `Weight ID ${dto.weightPostsalesId} does not exist.`, 400);
  }

  const created = await repository.createAssociation(categoryId, dto);
  return toItemDTO(created);
}

export async function updateItemWeights(categoryId: string, itemId: string, dto: UpdateCategoryItemDTO): Promise<CategoryItemDTO> {
  const assoc = await repository.findAssociation(categoryId, itemId);
  if (!assoc) {
    throw new AppError('NOT_FOUND', 'Association not found.', 404);
  }

  if (dto.weightPresalesId !== undefined) {
    const w = await prisma.weightOption.findUnique({ where: { id: dto.weightPresalesId } });
    if (!w) throw new AppError('INVALID_WEIGHT_ID', `Weight ID ${dto.weightPresalesId} does not exist.`, 400);
  }
  if (dto.weightPostsalesId !== undefined) {
    const w = await prisma.weightOption.findUnique({ where: { id: dto.weightPostsalesId } });
    if (!w) throw new AppError('INVALID_WEIGHT_ID', `Weight ID ${dto.weightPostsalesId} does not exist.`, 400);
  }

  const updated = await repository.updateWeights(categoryId, itemId, dto);
  return toItemDTO(updated);
}

export async function removeItemFromCategory(categoryId: string, itemId: string): Promise<void> {
  const assoc = await repository.findAssociation(categoryId, itemId);
  if (!assoc) {
    throw new AppError('NOT_FOUND', 'Association not found.', 404);
  }
  await repository.deleteAssociation(categoryId, itemId);
}
