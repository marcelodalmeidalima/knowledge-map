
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
* **Use Case:** [x] Nova [ ] Modificar [ ] N/S — Módulo `users` com endpoint de listagem paginada
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `GET /api/users?page=1&limit=20`
* **Step:** [ ] Nova [ ] Modificar [x] N/S
* **core/dataprovider:** [x] Nova [ ] Modificar [ ] N/S — `src/modules/users/repository.ts` — findAll paginado
* **core/database:** [ ] Nova [ ] Modificar [x] N/S — Tabela `users` já existente (Phase 1)

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Módulo `src/modules/users/` com arquivos: `controller.ts`, `service.ts`, `repository.ts`, `dto.ts`, `users.test.ts`
2. `GET /api/users` — lista todos os usuários paginada (server-side pagination)
3. Query params: `page` (default 1) e `limit` (default 20, max 100)
4. Resposta inclui: `id`, `name`, `email`, `profile`, `team`, `type`, `createdAt`
5. Campos `team = []` e `type = []` mapeados para `"Not assigned"` no DTO de resposta
6. Proteção: `requireAuth + requireProfile('Admin')`
7. Testes unitários e de integração

### 2.2 Não inclui

1. Busca por nome ou e-mail — refinamento futuro mencionado no documento de negócio
2. Edição de usuário — spec 3.2
3. Soft-deleted users na listagem — apenas usuários ativos (`deletedAt IS NULL`)

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta                                                                     |
| ------ | ----------- | ------------------------------------------------------------------------ |
| RNF-T1 | Performance | Tempo de carregamento da lista < 2 segundos para até 1.000 usuários      |
| RNF-T2 | Segurança   | Rota acessível apenas por `profile = Admin`                              |
| RNF-T3 | Qualidade   | Resposta inclui metadata de paginação: `total`, `page`, `limit`, `pages` |

---

## 4. Contratos (Interfaces)

```typescript
// src/modules/users/dto.ts

export interface UserListItemDTO {
  id:        string;
  name:      string;
  email:     string;
  profile:   string;
  team:      string[] | 'Not assigned';
  type:      string[] | 'Not assigned';
  createdAt: string; // ISO 8601
}

export interface PaginatedUsersDTO {
  data:  UserListItemDTO[];
  meta: {
    total:  number;
    page:   number;
    limit:  number;
    pages:  number;
  };
}

export const GetUsersQuerySchema = z.object({
  page:  z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

Nenhuma nova migration — tabela `users` já existe (Phase 1).

### 5.2 Plano de Rollback

Não aplicável.

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome        | Objetivo                                        | SQL                                                                                                    |
| ----------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| findAll     | Listar usuários ativos paginado                 | `SELECT * FROM users WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT $1 OFFSET $2`            |
| countAll    | Contar total de usuários ativos                 | `SELECT COUNT(*) FROM users WHERE deleted_at IS NULL`                                                  |

---

## 7. Exemplos de Entrada / Saída

### 7.1 GET /api/users?page=1&limit=20 (HTTP 200)

```json
{
  "data": [
    {
      "id": "clxabc123",
      "name": "João Silva",
      "email": "joao@empresa.com",
      "profile": "Frontline",
      "team": "Not assigned",
      "type": "Not assigned",
      "createdAt": "2026-03-20T10:00:00Z"
    },
    {
      "id": "clxdef456",
      "name": "Ana Costa",
      "email": "ana@empresa.com",
      "profile": "Leadership",
      "team": ["Pre-Sales"],
      "type": ["Tech", "Business"],
      "createdAt": "2026-03-19T08:30:00Z"
    }
  ],
  "meta": { "total": 45, "page": 1, "limit": 20, "pages": 3 }
}
```

### 7.2 Acesso negado (HTTP 403)

```json
{ "error": { "code": "FORBIDDEN", "message": "You do not have permission to access this resource." } }
```

---

## 8. Passos de Implementação

1. Criar `src/modules/users/dto.ts` com os tipos definidos na Seção 4.
2. Criar `src/modules/users/repository.ts`: `findAll(page, limit)` e `count()` usando Prisma Client.
3. Criar `src/modules/users/service.ts`: `getUsers(query)` — chama repository, mapeia `team: []` → `"Not assigned"`.
4. Criar `src/modules/users/controller.ts`: `GET /` com validação de query params via Zod.
5. Registrar rotas em `src/routes/index.ts`:
   ```typescript
   router.get('/api/users', requireAuth, requireProfile('Admin'), usersController.list);
   ```
6. Criar testes em `src/modules/users/users.test.ts`.

---

## 9. Informações Úteis

### 9.1 Novas Entidades

Nenhuma nova entidade de banco.

### 9.2 Constantes Necessárias

```typescript
export const NOT_ASSIGNED_LABEL = 'Not assigned';
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
```

### 9.3 Observações Técnicas

- O mapeamento de `[]` → `"Not assigned"` ocorre no **service layer**, não no repository — o repository retorna sempre os dados raw do banco.
- A paginação é server-side: `OFFSET = (page - 1) * limit`.
- `pages = Math.ceil(total / limit)`.

### 9.4 Referências de Código

- `documentos/negocio/USER-CONFIGURATION-view-user-list.md`
- [AUTHENTICATION-USER-ONBOARDING-auto-frontline-profile-tech.md](AUTHENTICATION-USER-ONBOARDING-auto-frontline-profile-tech.md) — modelo `User`

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Admin visualiza a lista de usuários
  Given o Admin está autenticado e existem 3 usuários no banco
  When envia GET /api/users
  Then o servidor retorna HTTP 200 com os 3 usuários e metadata de paginação

Scenario: Usuário sem time exibido como Not assigned
  Given um usuário tem team = [] no banco
  When Admin chama GET /api/users
  Then o campo team desse usuário retorna "Not assigned"

Scenario: Acesso negado para não-Admin
  Given usuário com profile = "Frontline" tenta GET /api/users
  Then retorna HTTP 403

Scenario: Paginação funciona corretamente
  Given existem 45 usuários no banco
  When Admin chama GET /api/users?page=2&limit=20
  Then retorna 20 usuários e meta = { total: 45, page: 2, pages: 3 }
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial    |

---
