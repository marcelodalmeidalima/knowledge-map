import { z } from 'zod';

// ── Weight Options ──────────────────────────────────────────────────────────

export interface WeightOptionDTO {
  id: number;
  label: string;
}

export const UpdateWeightsSchema = z.object({
  weights: z
    .array(
      z.object({
        id: z.number().int().min(0).max(3),
        label: z.string().min(1),
      }),
    )
    .length(4),
});
export type UpdateWeightsDTO = z.infer<typeof UpdateWeightsSchema>;

// ── Knowledge Level Options ─────────────────────────────────────────────────

export interface KnowledgeLevelDTO {
  id: number;
  type: 'tech' | 'business';
  label: string;
}

export const CreateKnowledgeLevelSchema = z.object({
  label: z.string().min(1),
});
export type CreateKnowledgeLevelDTO = z.infer<typeof CreateKnowledgeLevelSchema>;

export const UpdateKnowledgeLevelSchema = z.object({
  label: z.string().min(1),
});
export type UpdateKnowledgeLevelDTO = z.infer<typeof UpdateKnowledgeLevelSchema>;

export const KnowledgeLevelTypeSchema = z.enum(['tech', 'business']);
export type KnowledgeLevelType = z.infer<typeof KnowledgeLevelTypeSchema>;

// ── Coverage Threshold ──────────────────────────────────────────────────────

export interface ThresholdDTO {
  knowledgeLevelId: number;
  knowledgeLevelLabel?: string;
}

export const UpdateThresholdSchema = z.object({
  knowledgeLevelId: z.number().int().min(0),
});
export type UpdateThresholdDTO = z.infer<typeof UpdateThresholdSchema>;

// ── Health Ranges ───────────────────────────────────────────────────────────

export type HealthLevel = 'on_track' | 'warning' | 'critical';

export interface HealthRangeDTO {
  weightId: number;
  level: HealthLevel;
  minPercent: number | null;
  maxPercent: number | null;
}

export interface HealthRangesGroupDTO {
  weightId: number;
  ranges: {
    onTrack: { min: number; max: number };
    warning: { min: number; max: number };
    critical: { min: number | null; max: number | null };
  };
}

export const UpdateHealthRangesSchema = z.object({
  weights: z
    .array(
      z.object({
        weightId: z.number().int().min(1).max(3),
        ranges: z.object({
          onTrack: z.object({
            min: z.number().min(0).max(100),
            max: z.number().min(0).max(100),
          }),
          warning: z.object({
            min: z.number().min(0).max(100),
            max: z.number().min(0).max(100),
          }),
          critical: z.object({
            min: z.number().min(0).max(100).nullable(),
            max: z.number().min(0).max(100).nullable(),
          }),
        }),
      }),
    )
    .length(3),
});
export type UpdateHealthRangesDTO = z.infer<typeof UpdateHealthRangesSchema>;

// ── Constants ───────────────────────────────────────────────────────────────

export const SYSTEM_SETTING_KEYS = {
  TECH_COVERAGE_THRESHOLD: 'tech_coverage_threshold_id',
  BUSINESS_COVERAGE_THRESHOLD: 'business_coverage_threshold_id',
} as const;

export const KNOWLEDGE_LEVEL_MIN_OPTIONS = 2;
