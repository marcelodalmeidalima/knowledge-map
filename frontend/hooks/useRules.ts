'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import * as rulesApi from '@/lib/api/rules';

// Weight Labels
export function useWeights() {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['rules', 'weights'],
    queryFn: () => rulesApi.getWeights(session!.accessToken),
    enabled: !!session,
    select: (res) => res.data,
  });
}

export function useUpdateWeights() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (weights: rulesApi.WeightOption[]) =>
      rulesApi.updateWeights(session!.accessToken, weights),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rules', 'weights'] }),
  });
}

// Knowledge Levels
export function useKnowledgeLevels(type: 'tech' | 'business') {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['rules', 'knowledge-levels', type],
    queryFn: () => rulesApi.getKnowledgeLevels(session!.accessToken, type),
    enabled: !!session,
    select: (res) => res.data,
  });
}

export function useAddKnowledgeLevel(type: 'tech' | 'business') {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (label: string) =>
      rulesApi.addKnowledgeLevel(session!.accessToken, type, label),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rules', 'knowledge-levels', type] }),
  });
}

export function useUpdateKnowledgeLevel(type: 'tech' | 'business') {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, label }: { id: number; label: string }) =>
      rulesApi.updateKnowledgeLevel(session!.accessToken, type, id, label),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rules', 'knowledge-levels', type] }),
  });
}

export function useDeleteKnowledgeLevel(type: 'tech' | 'business') {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      rulesApi.deleteKnowledgeLevel(session!.accessToken, type, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rules', 'knowledge-levels', type] }),
  });
}

// Coverage Thresholds
export function useThreshold(type: 'tech' | 'business') {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['rules', 'thresholds', type],
    queryFn: () => rulesApi.getThreshold(session!.accessToken, type),
    enabled: !!session,
    select: (res) => res.data,
  });
}

export function useUpdateThreshold(type: 'tech' | 'business') {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (knowledgeLevelId: number) =>
      rulesApi.updateThreshold(session!.accessToken, type, knowledgeLevelId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rules', 'thresholds', type] }),
  });
}

// Health Ranges
export function useHealthRanges() {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['rules', 'health-ranges'],
    queryFn: () => rulesApi.getHealthRanges(session!.accessToken),
    enabled: !!session,
    select: (res) => res.data,
  });
}

export function useUpdateHealthRanges() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (weights: rulesApi.HealthRangesGroup[]) =>
      rulesApi.updateHealthRanges(session!.accessToken, weights),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rules', 'health-ranges'] }),
  });
}
