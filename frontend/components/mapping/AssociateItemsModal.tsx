'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { ItemDTO, CategoryItemDTO, WeightOptionDTO, AssociateItemsPayload } from '@/lib/api/mapping';

interface AssociateItemsModalProps {
  open:            boolean;
  onClose:         () => void;
  onSave:          (payload: AssociateItemsPayload) => void;
  categoryName:    string;
  allItems:        ItemDTO[];
  currentItems:    CategoryItemDTO[];
  weightOptions:   WeightOptionDTO[];
  loading?:        boolean;
}

interface ItemSelection {
  checked:          boolean;
  weightPresalesId: number | null;
  weightPostsalesId: number | null;
}

export function AssociateItemsModal({
  open, onClose, onSave, categoryName, allItems, currentItems, weightOptions, loading,
}: AssociateItemsModalProps) {
  const [search, setSearch]     = useState('');
  const [selections, setSelections] = useState<Record<string, ItemSelection>>({});

  useEffect(() => {
    if (!open) return;
    const initial: Record<string, ItemSelection> = {};
    allItems.forEach(item => {
      const existing = currentItems.find(ci => ci.itemId === item.id);
      initial[item.id] = existing
        ? { checked: true, weightPresalesId: existing.weightPresalesId, weightPostsalesId: existing.weightPostsalesId }
        : { checked: false, weightPresalesId: null, weightPostsalesId: null };
    });
    setSelections(initial);
    setSearch('');
  }, [open, allItems, currentItems]);

  function toggleItem(id: string) {
    setSelections(prev => ({
      ...prev,
      [id]: { ...prev[id], checked: !prev[id].checked },
    }));
  }

  function setWeight(id: string, field: 'weightPresalesId' | 'weightPostsalesId', value: number) {
    setSelections(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  }

  function handleSave() {
    const items = Object.entries(selections)
      .filter(([, s]) => s.checked && s.weightPresalesId !== null && s.weightPostsalesId !== null)
      .map(([itemId, s]) => ({
        itemId,
        weightPresalesId: s.weightPresalesId!,
        weightPostsalesId: s.weightPostsalesId!,
      }));
    onSave({ items });
  }

  const canSave = Object.entries(selections)
    .filter(([, s]) => s.checked)
    .every(([, s]) => s.weightPresalesId !== null && s.weightPostsalesId !== null);

  const filtered = allItems.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Associate Items to &quot;{categoryName}&quot;</DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <Input
            placeholder="Search items..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <div className="max-h-80 overflow-y-auto space-y-2">
            {filtered.map(item => {
              const sel = selections[item.id];
              if (!sel) return null;
              return (
                <div key={item.id} className="flex items-center gap-3 py-1">
                  <Checkbox
                    id={`item-${item.id}`}
                    checked={sel.checked}
                    onCheckedChange={() => toggleItem(item.id)}
                  />
                  <Label htmlFor={`item-${item.id}`} className="w-36 truncate">{item.name}</Label>

                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-xs text-muted-foreground">Pre-Sales:</span>
                    <Select
                      value={sel.weightPresalesId?.toString() ?? ''}
                      onValueChange={v => setWeight(item.id, 'weightPresalesId', Number(v))}
                      disabled={!sel.checked}
                    >
                      <SelectTrigger className="w-36 h-8">
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        {weightOptions.map(w => (
                          <SelectItem key={w.id} value={w.id.toString()}>{w.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <span className="text-xs text-muted-foreground">Post-Sales:</span>
                    <Select
                      value={sel.weightPostsalesId?.toString() ?? ''}
                      onValueChange={v => setWeight(item.id, 'weightPostsalesId', Number(v))}
                      disabled={!sel.checked}
                    >
                      <SelectTrigger className="w-36 h-8">
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        {weightOptions.map(w => (
                          <SelectItem key={w.id} value={w.id.toString()}>{w.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button onClick={handleSave} disabled={loading || !canSave}>
            {loading ? 'Saving...' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
