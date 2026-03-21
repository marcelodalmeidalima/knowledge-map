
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
* **Use Case:** [x] Nova [ ] Modificar [ ] N/S — Módulo `items` com CRUD completo
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `GET`, `POST /api/items`, `PUT /api/items/:id`, `DELETE /api/items/:id`
* **Step:** [ ] Nova [ ] Modificar [x] N/S
* **core/dataprovider:** [x] Nova [ ] Modificar [ ] N/S — `src/modules/items/repository.ts`
* **core/database:** [x] Nova [ ] Modificar [ ] N/S — Tabela `items` com soft delete

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Módulo `src/modules/items/` com: `controller.ts`, `service.ts`, `repository.ts`, `dto.ts`, `items.test.ts`
2. `GET /api/items` — lista todos os itens ativos do catálogo
3. `POST /api/items` — cria item com `name`
4. `PUT /api/items/:id` — atualiza `name`
5. `DELETE /api/items/:id` — soft delete; bloqueado se item estiver associado a alguma categoria via `category_items`
6. Validações: `name` único, obrigatório
7. Proteção: `requireAuth + requireProfile('Leadership', 'Admin')`
8. Testes unitários e de integração

### 2.2 Não inclui

1. Associação de itens a categorias — spec 4.3
2. Atributos `type` e `team` no item — esses atributos pertencem à categoria, não ao item

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta                                                                             |
| ------ | ----------- | -------------------------------------------------------------------------------- |
| RNF-T1 | Integridade | `name` único no catálogo; duplicata retorna HTTP 409                             |
| RNF-T2 | Integridade | Soft delete preserva histórico de avaliações; delete bloqueado se item associado |
| RNF-T3 | Segurança   | Rota acessível por Leadership e Admin                                            |

---

## 4. Contratos (Interfaces)

```typescript
// src/modules/items/dto.ts

export const CreateItemSchema = z.object({
  name: z.string().min(1),
});
export type CreateItemDTO = z.infer<typeof CreateItemSchema>;

export const UpdateItemSchema = z.object({
  name: z.string().min(1),
});
export type UpdateItemDTO = z.infer<typeof UpdateItemSchema>;

export interface ItemDTO {
  id:        string;
  name:      string;
  createdAt: string;
}
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

```prisma
model Item {
  id        String    @id @default(cuid())
  name      String    @unique
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt      @map("updated_at")
  deletedAt DateTime?                 @map("deleted_at")

  categoryItems CategoryItem[]
  assessments   Assessment[]

  @@map("items")
}
```

### 5.2 Plano de Rollback

```sql
DROP TABLE IF EXISTS items;
```

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome         | Objetivo                                       | SQL                                                                              |
| ------------ | ---------------------------------------------- | -------------------------------------------------------------------------------- |
| findAll      | Listar itens ativos                            | `SELECT * FROM items WHERE deleted_at IS NULL ORDER BY name`                     |
| findById     | Buscar por ID                                  | `SELECT * FROM items WHERE id=$1 AND deleted_at IS NULL`                         |
| create       | Criar item                                     | `INSERT INTO items (id, name) VALUES (cuid(), $1) RETURNING *`                   |
| update       | Atualizar nome                                 | `UPDATE items SET name=$1, updated_at=NOW() WHERE id=$2 AND deleted_at IS NULL`  |
| softDelete   | Soft delete                                    | `UPDATE items SET deleted_at=NOW() WHERE id=$1`                                  |
| countAssoc   | Contar associações antes de deletar            | `SELECT COUNT(*) FROM category_items WHERE item_id=$1`                           |

---

## 7. Exemplos de Entrada / Saída

### 7.1 POST /api/items (HTTP 201)

**Entrada:** `{ "name": "Kubernetes" }`
**Saída:**
```json
{ "data": { "id": "clxitem001", "name": "Kubernetes", "createdAt": "2026-03-20T10:00:00Z" } }
```

### 7.2 Nome duplicado (HTTP 409)

```json
{ "error": { "code": "ITEM_NAME_CONFLICT", "message": "An item with this name already exists." } }
```

### 7.3 Delete com associação (HTTP 409)

```json
{ "error": { "code": "ITEM_HAS_ASSOCIATIONS", "message": "Cannot delete: remove all category associations first." } }
```

---

## 8. Passos de Implementação

1. Criar model `Item` em `prisma/schema.prisma` e executar migration.
2. Criar `src/modules/items/dto.ts`.
3. Criar `src/modules/items/repository.ts`: `findAll()`, `findById(id)`, `create(dto)`, `update(id, dto)`, `softDelete(id)`, `countAssociations(id)`.
4. Criar `src/modules/items/service.ts`:
   - `create`: verificar unicidade → HTTP 409
   - `update`: verificar unicidade se nome mudou
   - `delete`: verificar `countAssociations > 0` → HTTP 409; caso contrário, softDelete
5. Criar `src/modules/items/controller.ts`.
6. Registrar rotas com `requireAuth + requireProfile('Leadership', 'Admin')`.
7. Criar testes.

---

## 9. Informações Úteis

### 9.1 Novas Entidades

```typescript
export interface Item { id: string; name: string; createdAt: Date; updatedAt: Date; deletedAt: Date | null; }
```

### 9.2 Constantes Necessárias

Não há constantes de domínio adicionais.

### 9.3 Observações Técnicas

- Um item pode ser associado a múltiplas categorias com pesos diferentes. O `name` é o único atributo próprio do item — `type` e `team` são herdados das categorias associadas.
- Soft delete preserva o histórico de `assessments` que referenciam o `item_id`.
- DELETE retorna HTTP 204 (sem corpo) quando bem-sucedido.

### 9.4 Referências de Código

- `documentos/negocio/MAPPING-CONFIGURATION-manage-items.md`
- [MAPPING-CONFIGURATION-categories-tech.md](MAPPING-CONFIGURATION-categories-tech.md) — FK em `category_items`

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Criação bem-sucedida
  Given Leadership está autenticado
  When envia POST /api/items com name="Kubernetes"
  Then retorna HTTP 201 com o item criado

Scenario: Nome duplicado bloqueado
  Given item "Kubernetes" já existe
  When envia POST com name="Kubernetes"
  Then retorna HTTP 409 com code ITEM_NAME_CONFLICT

Scenario: Edição de nome
  Given item com name="Kubernetes"
  When envia PUT /api/items/:id com name="K8s"
  Then o nome é atualizado para "K8s"

Scenario: Soft delete sem associações
  Given item sem associações a categorias
  When envia DELETE
  Then retorna HTTP 204 e item não aparece em GET /api/items

Scenario: Bloqueio de delete com associação
  Given item "Kubernetes" associado à categoria "Container Orchestration"
  When envia DELETE
  Then retorna HTTP 409 com code ITEM_HAS_ASSOCIATIONS

Scenario: Acesso negado para Frontline
  Given usuário com profile = "Frontline"
  When tenta POST /api/items
  Then retorna HTTP 403
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial    |

---
