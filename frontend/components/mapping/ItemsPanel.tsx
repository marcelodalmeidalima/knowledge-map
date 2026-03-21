'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useItems, useCreateItem, useUpdateItem, useDeleteItem } from '@/hooks/useMapping';
import type { ItemDTO } from '@/lib/api/mapping';

export function ItemsPanel() {
  const { data: items = [] } = useItems();
  const createItem           = useCreateItem();
  const updateItem           = useUpdateItem();
  const deleteItem           = useDeleteItem();

  const [newOpen, setNewOpen]   = useState(false);
  const [newName, setNewName]   = useState('');
  const [editing, setEditing]   = useState<ItemDTO | null>(null);
  const [editName, setEditName] = useState('');

  function handleCreate() {
    if (!newName.trim()) return;
    createItem.mutate({ name: newName.trim() }, {
      onSuccess: () => { setNewOpen(false); setNewName(''); },
    });
  }

  function openEdit(item: ItemDTO) {
    setEditing(item);
    setEditName(item.name);
  }

  function handleUpdate() {
    if (!editing || !editName.trim()) return;
    updateItem.mutate(
      { id: editing.id, data: { name: editName.trim() } },
      { onSuccess: () => setEditing(null) }
    );
  }

  function handleDelete(item: ItemDTO) {
    deleteItem.mutate(item.id, {
      onError: (err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('ITEM_HAS_ASSOCIATIONS') || msg.includes('409')) {
          alert('Remove all category associations before deleting this item.');
        }
      },
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setNewOpen(true)}>+ New Item</Button>
      </div>

      <div className="divide-y rounded-md border">
        {items.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">No items yet.</p>
        )}
        {items.map(item => (
          <div key={item.id} className="flex items-center justify-between px-3 py-2">
            <span className="text-sm">{item.name}</span>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={() => openEdit(item)}>✏</Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(item)}
                disabled={deleteItem.isPending}
              >
                🗑
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={newOpen} onOpenChange={v => !v && setNewOpen(false)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>New Item</DialogTitle></DialogHeader>
          <div className="py-2 space-y-1">
            <Label htmlFor="new-item-name">Name *</Label>
            <Input
              id="new-item-name"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Item name"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={createItem.isPending || !newName.trim()}>
              {createItem.isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={v => !v && setEditing(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Edit Item</DialogTitle></DialogHeader>
          <div className="py-2 space-y-1">
            <Label htmlFor="edit-item-name">Name *</Label>
            <Input
              id="edit-item-name"
              value={editName}
              onChange={e => setEditName(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={handleUpdate} disabled={updateItem.isPending || !editName.trim()}>
              {updateItem.isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
