
# MODELO DE DOCUMENTAÇÃO — REFINAMENTO TÉCNICO

---

## 0. Metadados

| Campo         | Valor                                                          |
| ------------- | -------------------------------------------------------------- |
| Projeto       | Knowledge Map                                                  |
| Autor         | IA — gerado via Prompt-002                                     |
| Data          | 2026-03-20                                                     |
| Versão do doc | v1.0                                                           |
| Branch alvo   | develop                                                        |

> **Nota:** Este documento agrupa as stories: Assign Profile (assign-profile.md), Assign Team (assign-team.md) e Assign Type (assign-type.md). As três operam sobre o mesmo endpoint `PATCH /api/users/:id`.

---

## 1. Identificação de Modificações

* **Strategy:** [ ] Nova [ ] Modificar [x] N/S
* **Use Case:** [ ] Nova [x] Modificar [ ] N/S — Adição de endpoint PATCH ao módulo `users` (criado na spec 3.1)
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `PATCH /api/users/:id` — atualiza profile, team e/ou type
* **Step:** [ ] Nova [ ] Modificar [x] N/S
* **core/dataprovider:** [ ] Nova [x] Modificar [ ] N/S — `UsersRepository` recebe método `updateUserAttributes`
* **core/database:** [ ] Nova [ ] Modificar [x] N/S — Tabela `users` já existente; sem nova migration

---

## 2. Definição de Escopo

### 2.1 Inclui

1. `PATCH /api/users/:id` — atualiza `profile`, `team` e/ou `type` de um usuário (body parcial)
2. Validação Zod: `profile` deve ser um dos valores `Admin | Leadership | Frontline`; `team` array de `Pre-Sales | Post-Sales`; `type` array de `Tech | Business`
3. Regra: ao menos um campo deve ser enviado no body (PATCH vazio = HTTP 400)
4. Regra de segurança: Admin não pode rebaixar o último Admin do sistema (mínimo 1 Admin ativo)
5. Proteção: `requireAuth + requireProfile('Admin')`
6. Testes unitários e de integração cobrinados os cenários das 3 stories

### 2.2 Não inclui

1. Listagem de usuários — spec 3.1
2. Invalidação de token ativo ao alterar profile/team — anotado em 9.3 como ponto de atenção (decisão de negócio)
3. Campos `name`, `email`, `picture` — imutáveis pelo Admin (gerenciados pelo Google SSO)

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta                                                                                            |
| ------ | ----------- | ----------------------------------------------------------------------------------------------- |
| RNF-T1 | Integridade | Sistema sempre tem ao menos 1 usuário com `profile = Admin` — bloqueio no service               |
| RNF-T2 | Consistência| Lista de usuários reflete o novo valor imediatamente após o salvamento (sem cache de longa duração) |
| RNF-T3 | Segurança   | Rota acessível apenas por `profile = Admin`                                                     |

---

## 4. Contratos (Interfaces)

```typescript
// src/modules/users/dto.ts — adições

export const UpdateUserSchema = z.object({
  profile: z.enum(['Admin', 'Leadership', 'Frontline']).optional(),
  team:    z.array(z.enum(['Pre-Sales', 'Post-Sales'])).optional(),
  type:    z.array(z.enum(['Tech', 'Business'])).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided.' }
);

export type UpdateUserDTO = z.infer<typeof UpdateUserSchema>;

export interface UpdatedUserDTO {
  id:      string;
  profile: string;
  team:    string[];
  type:    string[];
}
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

Nenhuma nova migration.

```sql
-- query de update (via Prisma)
UPDATE users SET
  profile    = COALESCE($1, profile),
  team       = COALESCE($2, team),
  type       = COALESCE($3, type),
  updated_at = NOW()
WHERE id = $4 AND deleted_at IS NULL
RETURNING *;
```

### 5.2 Plano de Rollback

Não aplicável.

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome                  | Objetivo                                    | SQL                                                                                  |
| --------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------ |
| updateUserAttributes  | Atualizar campos de um usuário              | `UPDATE users SET profile=$1, team=$2, type=$3, updated_at=NOW() WHERE id=$4`        |
| countAdmins           | Contar admins ativos (para regra de segurança) | `SELECT COUNT(*) FROM users WHERE profile='Admin' AND deleted_at IS NULL`          |

---

## 7. Exemplos de Entrada / Saída

### 7.1 PATCH /api/users/clxabc123 — atribuir perfil (HTTP 200)

**Entrada:**
```json
{ "profile": "Leadership" }
```

**Saída:**
```json
{
  "data": {
    "id": "clxabc123",
    "profile": "Leadership",
    "team": [],
    "type": []
  },
  "message": "User updated successfully."
}
```

### 7.2 PATCH — atribuir time e tipo (HTTP 200)

**Entrada:**
```json
{ "team": ["Pre-Sales"], "type": ["Tech", "Business"] }
```

### 7.3 Tentativa de remover último Admin (HTTP 400)

```json
{
  "error": {
    "code": "LAST_ADMIN_PROTECTION",
    "message": "Cannot change profile: at least one Admin must remain in the system."
  }
}
```

### 7.4 Body vazio (HTTP 400)

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "At least one field must be provided." } }
```

### 7.5 Usuário não encontrado (HTTP 404)

```json
{ "error": { "code": "NOT_FOUND", "message": "User not found." } }
```

---

## 8. Passos de Implementação

1. Adicionar `UpdateUserSchema` e `UpdateUserDTO` ao `src/modules/users/dto.ts`.
2. Adicionar `updateUserAttributes(id, dto)` ao `UsersRepository`:
   - Usa `prisma.user.update` com apenas os campos presentes no DTO
   - Retorna `null` se usuário não encontrado ou deletado
3. Adicionar `updateUser(id, dto)` ao `UsersService`:
   - Verificar se usuário existe → HTTP 404 se não
   - Se `profile` está sendo alterado de `Admin` para outro, verificar `countAdmins() > 1`
   - Chamar `updateUserAttributes`
4. Adicionar `PATCH /:id` ao `UsersController` com validação Zod do body.
5. Registrar rota:
   ```typescript
   router.patch('/api/users/:id', requireAuth, requireProfile('Admin'), usersController.update);
   ```
6. Adicionar testes ao `users.test.ts`.

---

## 9. Informações Úteis

### 9.1 Novas Entidades

Nenhuma nova entidade de banco.

### 9.2 Constantes Necessáveis

```typescript
export const VALID_PROFILES = ['Admin', 'Leadership', 'Frontline'] as const;
export const VALID_TEAMS    = ['Pre-Sales', 'Post-Sales'] as const;
export const VALID_TYPES    = ['Tech', 'Business'] as const;
```

### 9.3 Observações Técnicas

- **Decisão pendente:** a alteração de `profile` ou `team` deve invalidar a sessão ativa do usuário para que as novas permissões entrem em vigor imediatamente. Estratégia sugerida: adicionar campo `tokenVersion` (int) na tabela `users` e incrementá-lo no update; o JWT inclui esse campo e o middleware de auth verifica se coincide. Esta implementação está **fora do escopo desta spec** mas deve ser avaliada pelo desenvolvedor.
- O body do PATCH é **parcial**: campos não enviados são ignorados. Usar `prisma.user.update` com spread do DTO filtrado.
- `team: []` e `type: []` são válidos e significam "remover todos" — isso é intencional (RN da story assign-team).

### 9.4 Referências de Código

- `documentos/negocio/USER-CONFIGURATION-assign-profile.md`
- `documentos/negocio/USER-CONFIGURATION-assign-team.md`
- `documentos/negocio/USER-CONFIGURATION-assign-type.md`
- [USER-CONFIGURATION-view-user-list-tech.md](USER-CONFIGURATION-view-user-list-tech.md) — módulo `users` base

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Elevação de perfil
  Given usuário tem profile = "Frontline"
  When Admin envia PATCH /api/users/:id com profile = "Leadership"
  Then o servidor retorna HTTP 200
   And GET /api/users retorna o usuário com profile = "Leadership"

Scenario: Rebaixamento de perfil
  Given usuário tem profile = "Leadership"
  When Admin envia PATCH com profile = "Frontline"
  Then o campo profile é atualizado para "Frontline"

Scenario: Atribuição de times
  Given usuário tem team = []
  When Admin envia PATCH com team = ["Pre-Sales"]
  Then o campo team é atualizado para ["Pre-Sales"]

Scenario: Atribuição de múltiplos tipos
  Given usuário tem type = []
  When Admin envia PATCH com type = ["Tech", "Business"]
  Then o campo type contém ambos os valores

Scenario: Remoção de time
  Given usuário tem team = ["Pre-Sales"]
  When Admin envia PATCH com team = []
  Then o campo team volta a []

Scenario: Proteção do último Admin
  Given apenas 1 usuário tem profile = "Admin"
  When Admin tenta PATCH nesse usuário com profile = "Leadership"
  Then retorna HTTP 400 com code LAST_ADMIN_PROTECTION

Scenario: Usuário não encontrado
  Given ID de usuário não existe
  When Admin envia PATCH
  Then retorna HTTP 404

Scenario: Acesso negado para não-Admin
  Given usuário com profile = "Leadership"
  When tenta PATCH /api/users/:id
  Then retorna HTTP 403
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial — agrupa assign-profile, assign-team, assign-type |

---
