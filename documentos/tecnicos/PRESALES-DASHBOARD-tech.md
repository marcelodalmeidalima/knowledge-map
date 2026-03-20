
# MODELO DE DOCUMENTAÇÃO — REFINAMENTO TÉCNICO

---

## 0. Metadados

| Campo         | Valor                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------- |
| Projeto       | Knowledge Map                                                                               |
| Autor         | IA — gerado via Prompt-002                                                                  |
| Data          | 2026-03-20                                                                                  |
| Versão do doc | v1.0                                                                                        |
| Branch alvo   | develop                                                                                     |

> **Nota:** Este documento agrupa as 5 stories de Pre-Sales Dashboard: tech-categories-chart, tech-items-chart, business-categories-chart, business-items-chart e filter-by-category.

---

## 1. Identificação de Modificações

* **Strategy:** [ ] Nova [ ] Modificar [x] N/S
* **Use Case:** [x] Nova [ ] Modificar [ ] N/S — Módulo `dashboard` com endpoints de dados para gráficos
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `GET /api/dashboard/presales/categories?type=tech|business&categoryId=<opcional>` e `GET /api/dashboard/presales/items?type=tech|business&categoryId=<opcional>`
* **Step:** [ ] Nova [ ] Modificar [x] N/S
* **core/dataprovider:** [x] Nova [ ] Modificar [ ] N/S — `src/modules/dashboard/repository.ts`
* **core/database:** [ ] Nova [ ] Modificar [x] N/S — Sem novas tabelas; queries sobre tabelas existentes

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Módulo `src/modules/dashboard/` com: `controller.ts`, `service.ts`, `repository.ts`, `dto.ts`, `dashboard.test.ts`
2. `GET /api/dashboard/presales/categories?type=tech|business[&categoryId=id]` — dados do gráfico Categories
3. `GET /api/dashboard/presales/items?type=tech|business[&categoryId=id]` — dados do gráfico Items
4. Cálculo de cobertura de categorias: média das taxas de cobertura dos itens (detalhado em RN)
5. Cálculo de cobertura de itens: % de usuários com nível >= threshold
6. Cálculo de cor de saúde: baseado na média de pesos (ceiling) e health ranges configurados
7. Filtro opcional `categoryId`: quando presente, limita resultados à categoria especificada
8. `GET /api/dashboard/presales/filters?type=tech|business` — lista categorias disponíveis para o combobox de filtro
9. Proteção: `requireAuth + requireProfile('Frontline', 'Leadership', 'Admin') + requireTeam` + validação que `user.team` inclui `Pre-Sales`
10. Testes unitários dos cálculos e testes de integração

### 2.2 Não inclui

1. Dashboard Post-Sales — spec 7.1
2. Renderização de gráficos (Recharts) — escopo de frontend
3. Persistência de estado do filtro — gerenciado no frontend

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta                                                                                    |
| ------ | ----------- | --------------------------------------------------------------------------------------- |
| RNF-T1 | Performance | Gráfico carregado em < 3 segundos — queries otimizadas com índices adequados            |
| RNF-T2 | Consistência| Dados sempre refletem as últimas avaliações (sem cache de longa duração)                |
| RNF-T3 | Segurança   | Somente usuários com `team` incluindo `Pre-Sales` acessam estes endpoints               |
| RNF-T4 | Precisão    | Cálculos matemáticos testados unitariamente com dados conhecidos                        |

---

## 4. Contratos (Interfaces)

```typescript
// src/modules/dashboard/dto.ts

export type HealthLevel = 'on_track' | 'warning' | 'critical';
export type HealthColor = '#34A853' | '#FBBC04' | '#EA4335';

export interface CategoryCoverageDTO {
  categoryId:   string;
  categoryName: string;
  coveragePercent: number;    // 0–100
  healthLevel:  HealthLevel;
  color:        HealthColor;
  avgWeightId:  number;       // peso médio arredondado (ceiling)
}

export interface ItemCoverageDTO {
  itemId:       string;
  itemName:     string;
  categoryId:   string;
  categoryName: string;
  coveragePercent: number;
  healthLevel:  HealthLevel;
  color:        HealthColor;
  weightId:     number; // peso presales do item na categoria
}

export interface FilterCategoryDTO {
  id:   string;
  name: string;
}

export const DashboardQuerySchema = z.object({
  type:       z.enum(['tech', 'business']),
  categoryId: z.string().optional(),
});
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

Nenhuma nova tabela. Queries sobre: `categories`, `category_items`, `items`, `assessments`, `knowledge_level_options`, `system_settings`, `health_ranges`, `users`.

### 5.2 Plano de Rollback

Não aplicável.

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome                        | Objetivo                                                              |
| --------------------------- | --------------------------------------------------------------------- |
| getCoverageByCategory       | Cobertura % por categoria + peso médio                               |
| getCoverageByItem           | Cobertura % por item + peso presales                                 |
| getTotalUsersByTeamAndType  | Denominador dos cálculos (usuários Pre-Sales tipo Tech ou Business)  |
| getCategories               | Lista de categorias para o filtro (combobox)                         |

**Exemplo — getCoverageByItem (Tech, Pre-Sales):**
```sql
SELECT
  i.id            AS item_id,
  i.name          AS item_name,
  c.id            AS category_id,
  c.name          AS category_name,
  ci.weight_presales_id AS weight_id,
  COUNT(DISTINCT a.user_id) FILTER (
    WHERE a.knowledge_level_id >= (
      SELECT value::int FROM system_settings WHERE key = 'tech_coverage_threshold_id'
    )
  )::float / NULLIF((
    SELECT COUNT(*) FROM users
    WHERE 'Pre-Sales' = ANY(team)
    AND 'Tech' = ANY(type)
    AND deleted_at IS NULL
  ), 0) * 100 AS coverage_percent
FROM items i
JOIN category_items ci ON ci.item_id = i.id
JOIN categories c ON c.id = ci.category_id
LEFT JOIN assessments a ON a.item_id = i.id AND a.assessment_type = 'tech'
LEFT JOIN users u ON u.id = a.user_id AND 'Pre-Sales' = ANY(u.team) AND 'Tech' = ANY(u.type) AND u.deleted_at IS NULL
WHERE c.type = 'tech'
  AND 'Pre-Sales' = ANY(c.team)
  AND c.deleted_at IS NULL
  AND i.deleted_at IS NULL
  [AND c.id = $1]  -- filtro opcional por categoria
GROUP BY i.id, i.name, c.id, c.name, ci.weight_presales_id
ORDER BY c.name, i.name;
```

---

## 7. Exemplos de Entrada / Saída

### 7.1 GET /api/dashboard/presales/categories?type=tech (HTTP 200)

```json
{
  "data": [
    {
      "categoryId": "clxabc789",
      "categoryName": "Cloud Fundamentals",
      "coveragePercent": 72.5,
      "healthLevel": "on_track",
      "color": "#34A853",
      "avgWeightId": 2
    },
    {
      "categoryId": "clxdef456",
      "categoryName": "Container Orchestration",
      "coveragePercent": 31.0,
      "healthLevel": "critical",
      "color": "#EA4335",
      "avgWeightId": 3
    }
  ]
}
```

### 7.2 GET /api/dashboard/presales/items?type=tech&categoryId=clxabc789 (HTTP 200)

```json
{
  "data": [
    {
      "itemId": "clxitem001",
      "itemName": "Kubernetes",
      "categoryId": "clxabc789",
      "categoryName": "Cloud Fundamentals",
      "coveragePercent": 60.0,
      "healthLevel": "on_track",
      "color": "#34A853",
      "weightId": 2
    }
  ]
}
```

### 7.3 GET /api/dashboard/presales/filters?type=tech (HTTP 200)

```json
{
  "data": [
    { "id": "clxabc789", "name": "Cloud Fundamentals" },
    { "id": "clxdef456", "name": "Container Orchestration" }
  ]
}
```

---

## 8. Passos de Implementação

1. Criar `src/modules/dashboard/dto.ts`.
2. Criar `src/modules/dashboard/repository.ts`:
   - `getCoverageByCategory(team, type, categoryId?)` — ver SQL Seção 6
   - `getCoverageByItem(team, type, categoryId?)` — ver SQL Seção 6
   - `getFilterCategories(team, type)` — lista para o combobox
3. Criar `src/modules/dashboard/service.ts`:
   - `getCategories(team, query)`:
     - Chama `getCoverageByCategory`
     - Para cada categoria: calcula média de pesos (ceiling), determina healthLevel/color com `healthRangesService.classify(weightId, coveragePercent)`
   - `getItems(team, query)`:
     - Chama `getCoverageByItem`
     - Para cada item: determina healthLevel/color com peso presales do item
   - `getFilters(team, type)`: retorna lista de categorias
4. Criar `src/modules/dashboard/controller.ts` com 3 endpoints.
5. Registrar rotas:
   ```typescript
   router.get('/api/dashboard/presales/categories', requireAuth, requireTeam, dashboardController.presalesCategories);
   router.get('/api/dashboard/presales/items',      requireAuth, requireTeam, dashboardController.presalesItems);
   router.get('/api/dashboard/presales/filters',    requireAuth, requireTeam, dashboardController.presalesFilters);
   ```
6. Criar helper `classifyHealth(weightId, coveragePercent, healthRanges): { healthLevel, color }`.
7. Criar testes unitários para `classifyHealth` e testes de integração com dados de banco.

---

## 9. Informações Úteis

### 9.1 Novas Entidades

Nenhuma nova entidade de banco.

### 9.2 Constantes Necessárias

```typescript
export const HEALTH_COLORS: Record<HealthLevel, HealthColor> = {
  on_track: '#34A853',
  warning:  '#FBBC04',
  critical: '#EA4335',
};

export const DEFAULT_COLOR: HealthColor = '#34A853'; // peso 0 (Not applicable) não entra em health ranges
```

### 9.3 Observações Técnicas

**Algoritmo de cálculo de cor da categoria:**
1. Para cada item da categoria, obter `weight_presales_id` (excluir peso 0)
2. Média dos IDs de peso = `SUM(weightId) / COUNT(items com peso != 0)`
3. `avgWeight = CEIL(media)` — arredondar para cima
4. Consultar `health_ranges WHERE weight_id = avgWeight`
5. Classificar: `if coveragePercent >= onTrack.min → on_track; elif coveragePercent >= warning.min → warning; else → critical`

**Denominador dos cálculos:**
- Tech: `COUNT(users WHERE 'Pre-Sales' = ANY(team) AND 'Tech' = ANY(type) AND deleted_at IS NULL)`
- Business: `COUNT(users WHERE 'Pre-Sales' = ANY(team) AND 'Business' = ANY(type) AND deleted_at IS NULL)`

**Questão pendente (PO):** itens em múltiplas categorias Pre-Sales — aparecem uma vez por categoria no gráfico de items ou consolidados? Decisão atual: uma vez por categoria (reflete a lógica de pesos independentes por associação).

**Peso 0 (Not applicable):** excluído do cálculo de média de pesos para cor da categoria. Se todos os pesos forem 0, não classificar (cor neutra ou não exibir).

### 9.4 Referências de Código

- `documentos/negocio/PRESALES-DASHBOARD-tech-categories-chart.md`
- `documentos/negocio/PRESALES-DASHBOARD-tech-items-chart.md`
- `documentos/negocio/PRESALES-DASHBOARD-filter-by-category.md`
- [RULES-CONFIGURATION-configure-health-ranges-tech.md](RULES-CONFIGURATION-configure-health-ranges-tech.md)
- [KNOWLEDGE-SELF-ASSESSMENT-tech.md](KNOWLEDGE-SELF-ASSESSMENT-tech.md) — tabela `assessments`

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Gráfico de categorias Tech Pre-Sales — On Track
  Given categoria "Cloud Fundamentals" tem peso médio 2 (Important) e 72% de cobertura
  And range On Track para peso 2 é 60%-100%
  When chama GET /api/dashboard/presales/categories?type=tech
  Then retorna coveragePercent=72 e color="#34A853"

Scenario: Gráfico de categorias Tech Pre-Sales — Critical
  Given categoria "Container Orchestration" tem peso médio 3 (Mandatory) e 31% de cobertura
  And range Critical para peso 3 é 0%-49%
  When chama GET /api/dashboard/presales/categories?type=tech
  Then retorna coveragePercent=31 e color="#EA4335"

Scenario: Gráfico de itens — Warning
  Given item "Terraform" tem peso Pre-Sales = 2 e 50% de cobertura
  And range Warning para peso 2 é 40%-59%
  When chama GET /api/dashboard/presales/items?type=tech
  Then retorna item com color="#FBBC04"

Scenario: Filtro por categoria específica
  Given filtro categoryId = "clxabc789" (Cloud Fundamentals)
  When chama GET /api/dashboard/presales/items?type=tech&categoryId=clxabc789
  Then retorna apenas itens da categoria "Cloud Fundamentals"

Scenario: Filtro "All" retorna todas as categorias
  Given nenhum categoryId especificado
  When chama GET /api/dashboard/presales/categories?type=tech
  Then retorna todas as categorias Tech do time Pre-Sales

Scenario: Usuário sem Pre-Sales no team bloqueado
  Given usuário tem team = ["Post-Sales"]
  When tenta GET /api/dashboard/presales/categories
  Then retorna HTTP 403

Scenario: Gráfico Business Pre-Sales
  Given existem categorias Business Pre-Sales e avaliações Business
  When chama GET /api/dashboard/presales/categories?type=business
  Then retorna dados calculados com threshold Business e pesos presales
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial — agrupa as 5 stories Pre-Sales Dashboard |

---
