'use client';

import { useState } from 'react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AssociateItemsModal } from './AssociateItemsModal';
import { CategoryFormModal } from './CategoryFormModal';
import {
  useCategoryItems,
  useDeleteCategory,
  useUpdateCategory,
  useAssociateItems,
  useRemoveItemFromCategory,
  useWeightOptions,
} from '@/hooks/useMapping';
import type { CategoryDTO, ItemDTO } from '@/lib/api/mapping';

interface CategoryRowProps {
  category: CategoryDTO;
  allItems: ItemDTO[];
}

export function CategoryRow({ category, allItems }: CategoryRowProps) {
  const [open, setOpen]           = useState(false);
  const [editOpen, setEditOpen]   = useState(false);
  const [assocOpen, setAssocOpen] = useState(false);

  const { data: catItems = [] }      = useCategoryItems(open ? category.id : '');
  const { data: weightOptions = [] } = useWeightOptions();

  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const associateItems = useAssociateItems();
  const removeItem     = useRemoveItemFromCategory();

  function handleDelete() {
    deleteCategory.mutate(category.id, {
      onError: (err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('CATEGORY_HAS_ITEMS') || msg.includes('409')) {
          alert('Remove all item associations before deleting this category.');
        }
      },
    });
  }

  return (
    <>
      <Collapsible open={open} onOpenChange={setOpen}>
        <div className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-muted/40">
          <CollapsibleTrigger asChild>
            <button className="flex items-center gap-2 text-left flex-1">
              <span className="text-sm">{open ? '▼' : '▶'}</span>
              <span className="font-medium text-sm">{category.name}</span>
              <Badge variant="outline" className="text-xs capitalize">{category.type}</Badge>
              {category.team.map(t => (
                <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
              ))}
            </button>
          </CollapsibleTrigger>

          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={() => setEditOpen(true)}>✏</Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              disabled={deleteCategory.isPending}
            >
              🗑
            </Button>
          </div>
        </div>

        <CollapsibleContent>
          <div className="ml-6 mb-2 space-y-1">
            {catItems.map(ci => (
              <div key={ci.itemId} className="flex items-center justify-between text-sm py-1 px-2 rounded bg-muted/20">
                <span>{ci.itemName}</span>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Pre-Sales: {weightOptions.find(w => w.id === ci.weightPresalesId)?.label ?? ci.weightPresalesId}</span>
                  <span>Post-Sales: {weightOptions.find(w => w.id === ci.weightPostsalesId)?.label ?? ci.weightPostsalesId}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 text-xs"
                    onClick={() => removeItem.mutate({ categoryId: category.id, itemId: ci.itemId })}
                  >
                    remove
                  </Button>
                </div>
              </div>
            ))}
            <Button variant="outline" size="sm" className="mt-1" onClick={() => setAssocOpen(true)}>
              + Associate Items
            </Button>
          </div>
        </CollapsibleContent>
      </Collapsible>

      <CategoryFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initial={category}
        loading={updateCategory.isPending}
        onSave={data => {
          updateCategory.mutate(
            { id: category.id, data },
            { onSuccess: () => setEditOpen(false) }
          );
        }}
      />

      <AssociateItemsModal
        open={assocOpen}
        onClose={() => setAssocOpen(false)}
        categoryName={category.name}
        allItems={allItems}
        currentItems={catItems}
        weightOptions={weightOptions}
        loading={associateItems.isPending}
        onSave={payload => {
          associateItems.mutate(
            { categoryId: category.id, payload },
            { onSuccess: () => setAssocOpen(false) }
          );
        }}
      />
    </>
  );
}
