
# MODELO DE DOCUMENTAÇÃO — REFINAMENTO TÉCNICO

---

## 0. Metadados

| Campo         | Valor                              |
| ------------- | ---------------------------------- |
| Projeto       | Knowledge Map                      |
| Autor         | IA — gerado via Prompt-002         |
| Data          | 2026-03-20                         |
| Versão do doc | v1.0                               |
| Branch alvo   | develop                            |

---

## 1. Identificação de Modificações

* **Strategy:** [ ] Nova [ ] Modificar [x] N/S
* **Use Case:** [x] Nova [ ] Modificar [ ] N/S — Endpoints de gestão de associações categoria-item
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `GET /api/categories/:id/items`, `POST /api/categories/:id/items`, `PUT /api/categories/:categoryId/items/:itemId`, `DELETE /api/categories/:categoryId/items/:itemId`
* **Step:** [ ] Nova [ ] Modificar [x] N/S
* **core/dataprovider:** [x] Nova [ ] Modificar [ ] N/S — `src/modules/categories/repository.ts` recebe métodos de category_items
* **core/database:** [x] Nova [ ] Modificar [ ] N/S — Tabela `category_items`

---

## 2. Definição de Escopo

### 2.1 Inclui

1. `GET /api/categories/:id/items` — lista itens associados a uma categoria com pesos
2. `POST /api/categories/:id/items` — associa item a categoria com `itemId`, `weightPresalesId`, `weightPostsalesId`
3. `PUT /api/categories/:categoryId/items/:itemId` — atualiza pesos de uma associação existente
4. `DELETE /api/categories/:categoryId/items/:itemId` — remove associação (sem deletar item do catálogo)
5. Validações Zod: `itemId` obrigatório; `weightPresalesId` e `weightPostsalesId` obrigatórios e devem referenciar IDs válidos em `weight_options`; unicidade de `(category_id, item_id)`
6. Proteção: `requireAuth + requireProfile('Leadership', 'Admin')`
7. Testes unitários e de integração

### 2.2 Não inclui

1. CRUD de categorias — spec 4.1
2. CRUD de itens — spec 4.2
3. Exibição no self-assessment e dashboard — fases seguintes

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta                                                                                   |
| ------ | ----------- | -------------------------------------------------------------------------------------- |
| RNF-T1 | Integridade | Constraint UNIQUE `(category_id, item_id)` — duplicata retorna HTTP 409               |
| RNF-T2 | Integridade | `weightPresalesId` e `weightPostsalesId` são FK para `weight_options.id` — obrigatórios |
| RNF-T3 | Integridade | Remoção de associação não deleta o item do catálogo                                    |
| RNF-T4 | Segurança   | Rota acessível por Leadership e Admin                                                  |

---

## 4. Contratos (Interfaces)

```typescript
// src/modules/categories/dto.ts — adições

export const CreateCategoryItemSchema = z.object({
  itemId:             z.string().min(1),
  weightPresalesId:   z.number().int().min(0).max(3),
  weightPostsalesId:  z.number().int().min(0).max(3),
});
export type CreateCategoryItemDTO = z.infer<typeof CreateCategoryItemSchema>;

export const UpdateCategoryItemSchema = z.object({
  weightPresalesId:  z.number().int().min(0).max(3).optional(),
  weightPostsalesId: z.number().int().min(0).max(3).optional(),
}).refine((d) => Object.keys(d).length > 0, { message: 'At least one weight must be provided.' });

export interface CategoryItemDTO {
  categoryId:        string;
  itemId:            string;
  itemName:          string;
  weightPresalesId:  number;
  weightPresalesLabel:  string;
  weightPostsalesId: number;
  weightPostsalesLabel: string;
}
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

```prisma
model CategoryItem {
  categoryId        String @map("category_id")
  itemId            String @map("item_id")
  weightPresalesId  Int    @map("weight_presales_id")
  weightPostsalesId Int    @map("weight_postsales_id")

  category         Category     @relation(fields: [categoryId], references: [id])
  item             Item         @relation(fields: [itemId], references: [id])
  weightPresales   WeightOption @relation("presales", fields: [weightPresalesId], references: [id])
  weightPostsales  WeightOption @relation("postsales", fields: [weightPostsalesId], references: [id])

  @@id([categoryId, itemId])
  @@map("category_items")
}
```

### 5.2 Plano de Rollback

```sql
DROP TABLE IF EXISTS category_items;
```

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome                | Objetivo                                            | SQL                                                                                                                                                                                      |
| ------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| findItemsByCategory | Listar associações de uma categoria com JOIN        | `SELECT ci.*, i.name AS item_name, wp.label AS presales_label, wpo.label AS postsales_label FROM category_items ci JOIN items i ON i.id=ci.item_id JOIN weight_options wp ON wp.id=ci.weight_presales_id JOIN weight_options wpo ON wpo.id=ci.weight_postsales_id WHERE ci.category_id=$1` |
| createAssociation   | Criar associação                                    | `INSERT INTO category_items (category_id, item_id, weight_presales_id, weight_postsales_id) VALUES ($1,$2,$3,$4)`                                                                        |
| updateWeights       | Atualizar pesos                                     | `UPDATE category_items SET weight_presales_id=$1, weight_postsales_id=$2 WHERE category_id=$3 AND item_id=$4`                                                                            |
| deleteAssociation   | Remover associação                                  | `DELETE FROM category_items WHERE category_id=$1 AND item_id=$2`                                                                                                                         |

---

## 7. Exemplos de Entrada / Saída

### 7.1 POST /api/categories/:id/items (HTTP 201)

**Entrada:**
```json
{ "itemId": "clxitem001", "weightPresalesId": 3, "weightPostsalesId": 2 }
```
**Saída:**
```json
{
  "data": {
    "categoryId": "clxabc789",
    "itemId": "clxitem001",
    "itemName": "Kubernetes",
    "weightPresalesId": 3,
    "weightPresalesLabel": "Mandatory",
    "weightPostsalesId": 2,
    "weightPostsalesLabel": "Important"
  }
}
```

### 7.2 Duplicata (HTTP 409)

```json
{ "error": { "code": "ASSOCIATION_ALREADY_EXISTS", "message": "This item is already associated with this category." } }
```

### 7.3 Peso inválido (HTTP 400)

```json
{ "error": { "code": "INVALID_WEIGHT_ID", "message": "Weight ID 5 does not exist." } }
```

---

## 8. Passos de Implementação

1. Criar model `CategoryItem` em `prisma/schema.prisma` e executar migration.
2. Adicionar ao `src/modules/categories/repository.ts`: `findItemsByCategory(categoryId)`, `createAssociation(dto)`, `updateWeights(categoryId, itemId, dto)`, `deleteAssociation(categoryId, itemId)`.
3. Adicionar ao `src/modules/categories/service.ts`:
   - `addItem`: verificar que `itemId` e `weightPresalesId`/`weightPostsalesId` existem; verificar unicidade da associação
   - `updateItemWeights`: verificar IDs de peso válidos
   - `removeItem`: apenas deleta a associação
4. Adicionar endpoints ao `src/modules/categories/controller.ts`.
5. Registrar rotas.
6. Adicionar testes.

---

## 9. Informações Úteis

### 9.1 Novas Entidades

```typescript
export interface CategoryItem {
  categoryId:        string;
  itemId:            string;
  weightPresalesId:  number;
  weightPostsalesId: number;
}
```

### 9.2 Constantes Necessárias

Nenhuma adicional.

### 9.3 Observações Técnicas

- A tabela `category_items` é a pivot central do sistema: Self-Assessment e Dashboard dependem diretamente dela.
- Os pesos `weightPresalesId` e `weightPostsalesId` determinam a cor das barras no dashboard por time.
- Dashboard Pre-Sales usa `weight_presales_id`; Dashboard Post-Sales usa `weight_postsales_id`.
- O mesmo item pode aparecer em múltiplas categorias com pesos diferentes — isso é intencional e suportado pela PK composta `(category_id, item_id)`.

### 9.4 Referências de Código

- `documentos/negocio/MAPPING-CONFIGURATION-associate-items-categories-weights.md`
- [MAPPING-CONFIGURATION-categories-tech.md](MAPPING-CONFIGURATION-categories-tech.md)
- [MAPPING-CONFIGURATION-manage-items-tech.md](MAPPING-CONFIGURATION-manage-items-tech.md)
- [RULES-CONFIGURATION-configure-weight-labels-tech.md](RULES-CONFIGURATION-configure-weight-labels-tech.md) — FK de pesos

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Associação com pesos bem-sucedida
  Given categoria "Cloud Fundamentals" e item "AWS S3" existem
  When Leadership envia POST /api/categories/:id/items com weightPresalesId=3, weightPostsalesId=2
  Then retorna HTTP 201 com a associação criada

Scenario: Pesos obrigatórios
  Given associação sem weightPostsalesId
  When envia POST
  Then retorna HTTP 400 com code VALIDATION_ERROR

Scenario: Duplicata bloqueada
  Given item "AWS S3" já está associado à categoria
  When tenta POST novamente com mesmo itemId
  Then retorna HTTP 409 com code ASSOCIATION_ALREADY_EXISTS

Scenario: Mesmo item em múltiplas categorias
  Given item "AWS S3" está na categoria "Cloud Fundamentals"
  When Leadership o associa também à categoria "Data Infrastructure" com pesos diferentes
  Then a associação é criada com sucesso

Scenario: Remoção de associação não exclui o item
  Given item "AWS S3" associado à categoria "Cloud Fundamentals"
  When Leadership envia DELETE
  Then a associação é removida e item "AWS S3" ainda existe em GET /api/items
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial    |

---
