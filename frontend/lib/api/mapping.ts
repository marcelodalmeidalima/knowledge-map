import type { SuccessResponse } from '@/types/api';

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
  itemId:            string;
  itemName:          string;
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
export const getCategories = (token: string) =>
  fetch(`${API}/api/categories`, auth(token)).then(r => r.json() as Promise<SuccessResponse<CategoryDTO[]>>);

export const createCategory = (token: string, data: Omit<CategoryDTO, 'id' | 'createdAt'>) =>
  fetch(`${API}/api/categories`, { method: 'POST', ...auth(token), body: JSON.stringify(data) }).then(r => r.json());

export const updateCategory = (token: string, id: string, data: Partial<Omit<CategoryDTO, 'id' | 'createdAt'>>) =>
  fetch(`${API}/api/categories/${id}`, { method: 'PUT', ...auth(token), body: JSON.stringify(data) }).then(r => r.json());

export const deleteCategory = async (token: string, id: string) => {
  const res = await fetch(`${API}/api/categories/${id}`, { method: 'DELETE', ...auth(token) });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const code = body?.error?.code ?? res.status;
    throw new Error(String(code));
  }
};

// Items
export const getItems = (token: string) =>
  fetch(`${API}/api/items`, auth(token)).then(r => r.json() as Promise<SuccessResponse<ItemDTO[]>>);

export const createItem = (token: string, data: { name: string }) =>
  fetch(`${API}/api/items`, { method: 'POST', ...auth(token), body: JSON.stringify(data) }).then(r => r.json());

export const updateItem = (token: string, id: string, data: { name: string }) =>
  fetch(`${API}/api/items/${id}`, { method: 'PUT', ...auth(token), body: JSON.stringify(data) }).then(r => r.json());

export const deleteItem = async (token: string, id: string) => {
  const res = await fetch(`${API}/api/items/${id}`, { method: 'DELETE', ...auth(token) });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const code = body?.error?.code ?? res.status;
    throw new Error(String(code));
  }
};

// Associations
export const getCategoryItems = (token: string, categoryId: string) =>
  fetch(`${API}/api/categories/${categoryId}/items`, auth(token)).then(r => r.json() as Promise<SuccessResponse<CategoryItemDTO[]>>);

export const associateItems = (token: string, categoryId: string, payload: AssociateItemsPayload) =>
  fetch(`${API}/api/categories/${categoryId}/items`, { method: 'PUT', ...auth(token), body: JSON.stringify(payload) }).then(r => r.json());

export const removeItemFromCategory = (token: string, categoryId: string, itemId: string) =>
  fetch(`${API}/api/categories/${categoryId}/items/${itemId}`, { method: 'DELETE', ...auth(token) });

// Weight options (from rules)
export interface WeightOptionDTO {
  id:    number;
  label: string;
}

export const getWeightOptions = (token: string) =>
  fetch(`${API}/api/rules/weights`, auth(token)).then(r => r.json() as Promise<SuccessResponse<WeightOptionDTO[]>>);
