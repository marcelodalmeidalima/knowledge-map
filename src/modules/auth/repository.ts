import { prisma } from '@/config/database';
import type { GoogleProfileDTO } from './dto';

export async function upsertUser(profile: GoogleProfileDTO) {
  const existing = await prisma.user.findUnique({
    where: { googleId: profile.googleId },
  });

  if (existing) {
    // Subsequent login — update name/picture only, never overwrite profile/team/type
    return prisma.user.update({
      where: { googleId: profile.googleId },
      data: {
        name: profile.name,
        picture: profile.picture,
        deletedAt: null, // reactivate if previously soft-deleted
      },
    });
  }

  return prisma.user.create({
    data: {
      googleId: profile.googleId,
      email: profile.email,
      name: profile.name,
      picture: profile.picture,
      profile: 'Frontline',
      team: [],
      type: [],
    },
  });
}

export async function findUserById(id: string) {
  return prisma.user.findFirst({
    where: { id, deletedAt: null },
  });
}
