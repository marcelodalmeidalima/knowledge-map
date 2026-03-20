
# MODELO DE DOCUMENTAÇÃO — REFINAMENTO TÉCNICO

---

## 0. Metadados

| Campo         | Valor                                                                           |
| ------------- | ------------------------------------------------------------------------------- |
| Projeto       | Knowledge Map                                                                   |
| Autor         | IA — gerado via Prompt-002                                                      |
| Data          | 2026-03-20                                                                      |
| Versão do doc | v1.0                                                                            |
| Branch alvo   | develop                                                                         |

> **Nota:** Este documento agrupa as stories: manage-categories.md, define-category-type.md e define-category-team-scope.md. As três são atributos do mesmo model `Category` e operam no mesmo conjunto de endpoints CRUD.

---

## 1. Identificação de Modificações

* **Strategy:** [ ] Nova [ ] Modificar [x] N/S
* **Use Case:** [x] Nova [ ] Modificar [ ] N/S — Módulo `categories` com CRUD completo
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `GET`, `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id`
* **Step:** [ ] Nova [ ] Modificar [x] N/S
* **core/dataprovider:** [x] Nova [ ] Modificar [ ] N/S — `src/modules/categories/repository.ts`
* **core/database:** [x] Nova [ ] Modificar [ ] N/S — Tabela `categories` com soft delete

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Módulo `src/modules/categories/` com: `controller.ts`, `service.ts`, `repository.ts`, `dto.ts`, `categories.test.ts`
2. `GET /api/categories` — lista todas as categorias ativas com filtros opcionais `?type=tech|business&team=Pre-Sales|Post-Sales`
3. `POST /api/categories` — cria categoria com `name`, `type` e `team[]`
4. `PUT /api/categories/:id` — atualiza `name`, `type` e/ou `team[]`
5. `DELETE /api/categories/:id` — soft delete; bloqueado se existirem `category_items` vinculados
6. Validações: `name` único, `type` obrigatório (`tech|business`), `team` obrigatório (ao menos um)
7. Proteção: `requireAuth + requireProfile('Leadership', 'Admin')`
8. Testes unitários e de integração

### 2.2 Não inclui

1. Associação de itens à categoria — spec 4.3
2. Exibição de categorias no self-assessment e dashboard — specs das fases seguintes

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta                                                                                      |
| ------ | ----------- | ----------------------------------------------------------------------------------------- |
| RNF-T1 | Integridade | `name` único; tentativa de duplicata retorna HTTP 409                                     |
| RNF-T2 | Integridade | Soft delete preserva histórico; DELETE físico bloqueado por FK com `category_items`       |
| RNF-T3 | Segurança   | Rota acessível por Leadership e Admin                                                     |
| RNF-T4 | Consistência| Categorias exibidas imediatamente após criação/edição nas queries de self-assessment/dashboard |

---

## 4. Contratos (Interfaces)

```typescript
// src/modules/categories/dto.ts

export const CreateCategorySchema = z.object({
  name: z.string().min(1),
  type: z.enum(['tech', 'business']),
  team: z.array(z.enum(['Pre-Sales', 'Post-Sales'])).min(1),
});
export type CreateCategoryDTO = z.infer<typeof CreateCategorySchema>;

export const UpdateCategorySchema = CreateCategorySchema.partial().refine(
  (d) => Object.keys(d).length > 0,
  { message: 'At least one field must be provided.' }
);
export type UpdateCategoryDTO = z.infer<typeof UpdateCategorySchema>;

export interface CategoryDTO {
  id:        string;
  name:      string;
  type:      'tech' | 'business';
  team:      string[];
  createdAt: string;
}
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

```prisma
model Category {
  id        String    @id @default(cuid())
  name      String    @unique
  type      String    // 'tech' | 'business'
  team      String[]  // ['Pre-Sales', 'Post-Sales']
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt      @map("updated_at")
  deletedAt DateTime?                 @map("deleted_at")

  items CategoryItem[]

  @@map("categories")
}
```

### 5.2 Plano de Rollback

```sql
DROP TABLE IF EXISTS categories;
```

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome           | Objetivo                                    | SQL                                                                                                                         |
| -------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| findAll        | Listar categorias ativas com filtros        | `SELECT * FROM categories WHERE deleted_at IS NULL [AND type=$1] [AND $2 = ANY(team)] ORDER BY name`                       |
| findById       | Buscar categoria por ID                     | `SELECT * FROM categories WHERE id=$1 AND deleted_at IS NULL`                                                               |
| create         | Criar categoria                             | `INSERT INTO categories (id, name, type, team) VALUES (cuid(), $1, $2, $3) RETURNING *`                                    |
| update         | Atualizar categoria                         | `UPDATE categories SET name=$1, type=$2, team=$3, updated_at=NOW() WHERE id=$4 AND deleted_at IS NULL RETURNING *`          |
| softDelete     | Soft delete                                 | `UPDATE categories SET deleted_at=NOW() WHERE id=$1 AND deleted_at IS NULL`                                                 |
| countItems     | Verificar itens vinculados antes de deletar | `SELECT COUNT(*) FROM category_items WHERE category_id=$1`                                                                  |

---

## 7. Exemplos de Entrada / Saída

### 7.1 POST /api/categories (HTTP 201)

**Entrada:**
```json
{ "name": "Cloud Fundamentals", "type": "tech", "team": ["Pre-Sales"] }
```
**Saída:**
```json
{
  "data": {
    "id": "clxabc789",
    "name": "Cloud Fundamentals",
    "type": "tech",
    "team": ["Pre-Sales"],
    "createdAt": "2026-03-20T10:00:00Z"
  }
}
```

### 7.2 DELETE com itens vinculados (HTTP 409)

```json
{ "error": { "code": "CATEGORY_HAS_ITEMS", "message": "Cannot delete: remove all item associations first." } }
```

### 7.3 Nome duplicado (HTTP 409)

```json
{ "error": { "code": "CATEGORY_NAME_CONFLICT", "message": "A category with this name already exists." } }
```

---

## 8. Passos de Implementação

1. Criar model `Category` em `prisma/schema.prisma` e executar migration.
2. Criar `src/modules/categories/dto.ts`.
3. Criar `src/modules/categories/repository.ts`: `findAll(filters)`, `findById(id)`, `create(dto)`, `update(id, dto)`, `softDelete(id)`, `countItems(id)`.
4. Criar `src/modules/categories/service.ts`:
   - `create`: verificar unicidade de `name` → HTTP 409 se conflito
   - `update`: verificar unicidade se `name` está mudando
   - `delete`: verificar `countItems > 0` → HTTP 409; caso contrário, softDelete
5. Criar `src/modules/categories/controller.ts`.
6. Registrar rotas:
   ```typescript
   router.get('/api/categories',     requireAuth, requireProfile('Leadership', 'Admin'), categoriesController.list);
   router.post('/api/categories',    requireAuth, requireProfile('Leadership', 'Admin'), categoriesController.create);
   router.put('/api/categories/:id', requireAuth, requireProfile('Leadership', 'Admin'), categoriesController.update);
   router.delete('/api/categories/:id', requireAuth, requireProfile('Leadership', 'Admin'), categoriesController.delete);
   ```
7. Criar testes.

---

## 9. Informações Úteis

### 9.1 Novas Entidades

```typescript
export interface Category {
  id:        string;
  name:      string;
  type:      'tech' | 'business';
  team:      string[];
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}
```

### 9.2 Constantes Necessárias

```typescript
export const CATEGORY_TYPES  = ['tech', 'business'] as const;
export const CATEGORY_TEAMS  = ['Pre-Sales', 'Post-Sales'] as const;
```

### 9.3 Observações Técnicas

- `type` e `team` das categories são os filtros primários em todas as queries de self-assessment e dashboard: `WHERE c.type = $type AND $team = ANY(c.team)`.
- Soft delete preserva histórico de avaliações: categorias deletadas não aparecem em novas queries mas dados históricos permanecem referenciáveis.
- A alteração de `type` de uma categoria reflete imediatamente nas abas de self-assessment e dashboard — não há cache a invalidar além da resposta da query.

### 9.4 Referências de Código

- `documentos/negocio/MAPPING-CONFIGURATION-manage-categories.md`
- `documentos/negocio/MAPPING-CONFIGURATION-define-category-type.md`
- `documentos/negocio/MAPPING-CONFIGURATION-define-category-team-scope.md`

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Criação bem-sucedida de categoria
  Given Leadership está autenticado
  When envia POST /api/categories com name="Cloud Fundamentals", type="tech", team=["Pre-Sales"]
  Then retorna HTTP 201 com a categoria criada

Scenario: Bloqueio por nome duplicado
  Given categoria "Cloud Fundamentals" já existe
  When envia POST com mesmo nome
  Then retorna HTTP 409 com code CATEGORY_NAME_CONFLICT

Scenario: Edição de type e team
  Given categoria com type="tech" e team=["Pre-Sales"]
  When Admin envia PUT com type="business" e team=["Post-Sales"]
  Then a categoria é atualizada e aparece na aba Business de Post-Sales

Scenario: Soft delete sem itens
  Given categoria sem itens associados
  When Leadership envia DELETE
  Then retorna HTTP 204 e categoria não aparece mais nas listagens

Scenario: Bloqueio de delete com itens
  Given categoria tem 3 itens associados
  When tenta DELETE
  Then retorna HTTP 409 com code CATEGORY_HAS_ITEMS

Scenario: Acesso negado para Frontline
  Given usuário com profile = "Frontline"
  When tenta POST /api/categories
  Then retorna HTTP 403
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial — agrupa manage-categories, define-category-type, define-category-team-scope |

---
