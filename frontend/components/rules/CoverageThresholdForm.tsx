'use client';

import { useState, useEffect } from 'react';
import { useKnowledgeLevels, useThreshold, useUpdateThreshold } from '@/hooks/useRules';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';

export function CoverageThresholdForm() {
  const { data: techLevels = [] } = useKnowledgeLevels('tech');
  const { data: businessLevels = [] } = useKnowledgeLevels('business');
  const { data: techThreshold } = useThreshold('tech');
  const { data: businessThreshold } = useThreshold('business');

  const techMutation = useUpdateThreshold('tech');
  const businessMutation = useUpdateThreshold('business');

  const [techId, setTechId] = useState<string>('');
  const [businessId, setBusinessId] = useState<string>('');
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (techThreshold) setTechId(String(techThreshold.knowledgeLevelId));
  }, [techThreshold]);

  useEffect(() => {
    if (businessThreshold) setBusinessId(String(businessThreshold.knowledgeLevelId));
  }, [businessThreshold]);

  function handleSave() {
    if (!techId || !businessId) return;
    setSaved(false);
    setSaveError(null);
    const promises = [
      techMutation.mutateAsync(Number(techId)),
      businessMutation.mutateAsync(Number(businessId)),
    ];
    Promise.all(promises)
      .then(() => setSaved(true))
      .catch((err) => setSaveError((err as Error)?.message ?? 'Save failed.'));
  }

  const isPending = techMutation.isPending || businessMutation.isPending;

  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>
        Coverage Threshold
      </h2>
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <span className="w-24 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Tech
          </span>
          <Select value={techId} onValueChange={(v) => { setSaved(false); setSaveError(null); setTechId(v); }}>
            <SelectTrigger className="w-56">
              <SelectValue placeholder="Select level…" />
            </SelectTrigger>
            <SelectContent>
              {techLevels.map((l) => (
                <SelectItem key={l.id} value={String(l.id)}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-3">
          <span className="w-24 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Business
          </span>
          <Select value={businessId} onValueChange={(v) => { setSaved(false); setSaveError(null); setBusinessId(v); }}>
            <SelectTrigger className="w-56">
              <SelectValue placeholder="Select level…" />
            </SelectTrigger>
            <SelectContent>
              {businessLevels.map((l) => (
                <SelectItem key={l.id} value={String(l.id)}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {saved && (
        <p className="text-sm" style={{ color: 'var(--color-success)' }}>
          Saved successfully.
        </p>
      )}
      {saveError && (
        <p className="text-sm" style={{ color: 'var(--color-danger)' }}>
          {saveError}
        </p>
      )}
      <Button onClick={handleSave} disabled={isPending || !techId || !businessId}>
        {isPending ? 'Saving…' : 'Save'}
      </Button>
    </div>
  );
}
