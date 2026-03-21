import { PrismaClient } from '@prisma/client';

export async function seedKnowledgeLevelOptions(prisma: PrismaClient): Promise<void> {
  const techLevels = [
    { id: 0, type: 'tech', label: 'No knowledge' },
    { id: 1, type: 'tech', label: 'Know the theory' },
    { id: 2, type: 'tech', label: 'Limited practice' },
    { id: 3, type: 'tech', label: 'Extensive practice' },
    { id: 4, type: 'tech', label: 'Mastered the subject' },
  ];

  const businessLevels = [
    { id: 0, type: 'business', label: 'No knowledge' },
    { id: 1, type: 'business', label: 'Limited knowledge' },
    { id: 2, type: 'business', label: 'Good knowledge' },
    { id: 3, type: 'business', label: 'Able to present/teach' },
    { id: 4, type: 'business', label: 'Have presented/taught' },
  ];

  for (const level of [...techLevels, ...businessLevels]) {
    await prisma.knowledgeLevelOption.upsert({
      where: { id_type: { id: level.id, type: level.type } },
      update: {},
      create: level,
    });
  }
}
