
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

> **Nota:** Este documento cobre a tela `/rules` que agrupa as 6 configurações: weight labels, tech knowledge levels, business knowledge levels, tech coverage threshold, business coverage threshold e health ranges. Acessível apenas por Admin.

---

## 1. Identificação de Modificações

* **Página/Rota:** [x] Nova — `app/(app)/rules/page.tsx`
* **Componente:** [x] Nova — `WeightLabelsForm`, `KnowledgeLevelsForm`, `HealthRangesForm`, `CoverageThresholdForm`
* **API Integration:** [x] Nova — hooks TanStack Query para cada seção de regras
* **Estado global:** [ ] N/S — estado local por formulário (sem estado global)

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Página `/rules` com seções verticais para cada grupo de configuração
2. **Weight Labels** — tabela editável com 4 linhas (ID fixo 0–3, label editável)
3. **Tech Knowledge Levels** — lista editável de níveis (ID crescente, label editável, adicionar/remover)
4. **Business Knowledge Levels** — idem, separado do Tech
5. **Tech Coverage Threshold** — combobox de seleção única (opções = Tech knowledge levels)
6. **Business Coverage Threshold** — idem (opções = Business knowledge levels)
7. **Health Ranges** — tabela configurando min% para On Track e Warning por peso (4 pesos × 2 faixas)
8. Cada seção tem botão "Save" independente — salva apenas aquela seção
9. Feedback visual de sucesso/erro por seção (toast ou inline)
10. Acesso protegido por `<AuthGuard allowedProfiles={['Admin']}>`

### 2.2 Não inclui

1. Criação ou exclusão de weight options (IDs 0–3 são fixos)
2. Configuração de Critical — é calculado como o que sobra abaixo do Warning (não configurável)

---

## 3. Rota e Layout da Página

```
/rules
└── Título: "Rules Configuration"
    ├── Seção: Weight Labels
    ├── Seção: Tech Knowledge Levels
    ├── Seção: Business Knowledge Levels
    ├── Seção: Coverage Threshold
    └── Seção: Health Ranges
```

---

## 4. Integração com a API

### 4.1 Funções de fetch (`lib/api/rules.ts`)

```typescript
import { SuccessResponse } from '@/types/api';

export interface WeightOption    { id: number; label: string; }
export interface KnowledgeLevel  { id: number; label: string; type: 'tech' | 'business'; }
export interface HealthRange     { weightId: number; onTrackMin: number; warningMin: number; }
export interface CoverageThreshold { type: 'tech' | 'business'; knowledgeLevelId: number; }

// Weight Labels
export const getWeights    = (token: string) =>
  fetch(`${API}/api/rules/weights`, auth(token)).then(r => r.json() as Promise<SuccessResponse<WeightOption[]>>);
export const updateWeights = (token: string, weights: WeightOption[]) =>
  fetch(`${API}/api/rules/weights`, { method: 'PUT', ...auth(token), body: JSON.stringify({ weights }) }).then(r => r.json());

// Knowledge Levels
export const getKnowledgeLevels    = (token: string, type: 'tech' | 'business') =>
  fetch(`${API}/api/rules/knowledge-levels?type=${type}`, auth(token)).then(r => r.json());
export const updateKnowledgeLevels = (token: string, type: 'tech' | 'business', levels: { id: number; label: string }[]) =>
  fetch(`${API}/api/rules/knowledge-levels`, { method: 'PUT', ...auth(token), body: JSON.stringify({ type, levels }) }).then(r => r.json());

// Coverage Threshold
export const getCoverageThreshold    = (token: string, type: 'tech' | 'business') =>
  fetch(`${API}/api/rules/coverage-threshold?type=${type}`, auth(token)).then(r => r.json());
export const updateCoverageThreshold = (token: string, data: CoverageThreshold) =>
  fetch(`${API}/api/rules/coverage-threshold`, { method: 'PUT', ...auth(token), body: JSON.stringify(data) }).then(r => r.json());

// Health Ranges
export const getHealthRanges    = (token: string) =>
  fetch(`${API}/api/rules/health-ranges`, auth(token)).then(r => r.json());
export const updateHealthRanges = (token: string, ranges: HealthRange[]) =>
  fetch(`${API}/api/rules/health-ranges`, { method: 'PUT', ...auth(token), body: JSON.stringify({ ranges }) }).then(r => r.json());

// Helpers internos
const API  = process.env.NEXT_PUBLIC_API_URL;
const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } });
```

### 4.2 Custom Hooks TanStack Query

```typescript
// hooks/useRules.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import * as rulesApi from '@/lib/api/rules';

export function useWeights() {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['rules', 'weights'],
    queryFn:  () => rulesApi.getWeights(session!.accessToken),
    enabled:  !!session,
  });
}

export function useUpdateWeights() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (weights: rulesApi.WeightOption[]) =>
      rulesApi.updateWeights(session!.accessToken, weights),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rules', 'weights'] }),
  });
}

// Padrão repetido para KnowledgeLevels, CoverageThreshold, HealthRanges
```

---

## 5. Componentes por Seção

### 5.1 WeightLabelsForm

```
┌─────────────────────────────────────────────────────┐
│ Weight Labels                                        │
│ ─────────────────────────────────────────────────── │
│  ID  │  Label                                        │
│  0   │ [Not applicable          ]                    │
│  1   │ [Good to have            ]                    │
│  2   │ [Important               ]                    │
│  3   │ [Mandatory               ]                    │
│                                       [Save]         │
└─────────────────────────────────────────────────────┘
```

- 4 inputs de texto (um por peso), ID exibido como label estático
- Validação: nenhum campo vazio
- `useMutation` → `PUT /api/rules/weights`

### 5.2 KnowledgeLevelsForm (Tech e Business, mesmo componente com prop `type`)

```
┌─────────────────────────────────────────────────────┐
│ Tech Knowledge Levels                                │
│ ─────────────────────────────────────────────────── │
│  0  │ [No knowledge            ]  [🗑]               │
│  1  │ [Know the theory         ]  [🗑]               │
│  2  │ [Limited practice        ]  [🗑]               │
│  3  │ [Extensive practice      ]  [🗑]               │
│  4  │ [Mastered the subject    ]  [🗑]               │
│                          [+ Add Level]  [Save]       │
└─────────────────────────────────────────────────────┘
```

- IDs são sequenciais e gerados automaticamente (0, 1, 2...)
- Botão "Add Level" adiciona linha ao final
- Botão de lixeira remove a linha (IDs são resequenciados no save)
- Validação: nenhum label vazio; ao menos 2 níveis
- `useMutation` → `PUT /api/rules/knowledge-levels`

### 5.3 CoverageThresholdForm

```
┌─────────────────────────────────────────────────────┐
│ Coverage Threshold                                   │
│ ─────────────────────────────────────────────────── │
│  Tech:      [Extensive practice     ▼]               │
│  Business:  [Able to present/teach  ▼]               │
│                                       [Save]         │
└─────────────────────────────────────────────────────┘
```

- Dois comboboxes (shadcn `<Select>`): opções vindas dos knowledge levels correspondentes
- `useMutation` → `PUT /api/rules/coverage-threshold` (chamado 2x independentemente)

### 5.4 HealthRangesForm

```
┌──────────────────────────────────────────────────────────┐
│ Health Ranges                                             │
│ ──────────────────────────────────────────────────────── │
│  Weight           │ On Track (min %)  │ Warning (min %)  │
│  Good to have     │ [40            ]  │ [0             ] │
│  Important        │ [60            ]  │ [40            ] │
│  Mandatory        │ [80            ]  │ [50            ] │
│                                               [Save]     │
└──────────────────────────────────────────────────────────┘
```

- 3 linhas (peso 1, 2, 3 — peso 0 "Not applicable" não tem health range)
- Labels dos pesos vêm dos weight options carregados
- 6 inputs numéricos (0–100), validação: `onTrackMin >= warningMin`
- `useMutation` → `PUT /api/rules/health-ranges`

---

## 6. Passos de Implementação

1. Criar `lib/api/rules.ts` com as funções de fetch (Seção 4.1).
2. Criar `hooks/useRules.ts` com os hooks TanStack Query (Seção 4.2).
3. Criar `components/rules/WeightLabelsForm.tsx`.
4. Criar `components/rules/KnowledgeLevelsForm.tsx` (recebe prop `type: 'tech' | 'business'`).
5. Criar `components/rules/CoverageThresholdForm.tsx`.
6. Criar `components/rules/HealthRangesForm.tsx`.
7. Criar `app/(app)/rules/page.tsx` — importa todos os componentes, envolve em `<AuthGuard allowedProfiles={['Admin']}>`.
8. Adicionar item "Rules" na Sidebar (`lib/nav-items.ts`) — já definido na spec de autenticação.

---

## 7. Informações Úteis

### 7.1 Componentes shadcn/ui utilizados

| Componente     | Uso                                      |
|----------------|------------------------------------------|
| `Input`        | Edição de labels e valores numéricos     |
| `Select`       | Coverage threshold combobox              |
| `Button`       | Botão Save e Add Level                   |
| `Table`        | Layout de Weight Labels e Health Ranges  |
| `Separator`    | Divisor entre seções                     |

### 7.2 Feedback de ação

- Sucesso: toast verde com mensagem "Saved successfully."
- Erro de validação: mensagem inline em vermelho abaixo do campo
- Erro de API: toast vermelho com mensagem do backend

### 7.3 Observações Técnicas

- As 6 seções carregam dados independentemente (`useQuery` separados). Se uma falhar, as outras continuam funcionando.
- O `queryKey` deve ser granular: `['rules', 'weights']`, `['rules', 'knowledge-levels', 'tech']`, etc.
- O formulário usa estado local (`useState`) inicializado com os dados do `useQuery`. Ao salvar, invalida a query para recarregar.
- Health Ranges: o "Critical" não é configurado — é implícito (abaixo do Warning min). Exibir isso na UI como informação visual.

### 7.4 Referências

- `documentos/tecnicos/backend/RULES-CONFIGURATION-configure-weight-labels-tech.md`
- `documentos/tecnicos/backend/RULES-CONFIGURATION-configure-tech-knowledge-levels-tech.md`
- `documentos/tecnicos/backend/RULES-CONFIGURATION-configure-health-ranges-tech.md`
- `documentos/definicoes/DESIGN_SYSTEM.md` — Seções 7.5 (Inputs), 7.3 (Botões)

---

## 8. Testes Automatizados

### 8.1 Gherkin

```gherkin
Scenario: Admin visualiza valores atuais de weight labels
  Given Admin está autenticado e acessa /rules
  When a página carrega
  Then exibe os 4 pesos com seus labels atuais nos inputs

Scenario: Admin edita e salva um weight label
  Given Admin está na seção Weight Labels
  When altera o label do peso 1 para "Nice to have" e clica Save
  Then a API recebe PUT /api/rules/weights com o novo valor
  And exibe toast de sucesso

Scenario: Validação de label vazio
  Given Admin limpa o label do peso 2
  When clica Save
  Then exibe mensagem de erro inline "Label cannot be empty"
  And a API não é chamada

Scenario: Admin adiciona nível de conhecimento Tech
  Given Admin está na seção Tech Knowledge Levels com 5 níveis
  When clica "+ Add Level" e preenche o label e clica Save
  Then a lista tem 6 níveis e a API recebe o conjunto completo

Scenario: Admin define coverage threshold
  Given os níveis Tech estão carregados
  When Admin seleciona "Extensive practice" no combobox Tech e clica Save
  Then a API recebe PUT /api/rules/coverage-threshold com o ID correto

Scenario: Acesso negado para não-Admin
  Given usuário com profile=Leadership acessa /rules
  Then vê mensagem "You do not have permission to access this page."
```

---

## 9. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-003 | Criação inicial    |

---
