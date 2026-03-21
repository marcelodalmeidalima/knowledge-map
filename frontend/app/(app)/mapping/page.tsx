import { AuthGuard } from '@/components/auth/AuthGuard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CategoriesPanel } from '@/components/mapping/CategoriesPanel';
import { ItemsPanel } from '@/components/mapping/ItemsPanel';

export default function MappingPage() {
  return (
    <AuthGuard
      allowedProfiles={['Leadership', 'Admin']}
      fallback={
        <div className="flex items-center justify-center h-full">
          <p style={{ color: 'var(--color-text-secondary)' }}>
            You do not have permission to access this page.
          </p>
        </div>
      }
    >
      <div className="space-y-4">
        <h1 className="text-xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
          Mapping Configuration
        </h1>

        <Tabs defaultValue="categories">
          <TabsList>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="items">Items</TabsTrigger>
          </TabsList>

          <TabsContent value="categories" className="mt-4">
            <CategoriesPanel />
          </TabsContent>

          <TabsContent value="items" className="mt-4">
            <ItemsPanel />
          </TabsContent>
        </Tabs>
      </div>
    </AuthGuard>
  );
}
