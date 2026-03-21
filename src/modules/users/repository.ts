import { prisma } from '@/config/database';
import type { UpdateUserDTO } from './dto';

export async function findAll(page: number, limit: number) {
  const offset = (page - 1) * limit;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where:   { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      skip:    offset,
      take:    limit,
      select: {
        id:        true,
        name:      true,
        email:     true,
        picture:   true,
        profile:   true,
        team:      true,
        type:      true,
        createdAt: true,
      },
    }),
    prisma.user.count({ where: { deletedAt: null } }),
  ]);

  return { users, total };
}

export async function findById(id: string) {
  return prisma.user.findFirst({
    where: { id, deletedAt: null },
  });
}

export async function countAdmins() {
  return prisma.user.count({
    where: { profile: 'Admin', deletedAt: null },
  });
}

export async function updateUserAttributes(id: string, dto: UpdateUserDTO) {
  return prisma.user.update({
    where: { id },
    data:  dto,
    select: {
      id:      true,
      profile: true,
      team:    true,
      type:    true,
    },
  });
}
