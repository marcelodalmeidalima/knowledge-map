'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import * as mappingApi from '@/lib/api/mapping';

export function useCategories() {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['categories'],
    queryFn:  () => mappingApi.getCategories(session!.accessToken),
    enabled:  !!session,
    select:   res => res.data,
  });
}

export function useItems() {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['items'],
    queryFn:  () => mappingApi.getItems(session!.accessToken),
    enabled:  !!session,
    select:   res => res.data,
  });
}

export function useCategoryItems(categoryId: string) {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['categories', categoryId, 'items'],
    queryFn:  () => mappingApi.getCategoryItems(session!.accessToken, categoryId),
    enabled:  !!session && !!categoryId,
    select:   res => res.data,
  });
}

export function useWeightOptions() {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['weight-options'],
    queryFn:  () => mappingApi.getWeightOptions(session!.accessToken),
    enabled:  !!session,
    select:   res => res.data,
  });
}

export function useCreateCategory() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<mappingApi.CategoryDTO, 'id' | 'createdAt'>) =>
      mappingApi.createCategory(session!.accessToken, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
  });
}

export function useUpdateCategory() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Omit<mappingApi.CategoryDTO, 'id' | 'createdAt'>> }) =>
      mappingApi.updateCategory(session!.accessToken, id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
  });
}

export function useDeleteCategory() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => mappingApi.deleteCategory(session!.accessToken, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['categories'] }),
  });
}

export function useCreateItem() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string }) => mappingApi.createItem(session!.accessToken, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['items'] }),
  });
}

export function useUpdateItem() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name: string } }) =>
      mappingApi.updateItem(session!.accessToken, id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['items'] }),
  });
}

export function useDeleteItem() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => mappingApi.deleteItem(session!.accessToken, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['items'] }),
  });
}

export function useAssociateItems() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ categoryId, payload }: { categoryId: string; payload: mappingApi.AssociateItemsPayload }) =>
      mappingApi.associateItems(session!.accessToken, categoryId, payload),
    onSuccess: (_data, { categoryId }) =>
      qc.invalidateQueries({ queryKey: ['categories', categoryId, 'items'] }),
  });
}

export function useRemoveItemFromCategory() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ categoryId, itemId }: { categoryId: string; itemId: string }) =>
      mappingApi.removeItemFromCategory(session!.accessToken, categoryId, itemId),
    onSuccess: (_data, { categoryId }) =>
      qc.invalidateQueries({ queryKey: ['categories', categoryId, 'items'] }),
  });
}
