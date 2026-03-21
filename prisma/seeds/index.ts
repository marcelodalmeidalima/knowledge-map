import { PrismaClient } from '@prisma/client';
import { seedWeightOptions } from './weightOptions';
import { seedKnowledgeLevelOptions } from './knowledgeLevelOptions';
import { seedSystemSettings } from './systemSettings';
import { seedHealthRanges } from './healthRanges';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  await seedWeightOptions(prisma);
  await seedKnowledgeLevelOptions(prisma);
  await seedSystemSettings(prisma);
  await seedHealthRanges(prisma);
  console.log('Seeds applied successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
