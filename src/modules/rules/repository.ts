import { prisma } from '@/config/database';
import type { WeightOptionDTO, KnowledgeLevelType, HealthRangeDTO } from './dto';

// ── Weight Options ──────────────────────────────────────────────────────────

export async function findAllWeights(): Promise<WeightOptionDTO[]> {
  return prisma.weightOption.findMany({ orderBy: { id: 'asc' } });
}

export async function updateWeightLabel(id: number, label: string): Promise<WeightOptionDTO> {
  return prisma.weightOption.update({ where: { id }, data: { label } });
}

// ── Knowledge Level Options ─────────────────────────────────────────────────

export async function findAllByType(type: KnowledgeLevelType) {
  return prisma.knowledgeLevelOption.findMany({
    where: { type },
    orderBy: { id: 'asc' },
  });
}

export async function countByType(type: KnowledgeLevelType): Promise<number> {
  return prisma.knowledgeLevelOption.count({ where: { type } });
}

export async function getMaxIdByType(type: KnowledgeLevelType): Promise<number> {
  const result = await prisma.knowledgeLevelOption.aggregate({
    where: { type },
    _max: { id: true },
  });
  return result._max.id ?? -1;
}

export async function createKnowledgeLevel(type: KnowledgeLevelType, label: string) {
  const maxId = await getMaxIdByType(type);
  return prisma.knowledgeLevelOption.create({
    data: { id: maxId + 1, type, label },
  });
}

export async function updateKnowledgeLevel(id: number, type: KnowledgeLevelType, label: string) {
  return prisma.knowledgeLevelOption.update({
    where: { id_type: { id, type } },
    data: { label },
  });
}

export async function deleteKnowledgeLevel(id: number, type: KnowledgeLevelType): Promise<void> {
  await prisma.knowledgeLevelOption.delete({
    where: { id_type: { id, type } },
  });
}

export async function findKnowledgeLevelById(id: number, type: KnowledgeLevelType) {
  return prisma.knowledgeLevelOption.findUnique({
    where: { id_type: { id, type } },
  });
}

// ── System Settings (Thresholds) ────────────────────────────────────────────

export async function getSystemSetting(key: string): Promise<string | null> {
  const setting = await prisma.systemSetting.findUnique({ where: { key } });
  return setting?.value ?? null;
}

export async function updateSystemSetting(key: string, value: string): Promise<void> {
  await prisma.systemSetting.update({ where: { key }, data: { value } });
}

// ── Health Ranges ───────────────────────────────────────────────────────────

export async function findAllHealthRanges(): Promise<HealthRangeDTO[]> {
  const rows = await prisma.healthRange.findMany({ orderBy: [{ weightId: 'asc' }, { level: 'asc' }] });
  return rows.map((r) => ({
    weightId: r.weightId,
    level: r.level as HealthRangeDTO['level'],
    minPercent: r.minPercent,
    maxPercent: r.maxPercent,
  }));
}

export async function updateHealthRanges(
  ranges: Array<{ weightId: number; level: string; minPercent: number | null; maxPercent: number | null }>,
): Promise<void> {
  await prisma.$transaction(
    ranges.map((r) =>
      prisma.healthRange.update({
        where: { weightId_level: { weightId: r.weightId, level: r.level } },
        data: { minPercent: r.minPercent, maxPercent: r.maxPercent },
      }),
    ),
  );
}
