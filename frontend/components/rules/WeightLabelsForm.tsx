'use client';

import { useEffect, useState } from 'react';
import { useWeights, useUpdateWeights } from '@/hooks/useRules';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function WeightLabelsForm() {
  const { data: weights, isLoading } = useWeights();
  const { mutate, isPending, isSuccess, isError, error, reset } = useUpdateWeights();
  const [labels, setLabels] = useState<{ id: number; label: string }[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (weights) setLabels(weights.map((w) => ({ id: w.id, label: w.label })));
  }, [weights]);

  function handleSave() {
    setValidationError(null);
    const empty = labels.find((l) => l.label.trim() === '');
    if (empty) {
      setValidationError('Label cannot be empty.');
      return;
    }
    mutate(labels);
  }

  if (isLoading) return <p style={{ color: 'var(--color-text-secondary)' }}>Loading…</p>;

  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
        Weight Labels
      </h2>
      <div className="space-y-2">
        {labels.map((w) => (
          <div key={w.id} className="flex items-center gap-3">
            <span className="w-6 text-sm text-right" style={{ color: 'var(--color-text-secondary)' }}>
              {w.id}
            </span>
            <Input
              value={w.label}
              onChange={(e) => {
                reset();
                setLabels((prev) =>
                  prev.map((item) => (item.id === w.id ? { ...item, label: e.target.value } : item)),
                );
              }}
              className="max-w-xs"
            />
          </div>
        ))}
      </div>
      {validationError && (
        <p className="text-sm" style={{ color: 'var(--color-danger)' }}>
          {validationError}
        </p>
      )}
      {isError && (
        <p className="text-sm" style={{ color: 'var(--color-danger)' }}>
          {(error as Error)?.message ?? 'Save failed.'}
        </p>
      )}
      {isSuccess && (
        <p className="text-sm" style={{ color: 'var(--color-success)' }}>
          Saved successfully.
        </p>
      )}
      <Button onClick={handleSave} disabled={isPending}>
        {isPending ? 'Saving…' : 'Save'}
      </Button>
    </div>
  );
}
