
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

* **Strategy:** [ ] Nova [ ] Modificar [x] N/S — Não se aplica
* **Use Case:** [ ] Nova [x] Modificar [ ] N/S — Modificação do `AuthService.handleGoogleCallback` para incluir atribuição automática de perfil
* **Endpoint:** [ ] Nova [ ] Modificar [x] N/S — Nenhum endpoint novo; lógica embutida no callback existente (spec 1.1)
* **Step:** [ ] Nova [x] Modificar [ ] N/S — Upsert de usuário agora inclui `profile = "Frontline"` no campo padrão
* **core/dataprovider:** [ ] Nova [x] Modificar [ ] N/S — `AuthRepository.upsertUser` garante `profile = "Frontline"` na criação
* **core/database:** [ ] Nova [x] Modificar [ ] N/S — Constraint NOT NULL no campo `profile` da tabela `users`

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Modificação do `upsertUser` no `AuthRepository`: ao criar novo registro, setar `profile = "Frontline"` por padrão
2. Garantia de que `team` e `type` são inicializados como `null` na criação
3. Constraint `NOT NULL` no campo `profile` da migration da tabela `users` (criada na spec 1.1, reforçada aqui)
4. Valor default `"Frontline"` no schema Prisma para o campo `profile`
5. Lógica de upsert idempotente: em logins subsequentes o `profile` existente não é sobrescrito
6. Testes cobrindo os 3 cenários BDD

### 2.2 Não inclui

1. Tela ou notificação visível ao usuário — atribuição é transparente no backend
2. Configuração manual de perfil — coberta pela Phase 3 (User Configuration)
3. Lógica de elevação de perfil para Admin/Leadership — coberta pela spec 3.2

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta (descrição clara e verificável)                                                         |
| ------ | ----------- | -------------------------------------------------------------------------------------------- |
| RNF-T1 | Integridade | 100% dos registros de usuário criados com `profile = "Frontline"` — constraint NOT NULL garante |
| RNF-T2 | Concorrência| Upsert idempotente: múltiplos logins simultâneos do mesmo e-mail resultam em um único registro |
| RNF-T3 | Qualidade   | Build sem erros TypeScript após as modificações                                              |

---

## 4. Contratos (Interfaces)

### 4.1 Modificação do DTO de criação de usuário

```typescript
// src/modules/auth/dto.ts — adição do campo profile com default
export interface CreateUserDTO {
  googleId?: string;
  email:     string;
  name:      string;
  picture:   string;
  profile:   'Admin' | 'Leadership' | 'Frontline'; // default: 'Frontline'
  team:      string[] | null;                       // default: null
  type:      string[] | null;                       // default: null
}
```

### 4.2 Tipo Profile

```typescript
// src/shared/types/profile.ts
export type Profile = 'Admin' | 'Leadership' | 'Frontline';
export const DEFAULT_PROFILE: Profile = 'Frontline';
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

```prisma
// prisma/schema.prisma — atualização do model User (criado na spec 1.1)
model User {
  id        String    @id @default(cuid())
  email     String    @unique
  name      String
  picture   String
  profile   String    @default("Frontline")   // NOT NULL com default
  team      String[]  @default([])            // array vazio = sem time
  type      String[]  @default([])            // array vazio = sem tipo
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt      @map("updated_at")
  deletedAt DateTime?                 @map("deleted_at")

  @@map("users")
}
```

> **Nota:** `team` e `type` armazenados como arrays PostgreSQL (`String[]`). Valor `[]` representa "não atribuído" (exibido como "Not assigned" na UI). Valor `null` não é usado — array vazio é o estado inicial.

### 5.2 Plano de Rollback

```bash
npx prisma migrate resolve --rolled-back <migration_name>
```
```sql
-- down: remover default do campo profile (se necessário reverter isoladamente)
ALTER TABLE users ALTER COLUMN profile DROP DEFAULT;
```

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome da consulta | Objetivo                                             | SQL                                                                                                         |
| ---------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| upsertUser       | Criar usuário com Frontline OU recuperar existente   | `INSERT INTO users (..., profile) VALUES (..., 'Frontline') ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, picture = EXCLUDED.picture, updated_at = NOW() RETURNING *` |

---

## 7. Exemplos de Entrada / Saída

### 7.1 Primeiro login — usuário criado

**Entrada (GoogleProfileDTO):**
```json
{
  "email": "joao@empresa.com",
  "name": "João Silva",
  "picture": "https://..."
}
```

**Saída (User criado no banco):**
```json
{
  "id": "clxabc123",
  "email": "joao@empresa.com",
  "name": "João Silva",
  "picture": "https://...",
  "profile": "Frontline",
  "team": [],
  "type": [],
  "createdAt": "2026-03-20T10:00:00Z",
  "updatedAt": "2026-03-20T10:00:00Z",
  "deletedAt": null
}
```

### 7.2 Login subsequente — usuário recuperado (perfil preservado)

```json
{
  "id": "clxabc123",
  "email": "joao@empresa.com",
  "profile": "Leadership",
  "team": ["Pre-Sales"],
  "type": ["Tech"]
}
```

---

## 8. Passos de Implementação

1. **Atualizar `prisma/schema.prisma`** — adicionar `@default("Frontline")` no campo `profile` e definir `team` e `type` como `String[]` com `@default([])`.

2. **Executar migration**:
   ```bash
   npx prisma migrate dev --name add_profile_default_frontline
   ```

3. **Atualizar `src/modules/auth/dto.ts`** — adicionar tipo `Profile` e `CreateUserDTO` com os defaults documentados.

4. **Atualizar `src/modules/auth/repository.ts`**:
   - `upsertUser`: no `create` do prisma.user.upsert, garantir `profile: 'Frontline'`, `team: []`, `type: []`
   - No `update` (logins subsequentes): atualizar apenas `name`, `picture` e `updatedAt` — **nunca sobrescrever `profile`, `team` ou `type`**

5. **Atualizar testes em `src/modules/auth/auth.test.ts`** — adicionar cenários:
   - Primeiro login: verifica `profile === 'Frontline'`, `team === []`, `type === []`
   - Login subsequente com `profile = 'Leadership'`: verifica que perfil não é resetado
   - Race condition: dois upserts simultâneos resultam em um único registro

---

## 9. Informações Úteis

### 9.1 Novas Entidades

Nenhuma nova entidade. Modificação apenas do model `User` existente.

### 9.2 Constantes Necessárias

```typescript
// src/shared/types/profile.ts
export const PROFILES = ['Admin', 'Leadership', 'Frontline'] as const;
export type Profile = (typeof PROFILES)[number];
export const DEFAULT_PROFILE: Profile = 'Frontline';
```

### 9.3 Observações Técnicas

- O `upsert` do Prisma usa `where: { email }`, `create: { ..., profile: DEFAULT_PROFILE }`, `update: { name, picture, updatedAt }`. O campo `profile` **não entra no bloco `update`** para preservar alterações feitas pelo Admin.
- Arrays vazios `[]` em PostgreSQL são distintos de `NULL`. A UI converte `[]` para "Not assigned" no frontend.
- A constraint NOT NULL com default elimina a possibilidade de usuário sem perfil mesmo em falhas de aplicação.

### 9.4 Referências de Código

- [AUTHENTICATION-USER-ONBOARDING-google-sso-signin-tech.md](AUTHENTICATION-USER-ONBOARDING-google-sso-signin-tech.md) — spec que criou o módulo `auth` e o `upsertUser` original
- `documentos/negocio/AUTHENTICATION-USER-ONBOARDING-auto-frontline-profile.md`

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Primeiro login atribui perfil Frontline
  Given um usuário se autentica pelo Google SSO pela primeira vez
  When o sistema processa o callback de autenticação
  Then um registro é criado no banco com profile = "Frontline"
   And team = [] e type = []

Scenario: Login subsequente preserva perfil existente
  Given um usuário já possui registro com profile = "Leadership"
  When ele faz login novamente
  Then o registro é recuperado sem alteração
   And profile permanece "Leadership"

Scenario: Múltiplos logins simultâneos resultam em registro único
  Given dois callbacks de autenticação do mesmo e-mail chegam simultaneamente
  When o sistema processa ambos os upserts
  Then apenas um registro existe no banco para esse e-mail
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial    |

---
