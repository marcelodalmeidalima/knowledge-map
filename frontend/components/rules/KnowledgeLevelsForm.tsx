'use client';

import { useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import {
  useKnowledgeLevels,
  useAddKnowledgeLevel,
  useUpdateKnowledgeLevel,
  useDeleteKnowledgeLevel,
} from '@/hooks/useRules';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Props {
  type: 'tech' | 'business';
}

export function KnowledgeLevelsForm({ type }: Props) {
  const title = type === 'tech' ? 'Tech Knowledge Levels' : 'Business Knowledge Levels';
  const { data: levels = [], isLoading } = useKnowledgeLevels(type);
  const addMutation = useAddKnowledgeLevel(type);
  const updateMutation = useUpdateKnowledgeLevel(type);
  const deleteMutation = useDeleteKnowledgeLevel(type);

  const [newLabel, setNewLabel] = useState('');
  const [editLabels, setEditLabels] = useState<Record<number, string>>({});
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);

  function getLabelFor(id: number, fallback: string): string {
    return editLabels[id] !== undefined ? editLabels[id] : fallback;
  }

  function handleBlurUpdate(id: number, originalLabel: string) {
    const label = getLabelFor(id, originalLabel);
    if (label === originalLabel || label.trim() === '') return;
    setUpdateError(null);
    updateMutation.mutate({ id, label }, {
      onSuccess: () =>
        setEditLabels((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        }),
      onError: (err) => setUpdateError((err as Error)?.message ?? 'Update failed.'),
    });
  }

  function handleDelete(id: number) {
    setDeleteError(null);
    deleteMutation.mutate(id, {
      onError: (err) => setDeleteError((err as Error)?.message ?? 'Delete failed.'),
    });
  }

  function handleAdd() {
    if (newLabel.trim() === '') return;
    addMutation.mutate(newLabel.trim(), {
      onSuccess: () => setNewLabel(''),
    });
  }

  if (isLoading) return <p style={{ color: 'var(--color-text-secondary)' }}>Loading…</p>;

  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
        {title}
      </h2>
      <div className="space-y-2">
        {levels.map((level) => (
          <div key={level.id} className="flex items-center gap-3">
            <span className="w-6 text-sm text-right" style={{ color: 'var(--color-text-secondary)' }}>
              {level.id}
            </span>
            <Input
              value={getLabelFor(level.id, level.label)}
              onChange={(e) => setEditLabels((prev) => ({ ...prev, [level.id]: e.target.value }))}
              onBlur={() => handleBlurUpdate(level.id, level.label)}
              className="max-w-xs"
            />
            <button
              onClick={() => handleDelete(level.id)}
              disabled={deleteMutation.isPending}
              className="text-sm"
              style={{ color: 'var(--color-danger)' }}
              aria-label={`Delete level ${level.id}`}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
      {updateError && (
        <p className="text-sm" style={{ color: 'var(--color-danger)' }}>
          {updateError}
        </p>
      )}
      {deleteError && (
        <p className="text-sm" style={{ color: 'var(--color-danger)' }}>
          {deleteError}
        </p>
      )}
      <div className="flex items-center gap-2">
        <Input
          placeholder="New level label…"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          className="max-w-xs"
        />
        <Button
          variant="outline"
          size="sm"
          onClick={handleAdd}
          disabled={addMutation.isPending || newLabel.trim() === ''}
        >
          <Plus size={14} className="mr-1" />
          Add Level
        </Button>
      </div>
    </div>
  );
}
