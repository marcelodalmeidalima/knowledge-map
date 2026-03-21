import { prisma } from '@/config/database';
import type { CreateItemDTO, UpdateItemDTO } from './dto';

export async function findAll() {
  return prisma.item.findMany({
    where:   { deletedAt: null },
    orderBy: { name: 'asc' },
    select:  { id: true, name: true, createdAt: true },
  });
}

export async function findById(id: string) {
  return prisma.item.findFirst({
    where: { id, deletedAt: null },
  });
}

export async function findByName(name: string) {
  return prisma.item.findFirst({
    where: { name, deletedAt: null },
  });
}

export async function create(dto: CreateItemDTO) {
  return prisma.item.create({
    data:   { name: dto.name },
    select: { id: true, name: true, createdAt: true },
  });
}

export async function update(id: string, dto: UpdateItemDTO) {
  return prisma.item.update({
    where:  { id },
    data:   dto,
    select: { id: true, name: true, createdAt: true },
  });
}

export async function softDelete(id: string) {
  return prisma.item.update({
    where: { id },
    data:  { deletedAt: new Date() },
  });
}

export async function countAssociations(id: string) {
  return prisma.categoryItem.count({ where: { itemId: id } });
}
