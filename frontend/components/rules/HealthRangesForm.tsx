'use client';

import { useEffect, useState } from 'react';
import { useHealthRanges, useUpdateHealthRanges, useWeights } from '@/hooks/useRules';
import type { HealthRangesGroup } from '@/lib/api/rules';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function HealthRangesForm() {
  const { data: ranges, isLoading: rangesLoading } = useHealthRanges();
  const { data: weights } = useWeights();
  const { mutate, isPending, isSuccess, isError, error, reset } = useUpdateHealthRanges();

  const [local, setLocal] = useState<HealthRangesGroup[]>([]);

  useEffect(() => {
    if (ranges) setLocal(ranges);
  }, [ranges]);

  function getWeightLabel(weightId: number): string {
    return weights?.find((w) => w.id === weightId)?.label ?? `Weight ${weightId}`;
  }

  function updateMin(weightId: number, field: 'onTrack' | 'warning', value: string) {
    reset();
    const num = parseInt(value, 10);
    setLocal((prev) =>
      prev.map((g) =>
        g.weightId === weightId
          ? {
              ...g,
              ranges: {
                ...g.ranges,
                [field]: { ...g.ranges[field], min: isNaN(num) ? 0 : num },
              },
            }
          : g,
      ),
    );
  }

  if (rangesLoading) return <p style={{ color: 'var(--color-text-secondary)' }}>Loading…</p>;

  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
        Health Ranges
      </h2>
      <div className="overflow-x-auto">
        <table className="text-sm w-full max-w-lg">
          <thead>
            <tr style={{ color: 'var(--color-text-secondary)' }}>
              <th className="text-left py-1 pr-4">Weight</th>
              <th className="text-left py-1 pr-4">On Track (min%)</th>
              <th className="text-left py-1">Warning (min%)</th>
            </tr>
          </thead>
          <tbody>
            {local.map((g) => (
              <tr key={g.weightId}>
                <td className="py-1 pr-4" style={{ color: 'var(--color-text-primary)' }}>
                  {getWeightLabel(g.weightId)}
                </td>
                <td className="py-1 pr-4">
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={g.ranges.onTrack.min}
                    onChange={(e) => updateMin(g.weightId, 'onTrack', e.target.value)}
                    className="w-20"
                  />
                </td>
                <td className="py-1">
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={g.ranges.warning.min}
                    onChange={(e) => updateMin(g.weightId, 'warning', e.target.value)}
                    className="w-20"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
        Critical = everything below Warning min.
      </p>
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
      <Button onClick={() => mutate(local)} disabled={isPending || local.length === 0}>
        {isPending ? 'Saving…' : 'Save'}
      </Button>
    </div>
  );
}
