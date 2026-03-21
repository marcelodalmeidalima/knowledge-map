'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CategoryRow } from './CategoryRow';
import { CategoryFormModal } from './CategoryFormModal';
import { useCategories, useItems, useCreateCategory } from '@/hooks/useMapping';

export function CategoriesPanel() {
  const [newOpen, setNewOpen]    = useState(false);
  const { data: categories = [] } = useCategories();
  const { data: allItems = [] }   = useItems();
  const createCategory            = useCreateCategory();

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setNewOpen(true)}>+ New Category</Button>
      </div>

      <div className="divide-y rounded-md border">
        {categories.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">No categories yet.</p>
        )}
        {categories.map(cat => (
          <CategoryRow key={cat.id} category={cat} allItems={allItems} />
        ))}
      </div>

      <CategoryFormModal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        loading={createCategory.isPending}
        onSave={data => {
          createCategory.mutate(data, { onSuccess: () => setNewOpen(false) });
        }}
      />
    </div>
  );
}
