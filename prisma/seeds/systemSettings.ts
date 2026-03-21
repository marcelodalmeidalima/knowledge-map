import { PrismaClient } from '@prisma/client';

export async function seedSystemSettings(prisma: PrismaClient): Promise<void> {
  const settings = [
    { key: 'tech_coverage_threshold_id', value: '2' },
    { key: 'business_coverage_threshold_id', value: '2' },
  ];

  for (const s of settings) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }
}
