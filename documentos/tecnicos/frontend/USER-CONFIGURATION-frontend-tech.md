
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

> **Nota:** Cobre as stories: view-user-list, assign-profile, assign-team e assign-type. Acessível apenas por Admin.

---

## 1. Identificação de Modificações

* **Página/Rota:** [x] Nova — `app/(app)/users/page.tsx`
* **Componente:** [x] Nova — `UserTable`, `UserAttributesForm` (inline na tabela)
* **API Integration:** [x] Nova — `GET /api/users`, `PATCH /api/users/:id`
* **Estado global:** [ ] N/S — estado local por linha da tabela

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Página `/users` — tabela com todos os usuários que já fizeram login
2. Colunas: nome, e-mail, foto (avatar), perfil, time(s), tipo(s)
3. Cada linha tem os campos Profile, Team e Type editáveis inline via selects
4. Edição salva automaticamente ao mudar o valor do select (sem botão Save explícito)
5. Feedback visual de sucesso/erro por campo editado (ícone de check ou X inline)
6. Acesso protegido por `<AuthGuard allowedProfiles={['Admin']}>`

### 2.2 Não inclui

1. Criar ou excluir usuários — apenas usuários que já logaram aparecem
2. Editar nome/e-mail/foto — gerenciados pelo Google SSO
3. Paginação na fase inicial (escala < 1.000 usuários)

---

## 3. Layout da Página

```
┌────────────────────────────────────────────────────────────────────────────┐
│ Users                                                                       │
│ ────────────────────────────────────────────────────────────────────────── │
│  Avatar │ Name           │ Email                │ Profile   │ Team    │ Type│
│  [img]  │ João Silva     │ joao@empresa.com     │ [Admin▼]  │ [▼]     │ [▼] │
│  [img]  │ Maria Souza    │ maria@empresa.com    │ [Frontline▼]│ [▼]   │ [▼] │
│  [img]  │ Carlos Lima    │ carlos@empresa.com   │ [Leadership▼]│[▼]   │ [▼] │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Integração com a API

### 4.1 Funções de fetch (`lib/api/users.ts`)

```typescript
import { SuccessResponse } from '@/types/api';
import { Profile, Team, UserType } from '@/types/api';

export interface UserDTO {
  id:      string;
  name:    string;
  email:   string;
  picture: string;
  profile: Profile;
  team:    Team[];
  type:    UserType[];
}

export interface UpdateUserPayload {
  profile?: Profile;
  team?:    Team[];
  type?:    UserType[];
}

const API  = process.env.NEXT_PUBLIC_API_URL;
const auth = (token: string) => ({
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
});

export const getUsers   = (token: string): Promise<SuccessResponse<UserDTO[]>> =>
  fetch(`${API}/api/users`, auth(token)).then(r => r.json());

export const updateUser = (token: string, id: string, payload: UpdateUserPayload) =>
  fetch(`${API}/api/users/${id}`, {
    method: 'PATCH',
    ...auth(token),
    body: JSON.stringify(payload),
  }).then(r => r.json());
```

### 4.2 Custom Hooks

```typescript
// hooks/useUsers.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import * as usersApi from '@/lib/api/users';

export function useUsers() {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['users'],
    queryFn:  () => usersApi.getUsers(session!.accessToken),
    enabled:  !!session,
    select:   res => res.data,
  });
}

export function useUpdateUser() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: usersApi.UpdateUserPayload }) =>
      usersApi.updateUser(session!.accessToken, id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
}
```

---

## 5. Componente UserTable

```typescript
// components/users/UserTable.tsx
'use client';
import { useUsers, useUpdateUser } from '@/hooks/useUsers';
import { Avatar } from '@/components/ui/avatar';
import { Select, SelectTrigger, SelectContent, SelectItem } from '@/components/ui/select';
import { VALID_PROFILES, VALID_TEAMS, VALID_TYPES } from '@/lib/constants';

export function UserTable() {
  const { data: users, isLoading } = useUsers();
  const { mutate: update, isPending } = useUpdateUser();

  if (isLoading) return <div>Loading...</div>;

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
          <th className="text-left py-3 px-4">User</th>
          <th className="text-left py-3 px-4">Email</th>
          <th className="text-left py-3 px-4">Profile</th>
          <th className="text-left py-3 px-4">Team</th>
          <th className="text-left py-3 px-4">Type</th>
        </tr>
      </thead>
      <tbody>
        {users?.map(user => (
          <UserRow
            key={user.id}
            user={user}
            onUpdate={(payload) => update({ id: user.id, payload })}
            isPending={isPending}
          />
        ))}
      </tbody>
    </table>
  );
}
```

### 5.1 Selects inline

- **Profile**: `<Select>` com opções Admin, Leadership, Frontline (seleção única)
- **Team**: multi-select customizado — checkboxes dentro de um dropdown — exibe as seleções como badges
- **Type**: idem — checkboxes para Tech e Business

> shadcn/ui não tem multi-select nativo. Usar `<Popover>` + `<Command>` do shadcn para implementar multi-select com checkboxes.

---

## 6. Passos de Implementação

1. Criar `lib/api/users.ts` com funções de fetch (Seção 4.1).
2. Criar `hooks/useUsers.ts` com os hooks TanStack Query (Seção 4.2).
3. Implementar componente multi-select `components/ui/multi-select.tsx` baseado em `<Popover>` + `<Command>`.
4. Criar `components/users/UserRow.tsx` — linha da tabela com selects inline.
5. Criar `components/users/UserTable.tsx` (Seção 5).
6. Criar `app/(app)/users/page.tsx` — importa `UserTable`, envolve em `<AuthGuard>`.

---

## 7. Informações Úteis

### 7.1 Componentes shadcn/ui utilizados

| Componente        | Uso                                          |
|-------------------|----------------------------------------------|
| `Avatar`          | Foto do usuário                              |
| `Select`          | Profile (seleção única)                      |
| `Popover`+`Command`| Team e Type (multi-select customizado)      |
| `Badge`           | Exibir times/tipos selecionados nas células  |
| `Table`           | Layout da listagem                           |

### 7.2 Comportamento do multi-select

- Exibe as seleções atuais como badges dentro da célula
- Ao clicar, abre popover com checkboxes
- Ao fechar o popover (blur), dispara `PATCH /api/users/:id` com o novo array
- Estado vazio (`[]`) exibe "Not assigned" em cinza

### 7.3 Observações Técnicas

- A edição é **auto-save**: ao mudar o valor do select e fechar, o PATCH é disparado imediatamente.
- Exibir spinner no campo sendo salvo (`isPending`) para feedback visual.
- Se o PATCH retornar erro (ex: `LAST_ADMIN_PROTECTION`), reverter o valor do select para o estado anterior e exibir toast de erro.
- O estado local do select deve ser inicializado com o valor da query e controlado localmente durante a edição.

### 7.4 Referências

- `documentos/tecnicos/backend/USER-CONFIGURATION-view-user-list-tech.md`
- `documentos/tecnicos/backend/USER-CONFIGURATION-assign-user-attributes-tech.md`
- `documentos/definicoes/DESIGN_SYSTEM.md` — Seções 7.5 (Inputs/Selects)

---

## 8. Testes Automatizados

### 8.1 Gherkin

```gherkin
Scenario: Admin visualiza a lista de usuários
  Given Admin está autenticado e acessa /users
  When a página carrega
  Then exibe a tabela com todos os usuários cadastrados
  And cada linha mostra nome, email, profile, team e type atuais

Scenario: Admin altera o perfil de um usuário
  Given Admin vê um usuário com profile=Frontline
  When seleciona "Leadership" no select de Profile
  Then a API recebe PATCH /api/users/:id com { profile: "Leadership" }
  And a célula atualiza para exibir "Leadership"

Scenario: Admin atribui time a um usuário
  Given usuário com team=[]
  When Admin abre o multi-select de Team e marca "Pre-Sales"
  Then a API recebe PATCH com { team: ["Pre-Sales"] }
  And a célula exibe o badge "Pre-Sales"

Scenario: Proteção do último Admin
  Given existe apenas 1 Admin no sistema
  When Admin tenta alterar o profile desse Admin para outro valor
  Then a API retorna erro LAST_ADMIN_PROTECTION
  And o select reverte para "Admin"
  And exibe toast de erro com a mensagem do backend

Scenario: Acesso negado para não-Admin
  Given usuário com profile=Leadership acessa /users
  Then vê mensagem "You do not have permission to access this page."
```

---

## 9. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-003 | Criação inicial    |

---
