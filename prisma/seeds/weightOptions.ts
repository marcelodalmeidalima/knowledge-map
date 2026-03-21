import { PrismaClient } from '@prisma/client';

export async function seedWeightOptions(prisma: PrismaClient): Promise<void> {
  const weights = [
    { id: 0, label: 'Not applicable' },
    { id: 1, label: 'Good to have' },
    { id: 2, label: 'Important' },
    { id: 3, label: 'Mandatory' },
  ];

  for (const w of weights) {
    await prisma.weightOption.upsert({
      where: { id: w.id },
      update: {},
      create: w,
    });
  }
}
