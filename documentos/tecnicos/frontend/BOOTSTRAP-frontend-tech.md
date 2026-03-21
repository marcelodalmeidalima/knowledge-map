
# MODELO DE DOCUMENTAÇÃO — REFINAMENTO TÉCNICO (FRONTEND)

---

## 0. Metadados

| Campo         | Valor                              |
| ------------- | ---------------------------------- |
| Projeto       | Knowledge Map                      |
| Autor         | IA — gerado via Prompt-003         |
| Data          | 2026-03-20                         |
| Versão do doc | v1.0                               |
| Branch alvo   | develop                            |

---

## 1. Identificação de Modificações

* **Página/Rota:** [x] Nova [ ] Modificar [ ] N/S — Setup inicial; sem páginas de negócio nesta fase
* **Componente:** [x] Nova [ ] Modificar [ ] N/S — Layout shell, providers globais
* **API Integration:** [ ] Nova [ ] Modificar [x] N/S — Sem chamadas de API nesta fase
* **Estado global:** [x] Nova [ ] Modificar [ ] N/S — Configuração dos providers (QueryClient, SessionProvider)

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Scaffolding do projeto Next.js 15 com App Router em `/frontend`
2. Configuração TypeScript strict (`tsconfig.json` com `"strict": true` e paths `@/`)
3. Tailwind CSS + shadcn/ui configurados com tokens do Design System
4. Fonte Inter via `next/font/google`
5. Variáveis CSS do Design System no `globals.css` (tokens de cor, light e dark mode)
6. Configuração do `tailwind.config.ts` com `darkMode: 'class'` e extensão de cores via tokens
7. Estrutura de pastas obrigatória (ver Seção 3)
8. `QueryClientProvider` (TanStack Query) e `SessionProvider` (NextAuth) no layout raiz
9. Layout shell: Topbar + Sidebar + área de conteúdo (estrutura, sem itens de menu ainda)
10. Página de fallback `not-found.tsx` e `error.tsx` globais
11. Rota `GET /api/health` via `app/api/health/route.ts` (proxy ou healthcheck local)
12. Variáveis de ambiente base documentadas em `.env.local.example`
13. Scripts npm: `dev`, `build`, `start`, `lint`

### 2.2 Não inclui

1. Páginas de negócio (login, dashboard, etc.) — cobertas nas fases seguintes
2. Itens de menu na Sidebar — populados conforme as features são implementadas
3. Autenticação — Phase 1 frontend
4. Integração com a API backend — fases seguintes

---

## 3. Estrutura de Pastas Obrigatória

```
frontend/
├── app/
│   ├── (auth)/                    # Route group — páginas públicas (login)
│   ├── (app)/                     # Route group — páginas protegidas
│   │   └── layout.tsx             # Layout com Sidebar + Topbar
│   ├── api/                       # Route handlers Next.js
│   │   └── auth/[...nextauth]/    # NextAuth handler
│   ├── layout.tsx                 # Root layout — providers globais
│   ├── not-found.tsx
│   └── error.tsx
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── Topbar.tsx
│   │   └── AppShell.tsx
│   └── ui/                        # Componentes shadcn/ui (gerados via CLI)
├── lib/
│   ├── api/                       # Funções de chamada à API (fetch wrappers)
│   ├── auth.ts                    # Configuração NextAuth
│   └── query-client.ts            # Instância global do QueryClient
├── hooks/                         # Custom hooks reutilizáveis
├── types/                         # Tipos TypeScript compartilhados
│   └── api.ts                     # Tipos de resposta da API (SuccessResponse, ErrorResponse)
├── styles/
│   └── globals.css                # Tokens CSS + Tailwind base
├── public/
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── .env.local.example
```

---

## 4. Tokens do Design System — Implementação

### 4.1 globals.css

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --color-primary:           #1E2A4A;
    --color-primary-hover:     #16213A;
    --color-primary-fg:        #FFFFFF;
    --color-bg-page:           #F0F2F5;
    --color-bg-card:           #FFFFFF;
    --color-bg-sidebar:        #FFFFFF;
    --color-bg-sidebar-active: #1E2A4A;
    --color-bg-input:          #FFFFFF;
    --color-text-primary:      #1A1F36;
    --color-text-secondary:    #6B7280;
    --color-text-disabled:     #D1D5DB;
    --color-border:            #E5E7EB;
    --color-border-focus:      #1E2A4A;
    --color-success:           #10B981;
    --color-warning:           #F59E0B;
    --color-danger:            #EF4444;
    --color-info:              #4A90D9;
  }

  .dark {
    --color-primary:           #4A7FD4;
    --color-primary-hover:     #5A8FE4;
    --color-bg-page:           #0F1117;
    --color-bg-card:           #1A1F2E;
    --color-bg-sidebar:        #141824;
    --color-bg-sidebar-active: #1E2A4A;
    --color-bg-input:          #1E2535;
    --color-text-primary:      #E8EAF0;
    --color-text-secondary:    #9CA3AF;
    --color-text-disabled:     #374151;
    --color-border:            #2D3748;
    --color-border-focus:      #4A7FD4;
  }

  body {
    font-family: 'Inter', sans-serif;
    background-color: var(--color-bg-page);
    color: var(--color-text-primary);
  }
}
```

### 4.2 tailwind.config.ts

```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary:    'var(--color-primary)',
        'bg-page':  'var(--color-bg-page)',
        'bg-card':  'var(--color-bg-card)',
        'bg-sidebar': 'var(--color-bg-sidebar)',
        border:     'var(--color-border)',
        'text-primary':   'var(--color-text-primary)',
        'text-secondary': 'var(--color-text-secondary)',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
```

---

## 5. Contratos de Tipos Globais

```typescript
// frontend/types/api.ts

export interface SuccessResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}

// Tipos de autenticação (usados globalmente)
export type Profile = 'Admin' | 'Leadership' | 'Frontline';
export type Team    = 'Pre-Sales' | 'Post-Sales';
export type UserType = 'Tech' | 'Business';

export interface AuthUser {
  id:      string;
  email:   string;
  name:    string;
  picture: string;
  profile: Profile;
  team:    Team[];
  type:    UserType[];
}
```

---

## 6. Layout Shell

### 6.1 Root Layout (`app/layout.tsx`)

```typescript
// app/layout.tsx
import { Inter } from 'next/font/google';
import { Providers } from '@/components/layout/Providers';
import '@/styles/globals.css';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

### 6.2 Providers (`components/layout/Providers.tsx`)

```typescript
// components/layout/Providers.tsx
'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider } from 'next-auth/react';
import { useState } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60_000, retry: 1 },
    },
  }));

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </SessionProvider>
  );
}
```

### 6.3 App Shell Layout (`app/(app)/layout.tsx`)

```typescript
// app/(app)/layout.tsx — layout das páginas protegidas
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar }  from '@/components/layout/Topbar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6 bg-[var(--color-bg-page)]">
          {children}
        </main>
      </div>
    </div>
  );
}
```

---

## 7. Variáveis de Ambiente

```bash
# frontend/.env.local.example
NEXTAUTH_URL=http://localhost:3001
NEXTAUTH_SECRET=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

NEXT_PUBLIC_API_URL=http://localhost:3000
```

> **Nota:** `NEXT_PUBLIC_*` é exposto ao cliente; variáveis sem o prefixo ficam apenas no servidor.

---

## 8. Passos de Implementação

1. **Criar projeto Next.js 15** na pasta `/frontend`:
   ```bash
   cd frontend
   npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=no --import-alias="@/*"
   ```

2. **Instalar dependências**:
   ```bash
   npm install next-auth @tanstack/react-query
   npm install lucide-react class-variance-authority clsx tailwind-merge
   npx shadcn@latest init
   ```

3. **Adicionar componentes shadcn/ui base**:
   ```bash
   npx shadcn@latest add button input label select table badge tabs
   ```

4. **Configurar `tailwind.config.ts`** com tokens conforme Seção 4.2.

5. **Criar `styles/globals.css`** com tokens CSS conforme Seção 4.1.

6. **Criar estrutura de pastas** conforme Seção 3.

7. **Criar `types/api.ts`** com tipos globais da Seção 5.

8. **Implementar `Providers.tsx`** (Seção 6.2), `layout.tsx` raiz (Seção 6.1) e `app/(app)/layout.tsx` (Seção 6.3).

9. **Criar componentes shell vazios**:
   - `components/layout/Sidebar.tsx` — estrutura 200px, sem itens de menu ainda
   - `components/layout/Topbar.tsx` — estrutura 56px, sem avatar ainda

10. **Criar `.env.local.example`** conforme Seção 7.

11. **Verificar build limpo**: `npm run build` sem erros TypeScript.

---

## 9. Informações Úteis

### 9.1 Convenções obrigatórias

- Componentes de servidor (RSC) por padrão; `'use client'` apenas quando necessário (event handlers, hooks, estado)
- Nunca usar `any` — usar `unknown` ou tipos explícitos
- Imports absolutos via `@/` configurado no `tsconfig.json`
- Componentes de UI: sempre de `@/components/ui` (shadcn/ui); nunca HTML nativo sem estilo
- Ícones: `lucide-react` exclusivamente, tamanho 20px padrão

### 9.2 Convenção de nomenclatura de arquivos

| Tipo               | Padrão            | Exemplo                   |
|--------------------|-------------------|---------------------------|
| Páginas Next.js    | `page.tsx`        | `app/(app)/users/page.tsx`|
| Layouts Next.js    | `layout.tsx`      | `app/(app)/layout.tsx`    |
| Componentes        | PascalCase        | `UserTable.tsx`           |
| Hooks              | camelCase com `use` | `useUsers.ts`           |
| Funções de API     | camelCase         | `fetchUsers.ts`           |
| Tipos              | camelCase         | `user.ts`                 |

### 9.3 Observações Técnicas

- O `QueryClient` é instanciado dentro de um `useState` para evitar compartilhamento entre requests em SSR.
- `suppressHydrationWarning` no `<html>` é necessário para dark mode via classe.
- O Next.js App Router separa a rota de autenticação (`(auth)`) da aplicação (`(app)`) via route groups — sem interferência de URL.
- A porta do frontend é `3001` para não conflitar com o backend Express na `3000`.

### 9.4 Referências

- `documentos/definicoes/DESIGN_SYSTEM.md` — fonte de verdade visual
- `documentos/definicoes/SYSTEM_RULES.md` — Seção 11 (referência ao Design System)
- `documentos/tecnicos/backend/BOOTSTRAP-tech.md` — backend correspondente

---

## 10. Testes

Não há lógica de negócio nesta fase. A verificação é:
- `npm run build` retorna 0 (build limpo)
- `npm run lint` retorna 0 (sem erros ESLint)
- Layout shell renderiza sem erros em `npm run dev`

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-003 | Criação inicial    |

---
