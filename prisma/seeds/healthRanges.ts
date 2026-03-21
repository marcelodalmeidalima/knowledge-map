import { PrismaClient } from '@prisma/client';

export async function seedHealthRanges(prisma: PrismaClient): Promise<void> {
  const ranges = [
    { weightId: 1, level: 'on_track', minPercent: 40,   maxPercent: 100  },
    { weightId: 1, level: 'warning',  minPercent: 0,    maxPercent: 39   },
    { weightId: 1, level: 'critical', minPercent: null, maxPercent: null  },
    { weightId: 2, level: 'on_track', minPercent: 60,   maxPercent: 100  },
    { weightId: 2, level: 'warning',  minPercent: 40,   maxPercent: 59   },
    { weightId: 2, level: 'critical', minPercent: 0,    maxPercent: 39   },
    { weightId: 3, level: 'on_track', minPercent: 80,   maxPercent: 100  },
    { weightId: 3, level: 'warning',  minPercent: 50,   maxPercent: 79   },
    { weightId: 3, level: 'critical', minPercent: 0,    maxPercent: 49   },
  ];

  for (const r of ranges) {
    await prisma.healthRange.upsert({
      where: { weightId_level: { weightId: r.weightId, level: r.level } },
      update: {},
      create: r,
    });
  }
}
