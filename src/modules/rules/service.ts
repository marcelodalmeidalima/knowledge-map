import { AppError } from '@/shared/errors/AppError';
import {
  UpdateWeightsSchema,
  UpdateWeightsDTO,
  KnowledgeLevelType,
  CreateKnowledgeLevelDTO,
  UpdateKnowledgeLevelDTO,
  UpdateHealthRangesSchema,
  UpdateHealthRangesDTO,
  UpdateThresholdSchema,
  UpdateThresholdDTO,
  ThresholdDTO,
  HealthRangesGroupDTO,
  SYSTEM_SETTING_KEYS,
  KNOWLEDGE_LEVEL_MIN_OPTIONS,
} from './dto';
import * as repo from './repository';

// ── Weight Options ──────────────────────────────────────────────────────────

export async function getWeights() {
  return repo.findAllWeights();
}

export async function updateWeights(body: unknown) {
  const parsed = UpdateWeightsSchema.safeParse(body);
  if (!parsed.success) {
    throw new AppError('VALIDATION_ERROR', 'Weight labels cannot be empty.', 400);
  }
  const dto: UpdateWeightsDTO = parsed.data;

  await Promise.all(dto.weights.map((w) => repo.updateWeightLabel(w.id, w.label)));
  return repo.findAllWeights();
}

// ── Knowledge Level Options ─────────────────────────────────────────────────

export async function getLevels(type: KnowledgeLevelType) {
  return repo.findAllByType(type);
}

export async function addLevel(type: KnowledgeLevelType, dto: CreateKnowledgeLevelDTO) {
  return repo.createKnowledgeLevel(type, dto.label);
}

export async function updateLevel(id: number, type: KnowledgeLevelType, dto: UpdateKnowledgeLevelDTO) {
  const existing = await repo.findKnowledgeLevelById(id, type);
  if (!existing) {
    throw new AppError('NOT_FOUND', `Knowledge level ${id} not found for type '${type}'.`, 404);
  }
  return repo.updateKnowledgeLevel(id, type, dto.label);
}

export async function deleteLevel(id: number, type: KnowledgeLevelType): Promise<void> {
  const count = await repo.countByType(type);
  if (count <= KNOWLEDGE_LEVEL_MIN_OPTIONS) {
    throw new AppError(
      'KNOWLEDGE_LEVEL_MINIMUM_REQUIRED',
      'At least 2 options must remain.',
      400,
    );
  }
  const existing = await repo.findKnowledgeLevelById(id, type);
  if (!existing) {
    throw new AppError('NOT_FOUND', `Knowledge level ${id} not found for type '${type}'.`, 404);
  }
  await repo.deleteKnowledgeLevel(id, type);
}

// ── Coverage Threshold ──────────────────────────────────────────────────────

export async function getThreshold(type: KnowledgeLevelType): Promise<ThresholdDTO> {
  const key =
    type === 'tech'
      ? SYSTEM_SETTING_KEYS.TECH_COVERAGE_THRESHOLD
      : SYSTEM_SETTING_KEYS.BUSINESS_COVERAGE_THRESHOLD;

  const value = await repo.getSystemSetting(key);
  if (value === null) {
    throw new AppError('NOT_FOUND', `Threshold for '${type}' not configured.`, 404);
  }

  const levelId = parseInt(value, 10);
  const level = await repo.findKnowledgeLevelById(levelId, type);
  return { knowledgeLevelId: levelId, knowledgeLevelLabel: level?.label };
}

export async function updateThreshold(type: KnowledgeLevelType, body: unknown): Promise<ThresholdDTO> {
  const parsed = UpdateThresholdSchema.safeParse(body);
  if (!parsed.success) {
    throw new AppError('VALIDATION_ERROR', 'knowledgeLevelId is required.', 400);
  }
  const dto: UpdateThresholdDTO = parsed.data;

  const level = await repo.findKnowledgeLevelById(dto.knowledgeLevelId, type);
  if (!level) {
    throw new AppError(
      'INVALID_KNOWLEDGE_LEVEL_ID',
      `Knowledge level ID ${dto.knowledgeLevelId} does not exist for type '${type}'.`,
      400,
    );
  }

  const key =
    type === 'tech'
      ? SYSTEM_SETTING_KEYS.TECH_COVERAGE_THRESHOLD
      : SYSTEM_SETTING_KEYS.BUSINESS_COVERAGE_THRESHOLD;

  await repo.updateSystemSetting(key, String(dto.knowledgeLevelId));
  return { knowledgeLevelId: dto.knowledgeLevelId, knowledgeLevelLabel: level.label };
}

// ── Health Ranges ───────────────────────────────────────────────────────────

export async function getHealthRanges(): Promise<HealthRangesGroupDTO[]> {
  const rows = await repo.findAllHealthRanges();
  const grouped: Record<number, HealthRangesGroupDTO> = {};

  for (const row of rows) {
    if (!grouped[row.weightId]) {
      grouped[row.weightId] = {
        weightId: row.weightId,
        ranges: {
          onTrack: { min: 0, max: 0 },
          warning: { min: 0, max: 0 },
          critical: { min: null, max: null },
        },
      };
    }
    const g = grouped[row.weightId];
    if (row.level === 'on_track') {
      g.ranges.onTrack = { min: row.minPercent ?? 0, max: row.maxPercent ?? 0 };
    } else if (row.level === 'warning') {
      g.ranges.warning = { min: row.minPercent ?? 0, max: row.maxPercent ?? 0 };
    } else if (row.level === 'critical') {
      g.ranges.critical = { min: row.minPercent, max: row.maxPercent };
    }
  }

  return [1, 2, 3].map((id) => grouped[id]).filter(Boolean);
}

export async function updateHealthRanges(body: unknown): Promise<HealthRangesGroupDTO[]> {
  const parsed = UpdateHealthRangesSchema.safeParse(body);
  if (!parsed.success) {
    throw new AppError('VALIDATION_ERROR', 'Invalid health ranges payload.', 400);
  }
  const dto: UpdateHealthRangesDTO = parsed.data;

  for (const w of dto.weights) {
    validateRangesNoOverlap(w.weightId, w.ranges);
  }

  const flat = dto.weights.flatMap((w) => [
    { weightId: w.weightId, level: 'on_track', minPercent: w.ranges.onTrack.min, maxPercent: w.ranges.onTrack.max },
    { weightId: w.weightId, level: 'warning', minPercent: w.ranges.warning.min, maxPercent: w.ranges.warning.max },
    { weightId: w.weightId, level: 'critical', minPercent: w.ranges.critical.min, maxPercent: w.ranges.critical.max },
  ]);

  await repo.updateHealthRanges(flat);
  return getHealthRanges();
}

function validateRangesNoOverlap(
  weightId: number,
  ranges: UpdateHealthRangesDTO['weights'][number]['ranges'],
): void {
  const { onTrack, warning, critical } = ranges;

  // Collect non-null ranges and check for overlap
  const active: Array<{ label: string; min: number; max: number }> = [
    { label: 'on_track', min: onTrack.min, max: onTrack.max },
    { label: 'warning', min: warning.min, max: warning.max },
  ];
  if (critical.min !== null && critical.max !== null) {
    active.push({ label: 'critical', min: critical.min, max: critical.max });
  }

  // Sort by min and check for overlaps
  active.sort((a, b) => a.min - b.min);
  for (let i = 0; i < active.length - 1; i++) {
    if (active[i].max >= active[i + 1].min) {
      throw new AppError(
        'HEALTH_RANGE_OVERLAP',
        `Ranges for weight ${weightId} overlap between ${active[i].label} and ${active[i + 1].label}.`,
        400,
      );
    }
  }
}
