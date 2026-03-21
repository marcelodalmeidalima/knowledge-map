
# MODELO DE DOCUMENTAÇÃO — REFINAMENTO TÉCNICO

---

## 0. Metadados

| Campo           | Valor                                              |
| --------------- | -------------------------------------------------- |
| Projeto         | Knowledge Map                                      |
| Autor           | IA — gerado via Prompt-002                         |
| Data            | 2026-03-20                                         |
| Versão do doc   | v1.0                                               |
| Branch alvo     | develop                                            |

---

## 1. Identificação de Modificações

* **Strategy:** [ ] Nova [ ] Modificar [ ] N/S — N/S (padrão MVC em camadas; não usa Strategy pattern)
* **Use Case:** [x] Nova [ ] Modificar [ ] N/S — Criação do módulo `auth` com fluxo completo de Google SSO
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `GET /auth/google` (inicia OAuth) e `GET /auth/google/callback` (callback OAuth)
* **Step:** [x] Nova [ ] Modificar [ ] N/S — Upsert de usuário no primeiro/demais logins
* **core/dataprovider:** [x] Nova [ ] Modificar [ ] N/S — `src/modules/auth/repository.ts` — findOrCreate de usuário por e-mail
* **core/database:** [x] Nova [ ] Modificar [ ] N/S — Migration Prisma: tabela `users`

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Módulo `src/modules/auth/` com arquivos: `controller.ts`, `service.ts`, `repository.ts`, `dto.ts`, `auth.test.ts`
2. Rota `GET /auth/google` — redireciona o usuário para o fluxo de autorização do Google (OAuth 2.0 com PKCE)
3. Rota `GET /auth/google/callback` — recebe o código de autorização, troca por tokens Google, executa upsert do usuário e emite JWT + refresh token
4. Proteção CSRF no endpoint de callback
5. Emissão de JWT com claims `profile` e `team` e refresh token separado
6. Redirecionamento automático para tela principal se sessão já ativa (middleware de guarda de rota)
7. Tratamento e resposta de erro quando o fluxo OAuth falha (recusa, erro de rede, token inválido)
8. Migration Prisma: tabela `users` com campos obrigatórios e soft delete
9. Whitelist de domínios de e-mail configurável via variável de ambiente `ALLOWED_EMAIL_DOMAINS`
10. Validação de inputs com **Zod**; variáveis sensíveis exclusivamente em `.env`
11. Testes com Vitest + Supertest cobrindo os 3 cenários BDD (login com sucesso, sessão já ativa, falha OAuth)

### 2.2 Não inclui

1. UI / frontend — tela de login com botão "Sign in with Google"
2. RBAC / controle de acesso por papel — coberto por story separada (US-03)
3. Outros provedores de identidade (apenas Google SSO)
4. Configuração do projeto OAuth 2.0 no Google Cloud Console — responsabilidade do desenvolvedor
5. Funcionalidade de logout — escopo de story separada

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria       | Meta (descrição clara e verificável)                                                        |
| ------ | --------------- | ------------------------------------------------------------------------------------------- |
| RNF-T1 | Performance     | Tempo médio do fluxo completo de login (clique → redirecionamento pós-autenticação) < 3 s   |
| RNF-T2 | Disponibilidade | Taxa de falha no fluxo de autenticação < 1% em condições normais de rede                    |
| RNF-T3 | Segurança       | Nenhuma credencial sensível (Client Secret, tokens) exposta no frontend ou em logs           |
| RNF-T4 | Segurança       | PKCE implementado no fluxo OAuth 2.0                                                        |
| RNF-T5 | Segurança       | Proteção CSRF ativa no endpoint de callback                                                 |
| RNF-T6 | Segurança       | JWT assinado com algoritmo HS256 ou RS256; expiração ≤ 1 hora; refresh token ≤ 7 dias       |
| RNF-T7 | Segurança       | Whitelist de domínios validada antes de criar/recuperar o usuário                           |
| RNF-T8 | Conformidade    | Apenas `name`, `email` e `picture` armazenados do perfil Google (dados mínimos necessários) |
| RNF-T9 | Qualidade       | 100% de cobertura dos cenários descritos nos critérios de aceite e BDD                      |

---

## 4. Contratos (Interfaces)

### 4.1 DTO de entrada — Callback OAuth

```typescript
// src/modules/auth/dto.ts
import { z } from 'zod';

export const GoogleCallbackQuerySchema = z.object({
  code:  z.string().min(1),
  state: z.string().min(1), // usado para validação CSRF/PKCE
});

export type GoogleCallbackQuery = z.infer<typeof GoogleCallbackQuerySchema>;
```

### 4.2 DTO de saída — Token de sessão

```typescript
// src/modules/auth/dto.ts
export interface AuthTokensDTO {
  accessToken:  string; // JWT com claims: sub, email, name, picture, profile, team, iat, exp
  refreshToken: string;
}
```

### 4.3 DTO interno — Perfil Google

```typescript
// src/modules/auth/dto.ts
export interface GoogleProfileDTO {
  googleId: string;
  email:    string;
  name:     string;
  picture:  string;
}
```

### 4.4 Interface do Service

```typescript
// src/modules/auth/service.ts (interface implícita)
interface AuthService {
  getGoogleAuthUrl(): string;
  handleGoogleCallback(code: string, state: string): Promise<AuthTokensDTO>;
}
```

### 4.5 Interface do Repository

```typescript
// src/modules/auth/repository.ts (interface implícita)
interface AuthRepository {
  findUserByEmail(email: string): Promise<User | null>;
  upsertUser(profile: GoogleProfileDTO): Promise<User>;
}
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

```sql
-- migration: create_users_table
-- Gerenciada via Prisma migrate

-- Schema Prisma equivalente:
-- model User {
--   id         String    @id @default(cuid())
--   email      String    @unique
--   name       String
--   picture    String
--   profile    String?   -- perfil do usuário (definido em US-02)
--   team       String?   -- time do usuário (definido em US-02)
--   type       String?   -- tipo do usuário (definido em US-02)
--   createdAt  DateTime  @default(now()) @map("created_at")
--   updatedAt  DateTime  @updatedAt      @map("updated_at")
--   deletedAt  DateTime?                 @map("deleted_at")
--
--   @@map("users")
-- }
```

> Arquivo Prisma: `src/database/migrations/<timestamp>_create_users_table/migration.sql`

### 5.2 Plano de Rollback

```sql
-- down migration
DROP TABLE IF EXISTS users;
```

Via Prisma:
```bash
npx prisma migrate resolve --rolled-back <migration_name>
```

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome da consulta     | Objetivo                                                   | SQL                                                                                                                                              |
| -------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| findUserByEmail      | Localizar usuário ativo pelo e-mail                        | `SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL LIMIT 1`                                                                           |
| upsertUser           | Criar usuário no 1.º login ou retornar existente no login subsequente | `INSERT INTO users (id, email, name, picture, created_at, updated_at) VALUES (...) ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, picture = EXCLUDED.picture, updated_at = NOW() RETURNING *` |

> Na prática estas queries são geradas pelo Prisma Client; os SQLs acima são referência.

---

## 7. Exemplos de Entrada / Saída

### 7.1 Entrada — Callback OAuth

```
GET /auth/google/callback?code=4%2F0AX4XfWi...&state=xyz123abc
```

### 7.2 Saída — Login bem-sucedido (HTTP 200)

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
  },
  "message": "Autenticação realizada com sucesso."
}
```

### 7.3 Saída — Falha no fluxo OAuth (HTTP 401)

```json
{
  "error": {
    "code": "OAUTH_FLOW_FAILED",
    "message": "Não foi possível autenticar com o Google. Tente novamente."
  }
}
```

### 7.4 Saída — Domínio de e-mail não autorizado (HTTP 403)

```json
{
  "error": {
    "code": "EMAIL_DOMAIN_NOT_ALLOWED",
    "message": "Seu domínio de e-mail não está autorizado a acessar esta plataforma."
  }
}
```

---

## 8. Passos de Implementação

1. **Variáveis de ambiente** — Adicionar ao `.env` e ao schema de validação de config:
   ```
   GOOGLE_CLIENT_ID=
   GOOGLE_CLIENT_SECRET=
   GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
   ALLOWED_EMAIL_DOMAINS=empresa.com,outra.com
   JWT_SECRET=
   JWT_EXPIRES_IN=1h
   REFRESH_TOKEN_SECRET=
   REFRESH_TOKEN_EXPIRES_IN=7d
   ```

2. **Migration Prisma** — Criar model `User` em `prisma/schema.prisma` e executar:
   ```bash
   npx prisma migrate dev --name create_users_table
   ```

3. **DTO** — Criar `src/modules/auth/dto.ts` com os schemas Zod e tipos TypeScript definidos na Seção 4.

4. **Repository** — Criar `src/modules/auth/repository.ts`:
   - `findUserByEmail(email)` — usa `prisma.user.findFirst` onde `deletedAt` é null
   - `upsertUser(profile)` — usa `prisma.user.upsert` por `email`

5. **Service** — Criar `src/modules/auth/service.ts`:
   - `getGoogleAuthUrl()` — monta URL de autorização do Google com PKCE (gera `code_verifier` e `code_challenge`); salva state para CSRF
   - `handleGoogleCallback(code, state)`:
     1. Valida state (CSRF)
     2. Troca `code` por tokens Google (usando `code_verifier`)
     3. Busca perfil do usuário na API Google (`/oauth2/v2/userinfo`)
     4. Valida domínio do e-mail contra `ALLOWED_EMAIL_DOMAINS`
     5. Chama `repository.upsertUser(profile)`
     6. Emite JWT com claims `{ sub, email, name, picture, profile, team }` e refresh token
     7. Retorna `AuthTokensDTO`

6. **Controller** — Criar `src/modules/auth/controller.ts`:
   - `GET /auth/google` — chama `service.getGoogleAuthUrl()` e redireciona (HTTP 302)
   - `GET /auth/google/callback` — valida query com Zod (`GoogleCallbackQuerySchema`), chama `service.handleGoogleCallback()`, retorna `AuthTokensDTO` (HTTP 200) ou repassa erro

7. **Middleware de sessão ativa** — Criar `src/shared/middlewares/redirectIfAuthenticated.ts`:
   - Verifica se há JWT válido no header `Authorization`
   - Se válido, redireciona para `/` (HTTP 302)
   - Aplicar na rota `GET /auth/google`

8. **Rotas** — Registrar em `src/routes/index.ts`:
   ```typescript
   router.get('/auth/google',          redirectIfAuthenticated, authController.redirectToGoogle);
   router.get('/auth/google/callback', authController.handleCallback);
   ```

9. **Testes** — Criar `src/modules/auth/auth.test.ts` cobrindo os 3 cenários Gherkin (Seção 10).

---

## 9. Informações Úteis

### 9.1 Novas Entidades

```typescript
// Gerada pelo Prisma Client a partir do schema
export interface User {
  id:        string;
  email:     string;
  name:      string;
  picture:   string;
  profile:   string | null;
  team:      string | null;
  type:      string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}
```

### 9.2 Constantes Necessárias

```typescript
// src/shared/errors/errorCodes.ts
export const AUTH_ERRORS = {
  OAUTH_FLOW_FAILED:       'OAUTH_FLOW_FAILED',
  EMAIL_DOMAIN_NOT_ALLOWED:'EMAIL_DOMAIN_NOT_ALLOWED',
  INVALID_STATE:           'INVALID_STATE',
  TOKEN_EXPIRED:           'TOKEN_EXPIRED',
} as const;
```

### 9.3 Observações Técnicas

- **PKCE**: gerar `code_verifier` (random base64url, 43–128 chars) e `code_challenge = BASE64URL(SHA256(code_verifier))`. Armazenar `code_verifier` em sessão server-side (ou cookie httpOnly) para validação no callback.
- **CSRF state**: gerar token aleatório por tentativa de login, armazenar em cookie httpOnly, comparar no callback.
- **Scopes Google solicitados**: `openid email profile` — suficiente para obter `name`, `email` e `picture`.
- **Upsert**: usar `prisma.user.upsert` no `where: { email }` para evitar duplicatas entre logins.
- **JWT claims**: incluir `profile` e `team` no payload para evitar consulta ao banco a cada requisição autenticada.
- **Soft delete**: nunca excluir fisicamente registros de `users`; usar `deletedAt` para desativação.
- **Biblioteca recomendada**: `googleapis` (pacote oficial Google) ou `openid-client` para o fluxo OAuth 2.0 + PKCE no Node.js.

### 9.4 Referências de Código

- `documentos/negocio/AUTHENTICATION-USER-ONBOARDING-google-sso-signin.md` — documento de negócio de origem
- `documentos/definicoes/SYSTEM_RULES.md` — regras globais do sistema (stack, arquitetura, segurança)
- `documentos/definicoes/DESIGN_SYSTEM.md` — referência de estilo para a tela de login (escopo frontend)

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Login bem-sucedido via Google SSO
  Given o usuário não está autenticado e acessa GET /auth/google
  When ele autoriza o acesso com uma conta Google de domínio permitido
  Then o sistema executa upsert do usuário, emite accessToken e refreshToken
   And retorna HTTP 200 com AuthTokensDTO

Scenario: Redirecionamento com sessão já ativa
  Given o usuário possui JWT válido no header Authorization
  When ele acessa GET /auth/google
  Then o sistema retorna HTTP 302 redirecionando para a tela principal
   And o fluxo OAuth não é iniciado

Scenario: Falha no fluxo OAuth (recusa ou erro de rede)
  Given o usuário está na tela de login
  When ele recusa a autorização ou ocorre erro no callback OAuth
  Then o sistema retorna HTTP 401 com código OAUTH_FLOW_FAILED
   And nenhum registro de usuário é criado ou alterado

Scenario: Domínio de e-mail não autorizado
  Given o usuário autoriza o acesso com conta Google de domínio fora da whitelist
  When o callback OAuth é processado
  Then o sistema retorna HTTP 403 com código EMAIL_DOMAIN_NOT_ALLOWED
   And nenhum registro de usuário é criado
```

---

## 11. Changelog

| Versão | Data       | Autor                  | Alteração resumida |
| ------ | ---------- | ---------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial    |

---
