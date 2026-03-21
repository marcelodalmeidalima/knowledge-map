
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

> **Nota:** Este documento agrupa as stories de autenticação: google-sso-signin, auto-frontline-profile e role-based-access-control — do ponto de vista do frontend.

---

## 1. Identificação de Modificações

* **Página/Rota:** [x] Nova [ ] Modificar [ ] N/S — `/login` (pública), redirect pós-login para `/(app)`
* **Componente:** [x] Nova [ ] Modificar [ ] N/S — `LoginPage`, `SignInButton`, `AuthGuard`, `useCurrentUser`
* **API Integration:** [x] Nova [ ] Modificar [ ] N/S — NextAuth com Google Provider + backend JWT
* **Estado global:** [x] Nova [ ] Modificar [ ] N/S — Sessão NextAuth + `useSession`

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Página `/login` — card centralizado com título "Knowledge Map", subtítulo "Tech Solutions" (cor `--color-primary`) e botão "Entrar com Google" com ícone SVG colorido oficial do Google (branco, borda `#D1D5DB`, texto `#374151`, hover `#F9FAFB`)
2. Configuração NextAuth: Google OAuth Provider + callback customizado que troca o JWT do Google pelo JWT interno do backend
3. `proxy.ts` (Next.js 16 — `middleware.ts` foi renomeado para `proxy.ts`) para proteger todas as rotas `/(app)/*` — redireciona para `/login` se não autenticado
4. Hook `useCurrentUser()` — retorna o usuário atual tipado com `profile`, `team` e `type` da sessão NextAuth
5. Componente `<AuthGuard profile={...}>` — renderização condicional por perfil; mostra "Access Denied" se sem permissão
6. Sidebar com navegação filtrada por perfil (itens visíveis conforme permissões de `profile` e `team`)
7. Logout: botão na Sidebar → `signOut()` do NextAuth → redireciona para `/login`
8. Tratamento de erro OAuth na tela de login (exibe mensagem de erro via query param `?error=...`)

### 2.2 Não inclui

1. Lógica de troca de código OAuth — feita no backend (spec 1.1 backend)
2. Armazenamento de refresh token — gerenciado pelo NextAuth internamente
3. Tela de "Access Denied" separada — inline no componente `AuthGuard`

---

## 3. Rotas de Página

| Rota                | Acesso    | Descrição                                    |
|---------------------|-----------|----------------------------------------------|
| `/login`            | Público   | Tela de login com botão Google SSO           |
| `/(app)/*`          | Protegido | Qualquer rota do app exige sessão válida     |

---

## 4. Contratos (Interfaces e Tipos)

### 4.1 Sessão NextAuth estendida

```typescript
// types/next-auth.d.ts
import NextAuth, { DefaultSession } from 'next-auth';
import { Profile, Team, UserType } from '@/types/api';

declare module 'next-auth' {
  interface Session {
    user: {
      id:      string;
      profile: Profile;
      team:    Team[];
      type:    UserType[];
    } & DefaultSession['user'];
    accessToken: string; // JWT do backend
  }

  interface JWT {
    id:          string;
    profile:     Profile;
    team:        Team[];
    type:        UserType[];
    accessToken: string;
    backendRefreshToken: string;
  }
}
```

### 4.2 Hook useCurrentUser

```typescript
// hooks/useCurrentUser.ts
import { useSession } from 'next-auth/react';
import { AuthUser } from '@/types/api';

export function useCurrentUser(): AuthUser | null {
  const { data: session } = useSession();
  if (!session?.user) return null;
  return {
    id:      session.user.id,
    email:   session.user.email ?? '',
    name:    session.user.name  ?? '',
    picture: session.user.image ?? '',
    profile: session.user.profile,
    team:    session.user.team,
    type:    session.user.type,
  };
}
```

### 4.3 Componente AuthGuard

```typescript
// components/auth/AuthGuard.tsx
import { Profile } from '@/types/api';
import { useCurrentUser } from '@/hooks/useCurrentUser';

interface AuthGuardProps {
  allowedProfiles: Profile[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function AuthGuard({ allowedProfiles, children, fallback }: AuthGuardProps) {
  const user = useCurrentUser();
  if (!user || !allowedProfiles.includes(user.profile)) {
    return fallback ?? (
      <div className="flex items-center justify-center h-full text-[var(--color-text-secondary)]">
        You do not have permission to access this page.
      </div>
    );
  }
  return <>{children}</>;
}
```

---

## 5. Configuração NextAuth

```typescript
// lib/auth.ts
import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GoogleProvider({
      clientId:     process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  callbacks: {
    async signIn({ account }) {
      // Troca o id_token Google pelo JWT interno do backend
      if (account?.provider !== 'google') return false;
      return true;
    },

    async jwt({ token, account }) {
      if (account?.id_token) {
        // Primeira autenticação: chama o backend para obter JWT interno
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/google/callback`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: account.id_token }),
        });
        if (!res.ok) throw new Error('Backend authentication failed');
        const { data } = await res.json();
        token.accessToken        = data.accessToken;
        token.backendRefreshToken = data.refreshToken;
        // Decodificar claims do JWT backend
        const payload = JSON.parse(
          Buffer.from(data.accessToken.split('.')[1], 'base64').toString()
        );
        token.id      = payload.sub;
        token.profile = payload.profile;
        token.team    = payload.team;
        token.type    = payload.type;
      }
      return token;
    },

    async session({ session, token }) {
      session.user.id      = token.id as string;
      session.user.profile = token.profile as any;
      session.user.team    = token.team    as any;
      session.user.type    = token.type    as any;
      session.accessToken  = token.accessToken as string;
      return session;
    },
  },

  pages: {
    signIn: '/login',
    error:  '/login',
  },
});
```

> **Nota:** O backend deve expor um endpoint `POST /auth/google/callback` que aceita `{ idToken }` (id_token do Google), valida via Google API, e retorna `{ accessToken, refreshToken }`. Alternativamente, o fluxo PKCE já definido no backend pode ser usado com redirect — ajustar conforme a decisão final de integração.

---

## 6. Middleware de Proteção de Rotas

```typescript
// middleware.ts (raiz do projeto frontend)
export { auth as middleware } from '@/lib/auth';

export const config = {
  matcher: [
    '/((?!login|api/auth|_next/static|_next/image|favicon.ico).*)',
  ],
};
```

---

## 7. Tela de Login

### 7.1 Layout

```
┌─────────────────────────────────────────────────────┐
│  (fundo: --color-bg-page, centralizado vertical)     │
│                                                      │
│              [Logo / Nome do sistema]                │
│                                                      │
│         ┌─────────────────────────────────┐         │
│         │  [Google icon] Sign in with     │         │
│         │               Google            │         │
│         └─────────────────────────────────┘         │
│              (Primary Button — largura 280px)        │
│                                                      │
│   [Mensagem de erro — exibida se ?error presente]   │
│                                                      │
└─────────────────────────────────────────────────────┘
```

### 7.2 Componente LoginPage

```typescript
// app/(auth)/login/page.tsx
'use client';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
  const params = useSearchParams();
  const error  = params.get('error');

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-[var(--color-bg-page)]">
      <div className="flex flex-col items-center gap-8">
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">
          Knowledge Map
        </h1>

        <Button
          className="w-70 bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)]"
          onClick={() => signIn('google', { callbackUrl: '/' })}
        >
          Sign in with Google
        </Button>

        {error && (
          <p className="text-sm text-[var(--color-danger)]">
            Authentication failed. Please try again.
          </p>
        )}
      </div>
    </main>
  );
}
```

---

## 8. Sidebar com Navegação por Perfil

### 8.1 Mapa de permissões de menu

| Item de Menu          | Perfil mínimo | time obrigatório   |
|-----------------------|---------------|--------------------|
| Pre-Sales Dashboard   | Frontline     | Pre-Sales          |
| Post-Sales Dashboard  | Frontline     | Post-Sales         |
| Self-Assessment       | Frontline     | qualquer           |
| Mapping Configuration | Leadership    | —                  |
| User Configuration    | Admin         | —                  |
| Rules Configuration   | Admin         | —                  |

### 8.2 Estrutura do Sidebar

```typescript
// components/layout/Sidebar.tsx
'use client';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { SidebarItem } from './SidebarItem';
import { navItems } from '@/lib/nav-items';

export function Sidebar() {
  const user = useCurrentUser();
  if (!user) return null;

  const visible = navItems.filter(item =>
    item.allowedProfiles.includes(user.profile) &&
    (item.requiredTeam ? user.team.includes(item.requiredTeam) : true)
  );

  return (
    <aside className="w-[200px] flex-shrink-0 h-full bg-[var(--color-bg-sidebar)] border-r border-[var(--color-border)] flex flex-col">
      <div className="flex-1 py-4">
        {visible.map(item => <SidebarItem key={item.href} {...item} />)}
      </div>
      <div className="p-4 border-t border-[var(--color-border)]">
        {/* Avatar + nome + botão logout */}
      </div>
    </aside>
  );
}
```

---

## 9. Passos de Implementação

1. Criar `app/api/auth/[...nextauth]/route.ts` exportando `handlers` de `@/lib/auth`.
2. Criar `lib/auth.ts` conforme Seção 5.
3. Criar `types/next-auth.d.ts` conforme Seção 4.1.
4. Criar `middleware.ts` conforme Seção 6.
5. Criar `app/(auth)/login/page.tsx` conforme Seção 7.2.
6. Criar `hooks/useCurrentUser.ts` conforme Seção 4.2.
7. Criar `components/auth/AuthGuard.tsx` conforme Seção 4.3.
8. Criar `lib/nav-items.ts` com o mapa de navegação da Seção 8.1.
9. Implementar `components/layout/Sidebar.tsx` com filtragem por perfil.
10. Adicionar `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` e `NEXTAUTH_SECRET` ao `.env.local`.

---

## 10. Informações Úteis

### 10.1 Observações Técnicas

- O `accessToken` do backend é armazenado na sessão NextAuth (cookie `httpOnly`) — nunca em `localStorage`.
- O `useCurrentUser` deve ser chamado apenas em `'use client'` components.
- Para RSC que precisam do usuário, usar `auth()` de `@/lib/auth` (server-side).
- O `AuthGuard` é para proteção granular de componentes/seções dentro de uma página protegida. A proteção de rota completa é feita pelo `middleware.ts`.
- Ao alterar `profile` ou `team` de um usuário (via User Configuration), a sessão existente reflete os valores antigos até o próximo login. Isso é o comportamento esperado dado que o JWT tem expiração de 1h.

### 10.2 Constantes de navegação

```typescript
// lib/nav-items.ts
import { LayoutDashboard, Map, Users, Settings } from 'lucide-react';
import { Profile, Team } from '@/types/api';

export interface NavItem {
  label:           string;
  href:            string;
  icon:            React.ComponentType<{ size?: number }>;
  allowedProfiles: Profile[];
  requiredTeam?:   Team;
}

export const navItems: NavItem[] = [
  { label: 'Pre-Sales Dashboard',  href: '/dashboard/presales',  icon: LayoutDashboard, allowedProfiles: ['Frontline','Leadership','Admin'], requiredTeam: 'Pre-Sales' },
  { label: 'Post-Sales Dashboard', href: '/dashboard/postsales', icon: LayoutDashboard, allowedProfiles: ['Frontline','Leadership','Admin'], requiredTeam: 'Post-Sales' },
  { label: 'Self-Assessment',      href: '/assessment',          icon: Map,             allowedProfiles: ['Frontline','Leadership','Admin'] },
  { label: 'Mapping',              href: '/mapping',             icon: Map,             allowedProfiles: ['Leadership','Admin'] },
  { label: 'Users',                href: '/users',               icon: Users,           allowedProfiles: ['Admin'] },
  { label: 'Rules',                href: '/rules',               icon: Settings,        allowedProfiles: ['Admin'] },
];
```

### 10.3 Referências

- `documentos/tecnicos/backend/AUTHENTICATION-USER-ONBOARDING-google-sso-signin-tech.md`
- `documentos/tecnicos/backend/AUTHENTICATION-USER-ONBOARDING-role-based-access-control-tech.md`
- `documentos/definicoes/DESIGN_SYSTEM.md` — Seções 7.1 (Sidebar), 7.3 (Botões)

---

## 11. Testes Automatizados

### 11.1 Gherkin

```gherkin
Scenario: Acesso à rota protegida sem autenticação
  Given o usuário não está autenticado
  When acessa qualquer rota de /(app)
  Then é redirecionado para /login

Scenario: Login bem-sucedido redireciona para app
  Given o usuário clica em "Sign in with Google"
  When a autenticação OAuth é concluída com sucesso
  Then é redirecionado para a página principal do app

Scenario: Erro no OAuth exibe mensagem na tela de login
  Given o fluxo OAuth falha
  When o usuário é redirecionado para /login?error=...
  Then exibe mensagem "Authentication failed. Please try again."

Scenario: Sidebar exibe apenas itens permitidos para Frontline Pre-Sales
  Given usuário com profile=Frontline e team=["Pre-Sales"]
  When a Sidebar renderiza
  Then exibe "Pre-Sales Dashboard" e "Self-Assessment"
  And não exibe "Mapping", "Users" ou "Rules"

Scenario: Admin vê todos os itens de menu
  Given usuário com profile=Admin
  When a Sidebar renderiza
  Then exibe todos os 6 itens de navegação

Scenario: Logout redireciona para /login
  Given usuário autenticado clica em logout
  When signOut() é executado
  Then é redirecionado para /login e sessão é encerrada
```

---

## 12. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-003 | Criação inicial    |

---
