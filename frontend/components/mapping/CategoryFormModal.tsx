'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import type { CategoryDTO } from '@/lib/api/mapping';

interface CategoryFormModalProps {
  open:     boolean;
  onClose:  () => void;
  onSave:   (data: Omit<CategoryDTO, 'id' | 'createdAt'>) => void;
  initial?: CategoryDTO | null;
  loading?: boolean;
}

export function CategoryFormModal({ open, onClose, onSave, initial, loading }: CategoryFormModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<'tech' | 'business'>('tech');
  const [team, setTeam] = useState<('Pre-Sales' | 'Post-Sales')[]>([]);

  useEffect(() => {
    if (initial) {
      setName(initial.name);
      setType(initial.type);
      setTeam(initial.team);
    } else {
      setName('');
      setType('tech');
      setTeam([]);
    }
  }, [initial, open]);

  function toggleTeam(value: 'Pre-Sales' | 'Post-Sales') {
    setTeam(prev =>
      prev.includes(value) ? prev.filter(t => t !== value) : [...prev, value]
    );
  }

  function handleSave() {
    if (!name.trim() || team.length === 0) return;
    onSave({ name: name.trim(), type, team });
  }

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{initial ? 'Edit Category' : 'New Category'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1">
            <Label htmlFor="cat-name">Name *</Label>
            <Input
              id="cat-name"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Category name"
            />
          </div>

          <div className="space-y-2">
            <Label>Type *</Label>
            <RadioGroup value={type} onValueChange={v => setType(v as 'tech' | 'business')} className="flex gap-4">
              <div className="flex items-center gap-2">
                <RadioGroupItem value="tech" id="type-tech" />
                <Label htmlFor="type-tech">Tech</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="business" id="type-business" />
                <Label htmlFor="type-business">Business</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label>Team *</Label>
            <div className="flex gap-4">
              {(['Pre-Sales', 'Post-Sales'] as const).map(t => (
                <div key={t} className="flex items-center gap-2">
                  <Checkbox
                    id={`team-${t}`}
                    checked={team.includes(t)}
                    onCheckedChange={() => toggleTeam(t)}
                  />
                  <Label htmlFor={`team-${t}`}>{t}</Label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button onClick={handleSave} disabled={loading || !name.trim() || team.length === 0}>
            {loading ? 'Saving...' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
