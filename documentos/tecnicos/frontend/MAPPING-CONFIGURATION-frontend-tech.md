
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

> **Nota:** Cobre as stories: manage-categories, manage-items, associate-items-categories-weights, define-category-type e define-category-team-scope. Acessível por Leadership e Admin.

---

## 1. Identificação de Modificações

* **Página/Rota:** [x] Nova — `app/(app)/mapping/page.tsx`
* **Componente:** [x] Nova — `CategoriesPanel`, `ItemsPanel`, `CategoryItemsAssociation`
* **API Integration:** [x] Nova — CRUD de categories, items e associações
* **Estado global:** [ ] N/S — estado local por formulário/modal

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Página `/mapping` com duas abas: **Categories** e **Items**
2. **Aba Categories**:
   - Lista de categorias com nome, tipo (Tech/Business) e times (Pre-Sales/Post-Sales)
   - Botão "New Category" → abre formulário/modal
   - Edição inline ou modal para editar nome, tipo e times
   - Botão de exclusão (bloqueado se tiver itens associados)
   - Por categoria: seção expansível mostrando os itens associados com seus pesos (peso Pre-Sales e peso Post-Sales)
   - Botão "Associate Items" → abre modal para selecionar itens e definir pesos
3. **Aba Items**:
   - Lista de itens do catálogo com nome
   - Botão "New Item" → formulário inline ou modal
   - Edição de nome
   - Botão de exclusão (bloqueado se tiver associações)
4. Acesso protegido por `<AuthGuard allowedProfiles={['Leadership', 'Admin']}>`

### 2.2 Não inclui

1. Gerenciamento de assessments — fase separada
2. Visualização nos dashboards — fase separada

---

## 3. Layout da Página

```
/mapping
├── Tabs: [Categories] [Items]
│
├── Aba "Categories"
│   ├── [+ New Category]                    (alinhado à direita)
│   ├── ─────────────────────────────────────────────────
│   ├── ▶ Cloud Fundamentals  │ Tech │ Pre-Sales  │ [✏] [🗑]
│   │     └── Items associados:
│   │         Kubernetes  │ Pre-Sales: Important │ Post-Sales: Good to have │ [remover]
│   │         Docker      │ Pre-Sales: Mandatory │ Post-Sales: Important    │ [remover]
│   │         [+ Associate Items]
│   ├── ▶ Sales Fundamentals  │ Business │ Pre-Sales, Post-Sales │ [✏] [🗑]
│   └── ...
│
└── Aba "Items"
    ├── [+ New Item]
    ├── ─────────────────────────────────────────────────
    ├── Kubernetes   │ [✏] [🗑]
    ├── Docker       │ [✏] [🗑]
    └── ...
```

---

## 4. Integração com a API

### 4.1 Funções de fetch (`lib/api/mapping.ts`)

```typescript
import { SuccessResponse } from '@/types/api';

export interface CategoryDTO {
  id:        string;
  name:      string;
  type:      'tech' | 'business';
  team:      ('Pre-Sales' | 'Post-Sales')[];
  createdAt: string;
}

export interface ItemDTO {
  id:        string;
  name:      string;
  createdAt: string;
}

export interface CategoryItemDTO {
  itemId:          string;
  itemName:        string;
  weightPresalesId:  number;
  weightPostsalesId: number;
}

export interface AssociateItemsPayload {
  items: { itemId: string; weightPresalesId: number; weightPostsalesId: number }[];
}

const API  = process.env.NEXT_PUBLIC_API_URL;
const auth = (token: string) => ({
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
});

// Categories
export const getCategories     = (token: string) =>
  fetch(`${API}/api/categories`, auth(token)).then(r => r.json() as Promise<SuccessResponse<CategoryDTO[]>>);
export const createCategory    = (token: string, data: Omit<CategoryDTO, 'id' | 'createdAt'>) =>
  fetch(`${API}/api/categories`, { method: 'POST', ...auth(token), body: JSON.stringify(data) }).then(r => r.json());
export const updateCategory    = (token: string, id: string, data: Partial<Omit<CategoryDTO, 'id' | 'createdAt'>>) =>
  fetch(`${API}/api/categories/${id}`, { method: 'PUT', ...auth(token), body: JSON.stringify(data) }).then(r => r.json());
export const deleteCategory    = (token: string, id: string) =>
  fetch(`${API}/api/categories/${id}`, { method: 'DELETE', ...auth(token) });

// Items
export const getItems       = (token: string) =>
  fetch(`${API}/api/items`, auth(token)).then(r => r.json() as Promise<SuccessResponse<ItemDTO[]>>);
export const createItem     = (token: string, data: { name: string }) =>
  fetch(`${API}/api/items`, { method: 'POST', ...auth(token), body: JSON.stringify(data) }).then(r => r.json());
export const updateItem     = (token: string, id: string, data: { name: string }) =>
  fetch(`${API}/api/items/${id}`, { method: 'PUT', ...auth(token), body: JSON.stringify(data) }).then(r => r.json());
export const deleteItem     = (token: string, id: string) =>
  fetch(`${API}/api/items/${id}`, { method: 'DELETE', ...auth(token) });

// Associations
export const getCategoryItems = (token: string, categoryId: string) =>
  fetch(`${API}/api/categories/${categoryId}/items`, auth(token)).then(r => r.json() as Promise<SuccessResponse<CategoryItemDTO[]>>);
export const associateItems   = (token: string, categoryId: string, payload: AssociateItemsPayload) =>
  fetch(`${API}/api/categories/${categoryId}/items`, { method: 'PUT', ...auth(token), body: JSON.stringify(payload) }).then(r => r.json());
export const removeItemFromCategory = (token: string, categoryId: string, itemId: string) =>
  fetch(`${API}/api/categories/${categoryId}/items/${itemId}`, { method: 'DELETE', ...auth(token) });
```

### 4.2 Custom Hooks

```typescript
// hooks/useMapping.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import * as mappingApi from '@/lib/api/mapping';

export function useCategories() {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['categories'],
    queryFn:  () => mappingApi.getCategories(session!.accessToken),
    enabled:  !!session,
    select:   res => res.data,
  });
}

export function useItems() {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['items'],
    queryFn:  () => mappingApi.getItems(session!.accessToken),
    enabled:  !!session,
    select:   res => res.data,
  });
}

export function useCategoryItems(categoryId: string) {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['categories', categoryId, 'items'],
    queryFn:  () => mappingApi.getCategoryItems(session!.accessToken, categoryId),
    enabled:  !!session && !!categoryId,
    select:   res => res.data,
  });
}

// Mutations: useCreateCategory, useUpdateCategory, useDeleteCategory,
//            useCreateItem, useUpdateItem, useDeleteItem,
//            useAssociateItems, useRemoveItemFromCategory
// (padrão idêntico: useMutation + onSuccess → invalidateQueries)
```

---

## 5. Componentes Principais

### 5.1 Modal de Categoria (criar e editar)

```
┌──────────────────────────────────────────────────┐
│  New Category                              [x]    │
│  ──────────────────────────────────────────────  │
│  Name *                                          │
│  [Cloud Fundamentals                    ]        │
│                                                  │
│  Type *                                          │
│  ○ Tech   ● Business                             │
│                                                  │
│  Team *                                          │
│  ☑ Pre-Sales   ☐ Post-Sales                     │
│                                                  │
│                        [Cancel]  [Save]          │
└──────────────────────────────────────────────────┘
```

- `name`: Input de texto obrigatório
- `type`: RadioGroup (Tech / Business) — shadcn/ui `<RadioGroup>`
- `team`: Checkboxes (Pre-Sales, Post-Sales) — ao menos um obrigatório
- Validação client-side antes de chamar a API

### 5.2 Modal de Associação de Itens

```
┌──────────────────────────────────────────────────────────────────┐
│  Associate Items to "Cloud Fundamentals"                  [x]    │
│  ────────────────────────────────────────────────────────────    │
│  [🔍 Search items...                    ]                        │
│                                                                   │
│  ☐ Docker        Pre-Sales: [Good to have▼]  Post-Sales: [▼]    │
│  ☑ Kubernetes    Pre-Sales: [Important   ▼]  Post-Sales: [▼]    │
│  ☐ Terraform     Pre-Sales: [▼            ]  Post-Sales: [▼]    │
│  ...                                                              │
│                                           [Cancel]  [Save]       │
└──────────────────────────────────────────────────────────────────┘
```

- Lista todos os itens do catálogo com checkbox
- Itens já associados chegam pré-selecionados com pesos preenchidos
- Ao marcar um item, os selects de peso ficam obrigatórios (não podem ser salvos vazios)
- Peso Pre-Sales e Post-Sales: `<Select>` com as opções de `weight_options`
- Busca local por nome no campo de pesquisa (sem nova chamada de API)

---

## 6. Passos de Implementação

1. Criar `lib/api/mapping.ts` (Seção 4.1).
2. Criar `hooks/useMapping.ts` com todos os hooks (Seção 4.2).
3. Criar `components/mapping/CategoryFormModal.tsx` (Seção 5.1).
4. Criar `components/mapping/AssociateItemsModal.tsx` (Seção 5.2).
5. Criar `components/mapping/CategoryRow.tsx` — linha expansível com lista de itens associados.
6. Criar `components/mapping/CategoriesPanel.tsx` — lista de CategoryRow + botão New.
7. Criar `components/mapping/ItemsPanel.tsx` — lista de itens simples + CRUD.
8. Criar `app/(app)/mapping/page.tsx` — Tabs com CategoriesPanel e ItemsPanel, envolto em `<AuthGuard allowedProfiles={['Leadership', 'Admin']}>`.

---

## 7. Informações Úteis

### 7.1 Componentes shadcn/ui utilizados

| Componente        | Uso                                               |
|-------------------|---------------------------------------------------|
| `Tabs`            | Alternância entre Categories e Items             |
| `Dialog`          | Modal de categoria e associação de itens         |
| `Input`           | Campos de nome e busca                           |
| `RadioGroup`      | Seleção de Type (Tech/Business)                  |
| `Checkbox`        | Seleção de Team e itens na modal de associação   |
| `Select`          | Seleção de pesos na modal de associação          |
| `Button`          | Ações (New, Save, Cancel, Delete)                |
| `Collapsible`     | Linha expansível de categoria com itens          |
| `Badge`           | Exibir tipo e times da categoria                 |

### 7.2 Observações Técnicas

- Os pesos disponíveis nos selects de associação vêm de `GET /api/rules/weights`. Carregar uma vez na montagem da página e reutilizar.
- A query de `useCategoryItems` deve ser carregada lazily (somente quando a linha é expandida).
- Ao excluir uma categoria com itens, a API retorna `409 CATEGORY_HAS_ITEMS`. Exibir mensagem: "Remove all item associations before deleting this category."
- Ao excluir um item com associações, a API retorna `409 ITEM_HAS_ASSOCIATIONS`. Exibir mensagem similar.
- Na modal de associação, a operação é um `PUT` que substitui todas as associações da categoria (não é incremental). O frontend envia o conjunto completo de itens marcados.

### 7.3 Referências

- `documentos/tecnicos/backend/MAPPING-CONFIGURATION-categories-tech.md`
- `documentos/tecnicos/backend/MAPPING-CONFIGURATION-manage-items-tech.md`
- `documentos/tecnicos/backend/MAPPING-CONFIGURATION-associate-items-categories-weights-tech.md`
- `documentos/definicoes/DESIGN_SYSTEM.md`

---

## 8. Testes Automatizados

### 8.1 Gherkin

```gherkin
Scenario: Leadership cria nova categoria
  Given Leadership está em /mapping, aba Categories
  When clica "+ New Category", preenche nome="Cloud Fundamentals", type=Tech, team=Pre-Sales e clica Save
  Then a categoria aparece na lista
  And a API recebeu POST /api/categories com os dados corretos

Scenario: Associar itens a uma categoria com pesos
  Given categoria "Cloud Fundamentals" existe sem itens
  When clica "+ Associate Items", marca "Kubernetes" com peso Pre-Sales=Important e Post-Sales=Good to have, e clica Save
  Then a categoria exibe "Kubernetes" com os pesos corretos
  And a API recebeu PUT /api/categories/:id/items

Scenario: Bloquear exclusão de categoria com itens
  Given categoria "Cloud Fundamentals" tem itens associados
  When clica no ícone de exclusão
  Then exibe mensagem "Remove all item associations before deleting this category."
  And a categoria permanece na lista

Scenario: Leadership cria novo item
  Given Leadership está em /mapping, aba Items
  When clica "+ New Item" e preenche nome="Kubernetes"
  Then o item aparece na lista
  And a API recebeu POST /api/items

Scenario: Acesso negado para Frontline
  Given usuário com profile=Frontline acessa /mapping
  Then vê mensagem "You do not have permission to access this page."
```

---

## 9. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-003 | Criação inicial    |

---
