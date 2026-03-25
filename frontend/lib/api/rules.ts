import type { SuccessResponse } from '@/types/api';

export interface WeightOption {
  id: number;
  label: string;
}

export interface KnowledgeLevel {
  id: number;
  type: 'tech' | 'business';
  label: string;
}

export interface ThresholdData {
  knowledgeLevelId: number;
  knowledgeLevelLabel?: string;
}

export interface HealthRangesGroup {
  weightId: number;
  ranges: {
    onTrack: { min: number; max: number };
    warning: { min: number; max: number };
    critical: { min: number | null; max: number | null };
  };
}

const API = process.env.NEXT_PUBLIC_API_URL;
const authHeaders = (token: string) => ({
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
});

// Weight Labels
export const getWeights = (token: string): Promise<SuccessResponse<WeightOption[]>> =>
  fetch(`${API}/api/rules/weights`, authHeaders(token)).then((r) => r.json());

export const updateWeights = (token: string, weights: WeightOption[]): Promise<SuccessResponse<WeightOption[]>> =>
  fetch(`${API}/api/rules/weights`, {
    method: 'PUT',
    ...authHeaders(token),
    body: JSON.stringify({ weights }),
  }).then((r) => r.json());

// Knowledge Levels
export const getKnowledgeLevels = (token: string, type: 'tech' | 'business'): Promise<SuccessResponse<KnowledgeLevel[]>> =>
  fetch(`${API}/api/rules/knowledge-levels/${type}`, authHeaders(token)).then((r) => r.json());

export const addKnowledgeLevel = (token: string, type: 'tech' | 'business', label: string): Promise<SuccessResponse<KnowledgeLevel>> =>
  fetch(`${API}/api/rules/knowledge-levels/${type}`, {
    method: 'POST',
    ...authHeaders(token),
    body: JSON.stringify({ label }),
  }).then((r) => r.json());

export const updateKnowledgeLevel = (token: string, type: 'tech' | 'business', id: number, label: string): Promise<SuccessResponse<KnowledgeLevel>> =>
  fetch(`${API}/api/rules/knowledge-levels/${type}/${id}`, {
    method: 'PUT',
    ...authHeaders(token),
    body: JSON.stringify({ label }),
  }).then((r) => r.json());

export const deleteKnowledgeLevel = (token: string, type: 'tech' | 'business', id: number): Promise<SuccessResponse<null>> =>
  fetch(`${API}/api/rules/knowledge-levels/${type}/${id}`, {
    method: 'DELETE',
    ...authHeaders(token),
  }).then((r) => r.json());

// Coverage Thresholds
export const getThreshold = (token: string, type: 'tech' | 'business'): Promise<SuccessResponse<ThresholdData>> =>
  fetch(`${API}/api/rules/thresholds/${type}`, authHeaders(token)).then((r) => r.json());

export const updateThreshold = (token: string, type: 'tech' | 'business', knowledgeLevelId: number): Promise<SuccessResponse<ThresholdData>> =>
  fetch(`${API}/api/rules/thresholds/${type}`, {
    method: 'PUT',
    ...authHeaders(token),
    body: JSON.stringify({ knowledgeLevelId }),
  }).then((r) => r.json());

// Health Ranges
export const getHealthRanges = (token: string): Promise<SuccessResponse<HealthRangesGroup[]>> =>
  fetch(`${API}/api/rules/health-ranges`, authHeaders(token)).then((r) => r.json());

export const updateHealthRanges = (token: string, weights: HealthRangesGroup[]): Promise<SuccessResponse<HealthRangesGroup[]>> =>
  fetch(`${API}/api/rules/health-ranges`, {
    method: 'PUT',
    ...authHeaders(token),
    body: JSON.stringify({ weights }),
  }).then((r) => r.json());
