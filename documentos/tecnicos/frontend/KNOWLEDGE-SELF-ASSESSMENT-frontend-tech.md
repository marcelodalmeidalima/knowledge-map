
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

> **Nota:** Cobre as 6 stories de Self-Assessment: view-tech-items, select-tech-level, view-business-items, select-business-level, auto-save-selection e view-own-assessment-only. Acessível por todos os perfis com time atribuído.

---

## 1. Identificação de Modificações

* **Página/Rota:** [x] Nova — `app/(app)/assessment/page.tsx`
* **Componente:** [x] Nova — `AssessmentList`, `AssessmentItem`, `KnowledgeLevelSelect`
* **API Integration:** [x] Nova — `GET /api/assessments?type=`, `PATCH /api/assessments`
* **Estado global:** [ ] N/S — estado local por item; mutations imediatas (auto-save)

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Página `/assessment` com duas abas: **Tech** e **Business**
2. Cada aba exibe os itens agrupados por categoria, com o nível de conhecimento do usuário atual
3. Select por item — ao selecionar um nível, dispara auto-save imediato via `PATCH /api/assessments`
4. Feedback visual de salvamento por item (spinner enquanto salva, check ao salvar)
5. Itens ainda não avaliados mostram select com placeholder "Select level..."
6. Acesso protegido: `requireAuth + requireTeam` (usuário sem time vê mensagem de orientação)

### 2.2 Não inclui

1. Visualizar avaliações de outros usuários — por design, cada usuário vê apenas a própria
2. Apagar avaliação — não há opção de limpar (apenas trocar por outro nível)

---

## 3. Layout da Página

```
/assessment
├── Título: "Self-Assessment"
├── Tabs: [Tech] [Business]
│
└── Aba "Tech"
    ├── ─────────────────────────────────────────────
    ├── Cloud Fundamentals                (categoria)
    │   ├── Kubernetes    [Extensive practice    ▼] ✓
    │   ├── Docker        [Select level...       ▼]
    │   └── Terraform     [Limited practice      ▼] ✓
    ├── ─────────────────────────────────────────────
    ├── Container Orchestration           (categoria)
    │   ├── Helm          [Know the theory       ▼] ✓
    │   └── ArgoCD        [Select level...       ▼]
    └── ...
```

---

## 4. Integração com a API

### 4.1 Funções de fetch (`lib/api/assessment.ts`)

```typescript
import { SuccessResponse } from '@/types/api';

export interface AssessmentItemDTO {
  categoryId:          string;
  categoryName:        string;
  itemId:              string;
  itemName:            string;
  knowledgeLevelId:    number | null;
  knowledgeLevelLabel: string | null;
}

export interface UpsertAssessmentPayload {
  itemId:           string;
  assessmentType:   'tech' | 'business';
  knowledgeLevelId: number;
}

const API  = process.env.NEXT_PUBLIC_API_URL;
const auth = (token: string) => ({
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
});

export const getAssessments = (token: string, type: 'tech' | 'business') =>
  fetch(`${API}/api/assessments?type=${type}`, auth(token))
    .then(r => r.json() as Promise<SuccessResponse<AssessmentItemDTO[]>>);

export const upsertAssessment = (token: string, payload: UpsertAssessmentPayload) =>
  fetch(`${API}/api/assessments`, {
    method: 'PATCH',
    ...auth(token),
    body: JSON.stringify(payload),
  }).then(r => r.json());
```

### 4.2 Custom Hooks

```typescript
// hooks/useAssessment.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import * as assessmentApi from '@/lib/api/assessment';

export function useAssessmentItems(type: 'tech' | 'business') {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['assessments', type],
    queryFn:  () => assessmentApi.getAssessments(session!.accessToken, type),
    enabled:  !!session,
    select:   res => res.data,
  });
}

export function useUpsertAssessment(type: 'tech' | 'business') {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: assessmentApi.UpsertAssessmentPayload) =>
      assessmentApi.upsertAssessment(session!.accessToken, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['assessments', type] }),
  });
}
```

### 4.3 Hook para knowledge levels (opções do select)

```typescript
// Reutilizar os hooks de Rules para carregar os níveis de conhecimento
// useQuery(['rules', 'knowledge-levels', type]) → opções do select
```

---

## 5. Componentes

### 5.1 KnowledgeLevelSelect

```typescript
// components/assessment/KnowledgeLevelSelect.tsx
'use client';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Loader2, Check } from 'lucide-react';

interface KnowledgeLevelSelectProps {
  itemId:           string;
  assessmentType:   'tech' | 'business';
  currentLevelId:   number | null;
  levels:           { id: number; label: string }[];
  onSave:           (itemId: string, levelId: number) => void;
  isSaving:         boolean;
  savedSuccessfully?: boolean;
}

export function KnowledgeLevelSelect({
  itemId, assessmentType, currentLevelId, levels, onSave, isSaving, savedSuccessfully
}: KnowledgeLevelSelectProps) {
  return (
    <div className="flex items-center gap-2">
      <Select
        value={currentLevelId?.toString() ?? ''}
        onValueChange={(val) => onSave(itemId, parseInt(val))}
        disabled={isSaving}
      >
        <SelectTrigger className="w-[220px]">
          <SelectValue placeholder="Select level..." />
        </SelectTrigger>
        <SelectContent>
          {levels.map(level => (
            <SelectItem key={level.id} value={level.id.toString()}>
              {level.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {isSaving && <Loader2 size={16} className="animate-spin text-[var(--color-text-secondary)]" />}
      {savedSuccessfully && !isSaving && <Check size={16} className="text-[var(--color-success)]" />}
    </div>
  );
}
```

### 5.2 AssessmentList

```typescript
// components/assessment/AssessmentList.tsx
// Agrupa itens por categoryName e renderiza um KnowledgeLevelSelect por item
// Usa useAssessmentItems(type) para buscar os dados
// Usa useUpsertAssessment(type) para o auto-save
// Agrupa via reduce: Map<categoryName, AssessmentItemDTO[]>
```

---

## 6. Tratamento de Usuário Sem Time

```typescript
// Em app/(app)/assessment/page.tsx
const user = useCurrentUser();

if (!user?.team.length) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4">
      <p className="text-[var(--color-text-secondary)]">
        Your account does not have a team assigned.
        Please contact an administrator.
      </p>
    </div>
  );
}
```

---

## 7. Passos de Implementação

1. Criar `lib/api/assessment.ts` (Seção 4.1).
2. Criar `hooks/useAssessment.ts` (Seção 4.2).
3. Criar `components/assessment/KnowledgeLevelSelect.tsx` (Seção 5.1).
4. Criar `components/assessment/AssessmentList.tsx` (Seção 5.2) que agrupa por categoria.
5. Criar `app/(app)/assessment/page.tsx`:
   - Verificar se `user.team.length > 0`; se não, exibir mensagem (Seção 6)
   - Renderizar Tabs Tech/Business com `<AssessmentList type="tech|business" />`
   - Envolver em `<AuthGuard allowedProfiles={['Frontline','Leadership','Admin']}>`

---

## 8. Informações Úteis

### 8.1 Componentes shadcn/ui utilizados

| Componente   | Uso                                           |
|--------------|-----------------------------------------------|
| `Tabs`       | Alternância Tech/Business                    |
| `Select`     | Seleção de nível por item                    |
| `Separator`  | Divisor entre categorias                     |

### 8.2 Observações Técnicas

- **Auto-save**: o PATCH é disparado imediatamente no `onValueChange` do select — sem debounce. Cada seleção é pontual.
- **Otimistic update**: não é necessário — o spinner por item é suficiente dado que o PATCH é rápido (< 500ms). Invalidar a query no `onSuccess`.
- **Agrupamento**: os dados retornam como lista plana. Agrupar no frontend com `reduce` ou `Object.groupBy`.
- **Níveis do select**: vêm de `GET /api/rules/knowledge-levels?type=tech|business`. Carregar uma vez na montagem da aba.
- **Isolamento garantido pelo backend**: o `user_id` vem do JWT, nunca do frontend. O componente não precisa de lógica adicional para isso.

### 8.3 Referências

- `documentos/tecnicos/backend/KNOWLEDGE-SELF-ASSESSMENT-tech.md`
- `documentos/definicoes/DESIGN_SYSTEM.md` — Seção 7.5 (Inputs/Selects)

---

## 9. Testes Automatizados

### 9.1 Gherkin

```gherkin
Scenario: Usuário vê seus itens Tech com níveis já salvos
  Given usuário Pre-Sales+Tech autenticado acessa /assessment, aba Tech
  When a página carrega
  Then exibe itens agrupados por categoria
  And itens já avaliados mostram o nível salvo no select
  And itens não avaliados mostram placeholder "Select level..."

Scenario: Auto-save ao selecionar nível
  Given usuário está na aba Tech
  When seleciona "Extensive practice" para o item "Kubernetes"
  Then exibe spinner de salvamento ao lado do select
  And a API recebe PATCH /api/assessments com { itemId, assessmentType:"tech", knowledgeLevelId:3 }
  And após sucesso exibe ícone de check

Scenario: Selecionar nível diferente atualiza o existente
  Given item "Kubernetes" já tem nível 2 salvo
  When usuário seleciona nível 4
  Then a API recebe PATCH com knowledgeLevelId=4
  And o select exibe o novo nível

Scenario: Aba Business exibe itens Business do time do usuário
  Given usuário Pre-Sales+Business acessa aba Business
  When a aba renderiza
  Then exibe apenas itens de categorias type=business do time Pre-Sales

Scenario: Usuário sem time vê mensagem de orientação
  Given usuário com team=[] acessa /assessment
  Then vê "Your account does not have a team assigned. Please contact an administrator."
  And não vê a lista de itens
```

---

## 10. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-003 | Criação inicial    |

---
