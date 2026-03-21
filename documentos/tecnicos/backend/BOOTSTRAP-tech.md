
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

* **Strategy:** [ ] Nova [ ] Modificar [x] N/S — Não se aplica (bootstrap não é feature)
* **Use Case:** [ ] Nova [ ] Modificar [x] N/S — Não se aplica
* **Endpoint:** [ ] Nova [ ] Modificar [x] N/S — Não se aplica (sem endpoints de negócio nesta fase)
* **Step:** [ ] Nova [ ] Modificar [x] N/S — Não se aplica
* **core/dataprovider:** [x] Nova [ ] Modificar [ ] N/S — Setup Prisma + conexão PostgreSQL
* **core/database:** [x] Nova [ ] Modificar [ ] N/S — Configuração inicial sem migrations de domínio

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Scaffolding completo da estrutura de pastas `src/` conforme SYSTEM_RULES Seção 2
2. Configuração TypeScript strict (`tsconfig.json` com `"strict": true` e paths absolutos `@/`)
3. Configuração ESLint com regras TypeScript + Prettier
4. Configuração Vitest como framework de testes + Supertest para testes HTTP
5. Setup Prisma com PostgreSQL: `schema.prisma` base, script de conexão em `src/config/database.ts`
6. Middleware global de tratamento de erros seguindo o formato padrão de resposta (SYSTEM_RULES Seção 5)
7. `src/app.ts` — bootstrap Express com middlewares globais registrados
8. `src/routes/index.ts` — roteador central vazio, pronto para receber módulos
9. Variáveis de ambiente base documentadas em `.env.example`
10. Scripts npm definidos: `dev`, `build`, `start`, `test`, `test:coverage`

### 2.2 Não inclui

1. Migrations de domínio (tabelas de negócio) — geradas nas fases seguintes
2. Qualquer endpoint de negócio
3. Autenticação / JWT — coberto na Phase 1
4. Seeds de dados — cobertos nas fases de Rules Configuration

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria    | Meta (descrição clara e verificável)                                                         |
| ------ | ------------ | -------------------------------------------------------------------------------------------- |
| RNF-T1 | Qualidade    | Build sem erros de TypeScript (`tsc --noEmit` retorna 0)                                     |
| RNF-T2 | Qualidade    | ESLint sem erros ou warnings em todos os arquivos `src/`                                     |
| RNF-T3 | Segurança    | Stack trace nunca exposto em respostas HTTP — middleware de erro sanitiza antes de responder  |
| RNF-T4 | Configuração | Toda variável sensível em `.env`; `.env` listado em `.gitignore`                             |
| RNF-T5 | Testabilidade| `npm run test` executa com sucesso (pelo menos o teste de healthcheck)                       |

---

## 4. Contratos (Interfaces)

### 4.1 Formato padrão de resposta (global)

```typescript
// src/shared/utils/response.ts
export interface SuccessResponse<T> {
  data: T;
  message?: string;
}

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
  };
}
```

### 4.2 Interface do middleware de erro

```typescript
// src/shared/middlewares/errorHandler.ts
import { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
): void;
```

### 4.3 AppError customizado

```typescript
// src/shared/errors/AppError.ts
export class AppError extends Error {
  constructor(
    public readonly code: string,
    public readonly message: string,
    public readonly statusCode: number = 400,
  ) {}
}
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

```prisma
// prisma/schema.prisma — base, sem modelos de domínio ainda
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

> Migrations de domínio são criadas a partir da Phase 1.

### 5.2 Plano de Rollback

Não aplicável nesta fase — nenhuma migration de schema executada.

---

## 6. Consultas SQL Implementadas (se aplicável)

Não aplicável nesta fase.

---

## 7. Exemplos de Entrada / Saída

### 7.1 GET /health — verificação de saúde da aplicação

**Saída (HTTP 200):**
```json
{
  "data": { "status": "ok" },
  "message": "Service is running"
}
```

### 7.2 Resposta de erro genérico (HTTP 500)

```json
{
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "An unexpected error occurred."
  }
}
```

---

## 8. Passos de Implementação

1. **Inicializar projeto** — `npm init -y`, instalar dependências base:
   ```bash
   npm install express prisma @prisma/client zod
   npm install -D typescript @types/express @types/node ts-node-dev
   npm install -D eslint prettier eslint-config-prettier @typescript-eslint/eslint-plugin @typescript-eslint/parser
   npm install -D vitest supertest @types/supertest
   ```

2. **Configurar TypeScript** — criar `tsconfig.json`:
   ```json
   {
     "compilerOptions": {
       "strict": true,
       "target": "ES2022",
       "module": "commonjs",
       "outDir": "dist",
       "rootDir": "src",
       "baseUrl": ".",
       "paths": { "@/*": ["src/*"] },
       "esModuleInterop": true
     }
   }
   ```

3. **Criar estrutura de pastas**:
   ```
   src/
   ├── config/
   │   └── database.ts
   ├── modules/          (vazio — preenchido por fase)
   ├── shared/
   │   ├── errors/
   │   │   └── AppError.ts
   │   ├── middlewares/
   │   │   └── errorHandler.ts
   │   └── utils/
   │       └── response.ts
   ├── routes/
   │   └── index.ts
   └── app.ts
   ```

4. **Implementar `src/config/database.ts`** — instância singleton do Prisma Client com log em desenvolvimento.

5. **Implementar `src/shared/errors/AppError.ts`** — classe de erro customizado.

6. **Implementar `src/shared/middlewares/errorHandler.ts`** — captura `AppError` (retorna `statusCode` e `code`) e erros genéricos (retorna HTTP 500 sem stack trace).

7. **Implementar `src/shared/utils/response.ts`** — helpers `sendSuccess` e `sendError`.

8. **Implementar `src/app.ts`**:
   - `express.json()` e `express.urlencoded()`
   - Rota `GET /health`
   - `router` central
   - `errorHandler` como último middleware

9. **Implementar `src/routes/index.ts`** — exporta `router` Express vazio.

10. **Configurar `.env.example`**:
    ```
    DATABASE_URL=postgresql://user:password@localhost:5432/knowledge_map
    PORT=3000
    NODE_ENV=development
    ```

11. **Configurar scripts em `package.json`**:
    ```json
    {
      "scripts": {
        "dev": "ts-node-dev --respawn src/app.ts",
        "build": "tsc",
        "start": "node dist/app.js",
        "test": "vitest run",
        "test:coverage": "vitest run --coverage"
      }
    }
    ```

12. **Escrever teste de healthcheck** — `src/app.test.ts`:
    - `GET /health` retorna HTTP 200 com `{ data: { status: "ok" } }`
    - Middleware de erro retorna HTTP 500 para exceções não tratadas

---

## 9. Informações Úteis

### 9.1 Novas Entidades

Não aplicável nesta fase.

### 9.2 Constantes Necessárias

```typescript
// src/shared/errors/errorCodes.ts
export const GLOBAL_ERRORS = {
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
} as const;
```

### 9.3 Observações Técnicas

- O Prisma Client deve ser instanciado uma única vez (singleton) para evitar múltiplas conexões em desenvolvimento com hot-reload.
- O `errorHandler` deve ser o **último** middleware registrado no `app.ts`.
- Em `NODE_ENV=production`, o middleware de erro nunca deve incluir `stack` na resposta.
- O `GET /health` não requer autenticação — serve para probes de infraestrutura (ex.: Kubernetes liveness probe).

### 9.4 Referências de Código

- `documentos/definicoes/SYSTEM_RULES.md` — Seções 2, 5, 6, 9 como fonte de convenções
- `documentos/definicoes/IMPLEMENTATION-ORDER.md` — Phase 0 como origem deste documento

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Healthcheck retorna sucesso
  Given a aplicação está rodando
  When o cliente envia GET /health
  Then o servidor retorna HTTP 200
   And o corpo contém { "data": { "status": "ok" } }

Scenario: Middleware de erro trata exceção não capturada
  Given a aplicação está rodando
  When uma rota lança uma exceção não tratada
  Then o servidor retorna HTTP 500
   And o corpo contém { "error": { "code": "INTERNAL_SERVER_ERROR", ... } }
   And o stack trace não está presente na resposta

Scenario: AppError é tratado com statusCode correto
  Given uma rota lança AppError com statusCode 404 e code NOT_FOUND
  When o middleware de erro processa a exceção
  Then o servidor retorna HTTP 404
   And o corpo contém { "error": { "code": "NOT_FOUND", ... } }
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial    |

---
