
# MODELO DE DOCUMENTAÇÃO — REFINAMENTO TÉCNICO (FRONTEND)

---

## 0. Metadados

| Campo         | Valor                              |
| ------------- | ---------------------------------- |
| Projeto       | Knowledge Map                      |
| Autor         | IA — gerado via Prompt-003         |
| Data          | 2026-03-20                         |
| Versão do doc | v1.0                               |
| Branch alvo   | develop                            |

> **Nota:** Este documento cobre os dashboards Pre-Sales (`/dashboard/presales`) e Post-Sales (`/dashboard/postsales`). A lógica de componentes é compartilhada — apenas o `team` e os endpoints diferem.

---

## 1. Identificação de Modificações

* **Página/Rota:** [x] Nova — `app/(app)/dashboard/presales/page.tsx` e `app/(app)/dashboard/postsales/page.tsx`
* **Componente:** [x] Nova — `DashboardPage`, `CoverageBarChart`, `CategoryFilter`
* **API Integration:** [x] Nova — `GET /api/dashboard/{presales|postsales}/categories`, `items`, `filters`
* **Estado global:** [ ] N/S — filtro de categoria em estado local da página

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Duas páginas de dashboard (Pre-Sales e Post-Sales) com layout idêntico, parametrizadas por `team`
2. Cada página tem duas abas: **Tech** e **Business**
3. Em cada aba: filtro Category (combobox) + dois gráficos de barras verticais empilhados
4. **Gráfico 1 — Categories**: barras por categoria, cor baseada em health (on_track/warning/critical)
5. **Gráfico 2 — Items**: barras por item, cor baseada em health, com filtro aplicado
6. Filtro "Category": combobox com "All" + lista de categorias; filtra ambos os gráficos simultaneamente
7. Acesso restrito ao time correspondente: Pre-Sales Dashboard exige `user.team.includes('Pre-Sales')`

### 2.2 Não inclui

1. Dados em tempo real / WebSocket — dados carregam ao abrir a página
2. Export de gráficos — não especificado no negócio
3. Drill-down de barras — não especificado

---

## 3. Layout da Página

```
/dashboard/presales
├── Título: "Pre-Sales Dashboard"
├── Tabs: [Tech] [Business]
│
└── Aba "Tech"
    ├── Filter: Category [All categories    ▼]
    │
    ├── ─── Categories ──────────────────────────────────
    │   [Bar chart: eixo X = categorias, eixo Y = % 0-100]
    │   [Cada barra colorida: verde/amarelo/vermelho]
    │
    └── ─── Items ───────────────────────────────────────
        [Bar chart: eixo X = itens, eixo Y = % 0-100]
        [Cada barra colorida por health do peso do item]
```

---

## 4. Integração com a API

### 4.1 Funções de fetch (`lib/api/dashboard.ts`)

```typescript
import { SuccessResponse } from '@/types/api';

export type DashboardTeam = 'presales' | 'postsales';
export type DashboardType = 'tech' | 'business';
export type HealthColor   = '#34A853' | '#FBBC04' | '#EA4335';

export interface CategoryCoverageDTO {
  categoryId:      string;
  categoryName:    string;
  coveragePercent: number;
  healthLevel:     'on_track' | 'warning' | 'critical';
  color:           HealthColor;
  avgWeightId:     number;
}

export interface ItemCoverageDTO {
  itemId:          string;
  itemName:        string;
  categoryId:      string;
  categoryName:    string;
  coveragePercent: number;
  healthLevel:     'on_track' | 'warning' | 'critical';
  color:           HealthColor;
  weightId:        number;
}

export interface FilterCategoryDTO {
  id:   string;
  name: string;
}

const API  = process.env.NEXT_PUBLIC_API_URL;
const auth = (token: string) => ({
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
});

export const getDashboardCategories = (
  token: string,
  team: DashboardTeam,
  type: DashboardType,
  categoryId?: string,
) => {
  const params = new URLSearchParams({ type });
  if (categoryId) params.set('categoryId', categoryId);
  return fetch(`${API}/api/dashboard/${team}/categories?${params}`, auth(token))
    .then(r => r.json() as Promise<SuccessResponse<CategoryCoverageDTO[]>>);
};

export const getDashboardItems = (
  token: string,
  team: DashboardTeam,
  type: DashboardType,
  categoryId?: string,
) => {
  const params = new URLSearchParams({ type });
  if (categoryId) params.set('categoryId', categoryId);
  return fetch(`${API}/api/dashboard/${team}/items?${params}`, auth(token))
    .then(r => r.json() as Promise<SuccessResponse<ItemCoverageDTO[]>>);
};

export const getDashboardFilters = (
  token: string,
  team: DashboardTeam,
  type: DashboardType,
) =>
  fetch(`${API}/api/dashboard/${team}/filters?type=${type}`, auth(token))
    .then(r => r.json() as Promise<SuccessResponse<FilterCategoryDTO[]>>);
```

### 4.2 Custom Hooks

```typescript
// hooks/useDashboard.ts
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import * as dashboardApi from '@/lib/api/dashboard';

export function useDashboardCategories(
  team: dashboardApi.DashboardTeam,
  type: dashboardApi.DashboardType,
  categoryId?: string,
) {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['dashboard', team, type, 'categories', categoryId ?? 'all'],
    queryFn:  () => dashboardApi.getDashboardCategories(session!.accessToken, team, type, categoryId),
    enabled:  !!session,
    select:   res => res.data,
  });
}

export function useDashboardItems(
  team: dashboardApi.DashboardTeam,
  type: dashboardApi.DashboardType,
  categoryId?: string,
) {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['dashboard', team, type, 'items', categoryId ?? 'all'],
    queryFn:  () => dashboardApi.getDashboardItems(session!.accessToken, team, type, categoryId),
    enabled:  !!session,
    select:   res => res.data,
  });
}

export function useDashboardFilters(
  team: dashboardApi.DashboardTeam,
  type: dashboardApi.DashboardType,
) {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['dashboard', team, type, 'filters'],
    queryFn:  () => dashboardApi.getDashboardFilters(session!.accessToken, team, type),
    enabled:  !!session,
    select:   res => res.data,
  });
}
```

---

## 5. Componentes

### 5.1 CoverageBarChart

```typescript
// components/dashboard/CoverageBarChart.tsx
'use client';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer
} from 'recharts';

interface ChartDataItem {
  name:    string; // label do eixo X (categoria ou item)
  value:   number; // coveragePercent (0-100)
  color:   string; // '#34A853' | '#FBBC04' | '#EA4335'
}

interface CoverageBarChartProps {
  data:    ChartDataItem[];
  title:   string;
  isLoading?: boolean;
}

export function CoverageBarChart({ data, title, isLoading }: CoverageBarChartProps) {
  if (isLoading) return <div className="h-[300px] animate-pulse bg-[var(--color-border)] rounded-md" />;

  return (
    <div className="bg-[var(--color-bg-card)] rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
            angle={-45}
            textAnchor="end"
            interval={0}
          />
          <YAxis
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: 11, fill: 'var(--color-text-secondary)' }}
            ticks={[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]}
          />
          <Tooltip
            formatter={(value: number) => [`${value.toFixed(1)}%`, 'Coverage']}
            contentStyle={{
              background: 'var(--color-bg-card)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
            }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

### 5.2 CategoryFilter

```typescript
// components/dashboard/CategoryFilter.tsx
'use client';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { FilterCategoryDTO } from '@/lib/api/dashboard';

interface CategoryFilterProps {
  categories: FilterCategoryDTO[];
  value:      string;        // '' = All
  onChange:   (id: string) => void;
}

export function CategoryFilter({ categories, value, onChange }: CategoryFilterProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-[var(--color-text-secondary)]">Category:</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-[220px]">
          <SelectValue placeholder="All categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">All categories</SelectItem>
          {categories.map(cat => (
            <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
```

### 5.3 DashboardTabContent (componente compartilhado)

```typescript
// components/dashboard/DashboardTabContent.tsx
'use client';
import { useState } from 'react';
import { CategoryFilter }  from './CategoryFilter';
import { CoverageBarChart } from './CoverageBarChart';
import { useDashboardCategories, useDashboardItems, useDashboardFilters } from '@/hooks/useDashboard';
import { DashboardTeam, DashboardType } from '@/lib/api/dashboard';

interface DashboardTabContentProps {
  team: DashboardTeam;
  type: DashboardType;
}

export function DashboardTabContent({ team, type }: DashboardTabContentProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  const { data: filters,    isLoading: filtersLoading }    = useDashboardFilters(team, type);
  const { data: categories, isLoading: categoriesLoading } = useDashboardCategories(team, type, selectedCategory || undefined);
  const { data: items,      isLoading: itemsLoading }      = useDashboardItems(team, type, selectedCategory || undefined);

  const categoryChartData = categories?.map(c => ({
    name:  c.categoryName,
    value: c.coveragePercent,
    color: c.color,
  })) ?? [];

  const itemChartData = items?.map(i => ({
    name:  i.itemName,
    value: i.coveragePercent,
    color: i.color,
  })) ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <CategoryFilter
          categories={filters ?? []}
          value={selectedCategory}
          onChange={setSelectedCategory}
        />
      </div>

      <CoverageBarChart
        title="Categories"
        data={categoryChartData}
        isLoading={categoriesLoading}
      />

      <CoverageBarChart
        title="Items"
        data={itemChartData}
        isLoading={itemsLoading}
      />
    </div>
  );
}
```

---

## 6. Páginas

### 6.1 Pre-Sales Dashboard

```typescript
// app/(app)/dashboard/presales/page.tsx
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { DashboardTabContent } from '@/components/dashboard/DashboardTabContent';
import { AuthGuard } from '@/components/auth/AuthGuard';

export default function PreSalesDashboardPage() {
  return (
    <AuthGuard allowedProfiles={['Frontline', 'Leadership', 'Admin']} requireTeam="Pre-Sales">
      <div className="flex flex-col gap-6">
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">
          Pre-Sales Dashboard
        </h1>
        <Tabs defaultValue="tech">
          <TabsList>
            <TabsTrigger value="tech">Tech</TabsTrigger>
            <TabsTrigger value="business">Business</TabsTrigger>
          </TabsList>
          <TabsContent value="tech">
            <DashboardTabContent team="presales" type="tech" />
          </TabsContent>
          <TabsContent value="business">
            <DashboardTabContent team="presales" type="business" />
          </TabsContent>
        </Tabs>
      </div>
    </AuthGuard>
  );
}
```

### 6.2 Post-Sales Dashboard

```typescript
// app/(app)/dashboard/postsales/page.tsx — idêntico, trocando team="postsales" e título
```

---

## 7. Extensão do AuthGuard para requireTeam

```typescript
// components/auth/AuthGuard.tsx — adição de prop requireTeam
interface AuthGuardProps {
  allowedProfiles: Profile[];
  requireTeam?:    Team;   // novo: valida que user.team inclui este time
  children:        React.ReactNode;
  fallback?:       React.ReactNode;
}

export function AuthGuard({ allowedProfiles, requireTeam, children, fallback }: AuthGuardProps) {
  const user = useCurrentUser();
  const hasProfile = user && allowedProfiles.includes(user.profile);
  const hasTeam    = !requireTeam || user?.team.includes(requireTeam);

  if (!user || !hasProfile || !hasTeam) {
    return fallback ?? (
      <div className="flex items-center justify-center h-full text-[var(--color-text-secondary)]">
        You do not have permission to access this page.
      </div>
    );
  }
  return <>{children}</>;
}
```

---

## 8. Passos de Implementação

1. Instalar Recharts: `npm install recharts`.
2. Criar `lib/api/dashboard.ts` (Seção 4.1).
3. Criar `hooks/useDashboard.ts` (Seção 4.2).
4. Criar `components/dashboard/CoverageBarChart.tsx` (Seção 5.1).
5. Criar `components/dashboard/CategoryFilter.tsx` (Seção 5.2).
6. Criar `components/dashboard/DashboardTabContent.tsx` (Seção 5.3).
7. Atualizar `components/auth/AuthGuard.tsx` com prop `requireTeam` (Seção 7).
8. Criar `app/(app)/dashboard/presales/page.tsx` (Seção 6.1).
9. Criar `app/(app)/dashboard/postsales/page.tsx` (Seção 6.2).

---

## 9. Informações Úteis

### 9.1 Componentes shadcn/ui e bibliotecas utilizados

| Componente/Lib   | Uso                                          |
|------------------|----------------------------------------------|
| `Tabs`           | Alternância Tech/Business                   |
| `Select`         | Filtro de categoria                          |
| `recharts`       | BarChart com Cell para colorização por barra |

### 9.2 Observações Técnicas

- As cores das barras (`#34A853`, `#FBBC04`, `#EA4335`) vêm diretamente da API no campo `color`. O frontend não recalcula health — apenas renderiza.
- Quando `selectedCategory` é vazio, envia request sem o parâmetro `categoryId` (= All).
- Ao mudar a aba (Tech → Business), o filtro de categoria é resetado para "All" (`setSelectedCategory('')`).
- Ao mudar o filtro, ambos os gráficos (categories e items) são atualizados automaticamente porque os `queryKey` incluem `categoryId`.
- Gráfico de categorias com muitas barras: labels girados 45° para evitar sobreposição.
- Gráfico de itens pode ter muitas barras — considerar scroll horizontal no container se necessário.
- O `staleTime` padrão do QueryClient (60s) é adequado — dados do dashboard não precisam de refresh constante.

### 9.3 Referências

- `documentos/tecnicos/backend/PRESALES-DASHBOARD-tech.md`
- `documentos/tecnicos/backend/POSTSALES-DASHBOARD-tech.md`
- `documentos/definicoes/DESIGN_SYSTEM.md` — Seção 9 (Gráficos), Seção 2 (Chart palette)

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Usuário Pre-Sales vê o dashboard de categorias Tech
  Given usuário com team=["Pre-Sales"] acessa /dashboard/presales, aba Tech
  When a página carrega
  Then exibe gráfico "Categories" com barras coloridas por health
  And exibe gráfico "Items" com barras coloridas por health

Scenario: Filtro por categoria limita os gráficos
  Given filtro "Category" exibe "All categories" e lista de categorias
  When usuário seleciona "Cloud Fundamentals"
  Then o gráfico "Categories" exibe apenas "Cloud Fundamentals"
  And o gráfico "Items" exibe apenas itens de "Cloud Fundamentals"

Scenario: Barra On Track é verde
  Given categoria tem coveragePercent=72 e healthLevel="on_track"
  When o gráfico renderiza
  Then a barra dessa categoria é cor #34A853

Scenario: Barra Critical é vermelha
  Given item tem coveragePercent=31 e healthLevel="critical"
  When o gráfico renderiza
  Then a barra desse item é cor #EA4335

Scenario: Usuário Post-Sales não acessa dashboard Pre-Sales
  Given usuário com team=["Post-Sales"] tenta acessar /dashboard/presales
  Then vê mensagem "You do not have permission to access this page."

Scenario: Usuário com ambos os times acessa ambos os dashboards
  Given usuário com team=["Pre-Sales", "Post-Sales"]
  Then acessa /dashboard/presales e /dashboard/postsales sem restrição

Scenario: Mudança de aba reseta o filtro
  Given usuário está na aba Tech com categoria "Cloud Fundamentals" selecionada
  When clica na aba Business
  Then o filtro volta para "All categories"
  And os gráficos exibem todos os dados Business
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-003 | Criação inicial — Pre-Sales e Post-Sales Dashboard |

---
