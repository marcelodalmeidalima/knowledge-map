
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
* **Use Case:** [x] Nova [ ] Modificar [ ] N/S — Middleware `requireAuth`, `requireProfile` e `requireTeam` criados em `src/shared/middlewares/`
* **Endpoint:** [ ] Nova [ ] Modificar [x] N/S — Nenhum endpoint novo; middlewares aplicados a rotas existentes e futuras
* **Step:** [ ] Nova [ ] Modificar [x] N/S — Não se aplica
* **core/dataprovider:** [ ] Nova [ ] Modificar [x] N/S — Não se aplica (RBAC lê claims do JWT, sem consulta ao banco por requisição)
* **core/database:** [ ] Nova [ ] Modificar [x] N/S — Não se aplica

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Middleware `requireAuth` — valida JWT no header `Authorization: Bearer <token>`; rejeita com HTTP 401 se inválido/expirado
2. Middleware `requireProfile(allowedProfiles: Profile[])` — verifica claim `profile` do JWT; rejeita com HTTP 403 se perfil não autorizado
3. Middleware `requireTeam` — verifica que `team` do JWT não é vazio; rejeita com HTTP 403 com mensagem de orientação se `team = []`
4. Tabela de permissões por rota documentada e implementada (ver Seção 9.3)
5. Utilitário `src/shared/utils/jwt.ts` — funções `signToken`, `signRefreshToken`, `verifyToken`
6. Tipo `JwtPayload` com claims `sub`, `email`, `name`, `picture`, `profile`, `team`, `type`
7. Rota `POST /auth/refresh` para renovação de access token via refresh token
8. Testes de integração cobrindo os 4 cenários BDD

### 2.2 Não inclui

1. Renderização condicional da sidebar — escopo de frontend
2. Tela "Access Denied" — escopo de frontend
3. Invalidação de sessão ao alterar `profile`/`team` — coberta na spec 3.2 (User Configuration)
4. Lógica de self-assessment e dashboard — as proteções de rota são aplicadas nessas specs futuras

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria  | Meta (descrição clara e verificável)                                                        |
| ------ | ---------- | ------------------------------------------------------------------------------------------- |
| RNF-T1 | Segurança  | 100% das rotas protegidas validadas no servidor — nunca apenas no cliente                   |
| RNF-T2 | Segurança  | JWT verificado com `JWT_SECRET` do `.env`; requisições com token inválido rejeitadas HTTP 401 |
| RNF-T3 | Segurança  | Acesso a rota não autorizada retorna HTTP 403 (nunca 200 ou 404 para mascarar a existência)  |
| RNF-T4 | Qualidade  | Zero ocorrências de acesso não autorizado em testes de integração                           |

---

## 4. Contratos (Interfaces)

### 4.1 JwtPayload

```typescript
// src/shared/types/jwt.ts
import { Profile } from './profile';

export interface JwtPayload {
  sub:     string;   // user.id
  email:   string;
  name:    string;
  picture: string;
  profile: Profile;
  team:    string[]; // ex: ["Pre-Sales", "Post-Sales"] ou []
  type:    string[]; // ex: ["Tech", "Business"] ou []
  iat?:    number;
  exp?:    number;
}
```

### 4.2 Middleware requireAuth

```typescript
// src/shared/middlewares/requireAuth.ts
import { Request, Response, NextFunction } from 'express';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void;
```

### 4.3 Middleware requireProfile

```typescript
// src/shared/middlewares/requireProfile.ts
import { Profile } from '@/shared/types/profile';

export function requireProfile(
  ...allowedProfiles: Profile[]
): (req: Request, res: Response, next: NextFunction) => void;
```

### 4.4 Middleware requireTeam

```typescript
// src/shared/middlewares/requireTeam.ts
export function requireTeam(req: Request, res: Response, next: NextFunction): void;
```

### 4.5 Utilitário JWT

```typescript
// src/shared/utils/jwt.ts
export function signToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string;
export function signRefreshToken(userId: string): string;
export function verifyToken(token: string): JwtPayload;
export function verifyRefreshToken(token: string): { sub: string };
```

### 4.6 Endpoint de refresh

```typescript
// POST /auth/refresh
// Body: { refreshToken: string }
// Response 200: AuthTokensDTO
// Response 401: token inválido/expirado
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

Não aplicável — RBAC lê exclusivamente os claims do JWT, sem consulta ao banco por requisição.

### 5.2 Plano de Rollback

Não aplicável.

---

## 6. Consultas SQL Implementadas (se aplicável)

Não aplicável nesta spec.

---

## 7. Exemplos de Entrada / Saída

### 7.1 Acesso autorizado

```
GET /api/rules
Authorization: Bearer eyJhbGci...
```
**Resposta (HTTP 200):** payload da rota

### 7.2 Token ausente ou inválido (HTTP 401)

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authentication required."
  }
}
```

### 7.3 Perfil não autorizado (HTTP 403)

```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "You do not have permission to access this resource."
  }
}
```

### 7.4 Usuário sem time (HTTP 403)

```json
{
  "error": {
    "code": "TEAM_NOT_ASSIGNED",
    "message": "Your account does not have a team assigned. Please contact an administrator."
  }
}
```

### 7.5 POST /auth/refresh — entrada

```json
{ "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..." }
```

**Resposta (HTTP 200):**
```json
{
  "data": {
    "accessToken": "eyJhbGci...",
    "refreshToken": "dGhpcyBpcyBh..."
  }
}
```

---

## 8. Passos de Implementação

1. **Criar `src/shared/types/jwt.ts`** — definir `JwtPayload` com todos os claims.

2. **Criar `src/shared/utils/jwt.ts`**:
   - `signToken`: usa `jwt.sign` com `JWT_SECRET` e `JWT_EXPIRES_IN` do `.env`
   - `signRefreshToken`: usa `REFRESH_TOKEN_SECRET` e `REFRESH_TOKEN_EXPIRES_IN`
   - `verifyToken` / `verifyRefreshToken`: lança `AppError(UNAUTHORIZED, ...)` se inválido

3. **Atualizar `src/modules/auth/service.ts`** — substituir chamadas de geração de token pelos utilitários de `jwt.ts`.

4. **Criar `src/shared/middlewares/requireAuth.ts`**:
   - Extrai token do header `Authorization: Bearer <token>`
   - Chama `verifyToken(token)` e popula `req.user`
   - Em caso de erro, retorna HTTP 401

5. **Criar `src/shared/middlewares/requireProfile.ts`**:
   - Verifica `req.user.profile` está em `allowedProfiles`
   - Retorna HTTP 403 se não autorizado

6. **Criar `src/shared/middlewares/requireTeam.ts`**:
   - Verifica `req.user.team.length > 0`
   - Retorna HTTP 403 com código `TEAM_NOT_ASSIGNED` se vazio

7. **Criar endpoint `POST /auth/refresh`** em `src/modules/auth/controller.ts`:
   - Valida body com Zod: `{ refreshToken: z.string().min(1) }`
   - Chama `verifyRefreshToken`, busca usuário no banco, emite novos tokens

8. **Registrar rota de refresh** em `src/routes/index.ts`:
   ```typescript
   router.post('/auth/refresh', authController.refresh);
   ```

9. **Aplicar middlewares nas rotas futuras** seguindo a tabela de permissões (Seção 9.3).

10. **Escrever testes** em `src/modules/auth/auth.test.ts` + `src/shared/middlewares/rbac.test.ts`.

---

## 9. Informações Úteis

### 9.1 Novas Entidades

Nenhuma nova entidade de banco.

### 9.2 Constantes Necessárias

```typescript
// src/shared/errors/errorCodes.ts — adições
export const AUTH_ERRORS = {
  ...AUTH_ERRORS, // existentes da spec 1.1
  TEAM_NOT_ASSIGNED: 'TEAM_NOT_ASSIGNED',
} as const;
```

### 9.3 Tabela de Permissões por Rota

| Rota (prefixo)             | requireAuth | requireProfile                  | requireTeam |
| -------------------------- | ----------- | ------------------------------- | ----------- |
| `GET /health`              | ❌          | ❌                              | ❌          |
| `GET /auth/google`         | ❌          | ❌                              | ❌          |
| `GET /auth/google/callback`| ❌          | ❌                              | ❌          |
| `POST /auth/refresh`       | ❌          | ❌                              | ❌          |
| `GET /api/rules/*`         | ✅          | Admin                           | ❌          |
| `GET /api/users`           | ✅          | Admin                           | ❌          |
| `PATCH /api/users/:id`     | ✅          | Admin                           | ❌          |
| `GET/POST/PUT/DELETE /api/categories/*` | ✅ | Leadership, Admin          | ❌          |
| `GET/POST/PUT/DELETE /api/items/*`      | ✅ | Leadership, Admin          | ❌          |
| `GET /api/assessments`     | ✅          | Frontline, Leadership, Admin    | ✅          |
| `PATCH /api/assessments`   | ✅          | Frontline, Leadership, Admin    | ✅          |
| `GET /api/dashboard/*`     | ✅          | Frontline, Leadership, Admin    | ✅          |

### 9.4 Observações Técnicas

- `req.user` é tipado via module augmentation do Express (`declare global namespace Express`), permitindo acesso seguro em controllers e middlewares subsequentes.
- Middlewares devem ser encadeados na ordem: `requireAuth` → `requireProfile` → `requireTeam`. Um middleware só é executado se o anterior chamou `next()`.
- O refresh token deve ser armazenado em cookie `httpOnly` no frontend (escopo de frontend); o backend valida apenas a assinatura e validade.
- Nunca aceitar `user_id` como parâmetro de request — sempre extrair de `req.user.sub`.

### 9.5 Referências de Código

- [AUTHENTICATION-USER-ONBOARDING-google-sso-signin-tech.md](AUTHENTICATION-USER-ONBOARDING-google-sso-signin-tech.md)
- [AUTHENTICATION-USER-ONBOARDING-auto-frontline-profile-tech.md](AUTHENTICATION-USER-ONBOARDING-auto-frontline-profile-tech.md)
- `documentos/negocio/AUTHENTICATION-USER-ONBOARDING-role-based-access-control.md`

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Frontline acessa apenas rotas permitidas
  Given o usuário tem profile = "Frontline" e team = ["Pre-Sales"]
  When envia requisição autenticada para GET /api/assessments
  Then o servidor retorna HTTP 200

Scenario: Acesso negado por URL (perfil insuficiente)
  Given o usuário tem profile = "Frontline"
  When envia requisição autenticada para GET /api/rules/weights
  Then o servidor retorna HTTP 403
   And o body contém code = "FORBIDDEN"

Scenario: Admin acessa todas as rotas
  Given o usuário tem profile = "Admin"
  When envia requisição autenticada para GET /api/users
  Then o servidor retorna HTTP 200

Scenario: Usuário sem time tenta acessar Self-Assessment
  Given o usuário tem profile = "Frontline" e team = []
  When envia requisição autenticada para GET /api/assessments
  Then o servidor retorna HTTP 403
   And o body contém code = "TEAM_NOT_ASSIGNED"

Scenario: Token ausente retorna 401
  Given nenhum token é enviado no header Authorization
  When envia requisição para GET /api/assessments
  Then o servidor retorna HTTP 401
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial    |

---
