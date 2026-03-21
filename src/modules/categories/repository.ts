import { prisma } from '@/config/database';
import type { CreateCategoryDTO, UpdateCategoryDTO, ListCategoriesQueryDTO, CreateCategoryItemDTO, UpdateCategoryItemDTO } from './dto';

// ── Categories ──────────────────────────────────────────────────────────────

export async function findAll(filters: ListCategoriesQueryDTO) {
  return prisma.category.findMany({
    where: {
      deletedAt: null,
      ...(filters.type ? { type: filters.type } : {}),
      ...(filters.team ? { team: { has: filters.team } } : {}),
    },
    orderBy: { name: 'asc' },
    select: { id: true, name: true, type: true, team: true, createdAt: true },
  });
}

export async function findById(id: string) {
  return prisma.category.findFirst({
    where: { id, deletedAt: null },
  });
}

export async function findByName(name: string) {
  return prisma.category.findFirst({
    where: { name, deletedAt: null },
  });
}

export async function create(dto: CreateCategoryDTO) {
  return prisma.category.create({
    data: { name: dto.name, type: dto.type, team: dto.team },
    select: { id: true, name: true, type: true, team: true, createdAt: true },
  });
}

export async function update(id: string, dto: UpdateCategoryDTO) {
  return prisma.category.update({
    where: { id },
    data:  dto,
    select: { id: true, name: true, type: true, team: true, createdAt: true },
  });
}

export async function softDelete(id: string) {
  return prisma.category.update({
    where: { id },
    data:  { deletedAt: new Date() },
  });
}

export async function countItems(categoryId: string) {
  return prisma.categoryItem.count({ where: { categoryId } });
}

// ── Category Items (associations) ──────────────────────────────────────────

export async function findItemsByCategory(categoryId: string) {
  return prisma.categoryItem.findMany({
    where: { categoryId },
    include: {
      item:            { select: { name: true } },
      weightPresales:  { select: { label: true } },
      weightPostsales: { select: { label: true } },
    },
  });
}

export async function findAssociation(categoryId: string, itemId: string) {
  return prisma.categoryItem.findFirst({ where: { categoryId, itemId } });
}

export async function createAssociation(categoryId: string, dto: CreateCategoryItemDTO) {
  return prisma.categoryItem.create({
    data: {
      categoryId,
      itemId:            dto.itemId,
      weightPresalesId:  dto.weightPresalesId,
      weightPostsalesId: dto.weightPostsalesId,
    },
    include: {
      item:            { select: { name: true } },
      weightPresales:  { select: { label: true } },
      weightPostsales: { select: { label: true } },
    },
  });
}

export async function updateWeights(categoryId: string, itemId: string, dto: UpdateCategoryItemDTO) {
  return prisma.categoryItem.update({
    where: { categoryId_itemId: { categoryId, itemId } },
    data:  dto,
    include: {
      item:            { select: { name: true } },
      weightPresales:  { select: { label: true } },
      weightPostsales: { select: { label: true } },
    },
  });
}

export async function deleteAssociation(categoryId: string, itemId: string) {
  return prisma.categoryItem.delete({
    where: { categoryId_itemId: { categoryId, itemId } },
  });
}
