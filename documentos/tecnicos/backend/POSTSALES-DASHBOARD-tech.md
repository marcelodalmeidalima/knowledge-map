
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

> **Nota:** Este documento agrupa as 5 stories de Post-Sales Dashboard: tech-categories-chart, tech-items-chart, business-categories-chart, business-items-chart e filter-by-category. Reutiliza o módulo `dashboard` criado na spec 6.1 (Pre-Sales Dashboard), parametrizado por `team='Post-Sales'` e `weight_field='weight_postsales_id'`. Não há nova estrutura de módulo — apenas novos endpoints e ajustes no `DashboardRepository`.

---

## 1. Identificação de Modificações

* **Strategy:** [ ] Nova [ ] Modificar [x] N/S
* **Use Case:** [ ] Nova [x] Modificar [ ] N/S — Estende o módulo `dashboard` existente com endpoints Post-Sales
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `GET /api/dashboard/postsales/categories?type=tech|business[&categoryId=id]`, `GET /api/dashboard/postsales/items?type=tech|business[&categoryId=id]`, `GET /api/dashboard/postsales/filters?type=tech|business`
* **Step:** [ ] Nova [ ] Modificar [x] N/S
* **core/dataprovider:** [ ] Nova [x] Modificar [ ] N/S — `src/modules/dashboard/repository.ts` recebe suporte ao campo `weight_postsales_id`
* **core/database:** [ ] Nova [ ] Modificar [x] N/S — Sem novas tabelas; queries sobre tabelas existentes

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Extensão de `src/modules/dashboard/` — mesmos arquivos (`controller.ts`, `service.ts`, `repository.ts`) da spec 6.1, sem duplicação
2. `GET /api/dashboard/postsales/categories?type=tech|business[&categoryId=id]` — dados do gráfico Categories para Post-Sales
3. `GET /api/dashboard/postsales/items?type=tech|business[&categoryId=id]` — dados do gráfico Items para Post-Sales
4. `GET /api/dashboard/postsales/filters?type=tech|business` — lista categorias disponíveis para o combobox de filtro
5. Cálculo de cobertura de categorias: média das taxas de cobertura dos itens com `weight_postsales_id`
6. Cálculo de cobertura de itens: % de usuários Post-Sales com nível >= threshold
7. Cálculo de cor de saúde: baseado na média de `weight_postsales_id` (ceiling) e health ranges configurados
8. Filtro opcional `categoryId`: quando presente, limita resultados à categoria especificada
9. Proteção: `requireAuth + requireProfile('Frontline', 'Leadership', 'Admin') + requireTeam` + validação que `user.team` inclui `Post-Sales`
10. Testes unitários dos cálculos e testes de integração

### 2.2 Não inclui

1. Dashboard Pre-Sales — spec 6.1
2. Renderização de gráficos (Recharts) — escopo de frontend
3. Persistência de estado do filtro — gerenciado no frontend
4. Criação de novos arquivos de módulo — reutilização total do módulo `dashboard`

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta                                                                                    |
| ------ | ----------- | --------------------------------------------------------------------------------------- |
| RNF-T1 | Performance | Gráfico carregado em < 3 segundos — queries otimizadas com índices adequados            |
| RNF-T2 | Consistência| Dados sempre refletem as últimas avaliações (sem cache de longa duração)                |
| RNF-T3 | Segurança   | Somente usuários com `team` incluindo `Post-Sales` acessam estes endpoints              |
| RNF-T4 | Precisão    | Cálculos matemáticos testados unitariamente com dados conhecidos                        |

---

## 4. Contratos (Interfaces)

```typescript
// src/modules/dashboard/dto.ts — sem alterações em relação à spec 6.1
// Os mesmos DTOs são reutilizados: CategoryCoverageDTO, ItemCoverageDTO, FilterCategoryDTO, DashboardQuerySchema

// Nenhum novo tipo é necessário. A distinção Pre-Sales / Post-Sales é feita via parâmetro
// interno 'team' passado pelo controller, não via novos contratos de API.

// Referência completa dos DTOs em PRESALES-DASHBOARD-tech.md (spec 6.1), Seção 4.
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

Nenhuma nova tabela. Queries sobre: `categories`, `category_items`, `items`, `assessments`, `knowledge_level_options`, `system_settings`, `health_ranges`, `users`.

A única diferença em relação à spec 6.1 é o uso de `ci.weight_postsales_id` (ao invés de `ci.weight_presales_id`) nas queries de cobertura.

### 5.2 Plano de Rollback

Não aplicável (sem migração nova).

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome                        | Objetivo                                                              |
| --------------------------- | --------------------------------------------------------------------- |
| getCoverageByCategory       | Cobertura % por categoria + peso médio (Post-Sales)                  |
| getCoverageByItem           | Cobertura % por item + peso postsales                                |
| getTotalUsersByTeamAndType  | Denominador dos cálculos (usuários Post-Sales tipo Tech ou Business) |
| getCategories               | Lista de categorias para o filtro (combobox)                         |

**Exemplo — getCoverageByItem (Tech, Post-Sales):**
```sql
SELECT
  i.id            AS item_id,
  i.name          AS item_name,
  c.id            AS category_id,
  c.name          AS category_name,
  ci.weight_postsales_id AS weight_id,
  COUNT(DISTINCT a.user_id) FILTER (
    WHERE a.knowledge_level_id >= (
      SELECT value::int FROM system_settings WHERE key = 'tech_coverage_threshold_id'
    )
  )::float / NULLIF((
    SELECT COUNT(*) FROM users
    WHERE 'Post-Sales' = ANY(team)
    AND 'Tech' = ANY(type)
    AND deleted_at IS NULL
  ), 0) * 100 AS coverage_percent
FROM items i
JOIN category_items ci ON ci.item_id = i.id
JOIN categories c ON c.id = ci.category_id
LEFT JOIN assessments a ON a.item_id = i.id AND a.assessment_type = 'tech'
LEFT JOIN users u ON u.id = a.user_id AND 'Post-Sales' = ANY(u.team) AND 'Tech' = ANY(u.type) AND u.deleted_at IS NULL
WHERE c.type = 'tech'
  AND 'Post-Sales' = ANY(c.team)
  AND c.deleted_at IS NULL
  AND i.deleted_at IS NULL
  [AND c.id = $1]  -- filtro opcional por categoria
GROUP BY i.id, i.name, c.id, c.name, ci.weight_postsales_id
ORDER BY c.name, i.name;
```

> **Diferença em relação à spec 6.1:** `ci.weight_postsales_id` no lugar de `ci.weight_presales_id`; denominador filtra `'Post-Sales' = ANY(team)` no lugar de `'Pre-Sales'`; JOIN de usuários também filtra por `'Post-Sales'`.

---

## 7. Exemplos de Entrada / Saída

### 7.1 GET /api/dashboard/postsales/categories?type=tech (HTTP 200)

```json
{
  "data": [
    {
      "categoryId": "clxabc789",
      "categoryName": "Cloud Fundamentals",
      "coveragePercent": 68.0,
      "healthLevel": "on_track",
      "color": "#34A853",
      "avgWeightId": 2
    },
    {
      "categoryId": "clxdef456",
      "categoryName": "Container Orchestration",
      "coveragePercent": 25.0,
      "healthLevel": "critical",
      "color": "#EA4335",
      "avgWeightId": 3
    }
  ]
}
```

### 7.2 GET /api/dashboard/postsales/items?type=tech&categoryId=clxabc789 (HTTP 200)

```json
{
  "data": [
    {
      "itemId": "clxitem001",
      "itemName": "Kubernetes",
      "categoryId": "clxabc789",
      "categoryName": "Cloud Fundamentals",
      "coveragePercent": 55.0,
      "healthLevel": "warning",
      "color": "#FBBC04",
      "weightId": 2
    }
  ]
}
```

### 7.3 GET /api/dashboard/postsales/filters?type=tech (HTTP 200)

```json
{
  "data": [
    { "id": "clxabc789", "name": "Cloud Fundamentals" },
    { "id": "clxdef456", "name": "Container Orchestration" }
  ]
}
```

### 7.4 Usuário sem Post-Sales no team (HTTP 403)

```json
{ "error": { "code": "FORBIDDEN", "message": "You do not have permission to access this resource." } }
```

---

## 8. Passos de Implementação

> A estrutura do módulo `dashboard` já foi criada na spec 6.1. Este spec adiciona apenas os novos endpoints e estende os métodos existentes do repository com suporte a `weight_postsales_id`.

1. **Estender `src/modules/dashboard/repository.ts`:**
   - Parametrizar `getCoverageByItem(team, type, categoryId?)` para receber `weightField: 'weight_presales_id' | 'weight_postsales_id'` e usar dinamicamente na query SQL
   - Parametrizar `getCoverageByCategory(team, type, categoryId?)` da mesma forma
   - `getFilterCategories(team, type)` já é parametrizado por `team` — sem alteração

2. **Estender `src/modules/dashboard/service.ts`:**
   - `getCategories(team, query)` e `getItems(team, query)` já recebem `team` como parâmetro — inferir `weightField` com base no team:
     ```typescript
     const weightField = team === 'Pre-Sales' ? 'weight_presales_id' : 'weight_postsales_id';
     ```
   - `getFilters(team, type)` sem alteração

3. **Estender `src/modules/dashboard/controller.ts`:**
   - Adicionar 3 handlers Post-Sales (análogos aos Pre-Sales, passando `team='Post-Sales'`):
     ```typescript
     postsalesCategories: (req, res) => dashboardService.getCategories('Post-Sales', query)
     postsalesItems:      (req, res) => dashboardService.getItems('Post-Sales', query)
     postsalesFilters:    (req, res) => dashboardService.getFilters('Post-Sales', type)
     ```
   - Guard de team: verificar que `req.user.team` inclui `'Post-Sales'`

4. **Registrar rotas:**
   ```typescript
   router.get('/api/dashboard/postsales/categories', requireAuth, requireTeam, dashboardController.postsalesCategories);
   router.get('/api/dashboard/postsales/items',      requireAuth, requireTeam, dashboardController.postsalesItems);
   router.get('/api/dashboard/postsales/filters',    requireAuth, requireTeam, dashboardController.postsalesFilters);
   ```

5. **Adicionar testes de integração Post-Sales** em `dashboard.test.ts` (mesmo arquivo da spec 6.1).

---

## 9. Informações Úteis

### 9.1 Novas Entidades

Nenhuma nova entidade de banco.

### 9.2 Constantes Necessárias

```typescript
// Nenhuma constante nova. Reutilizar de spec 6.1:
export const HEALTH_COLORS: Record<HealthLevel, HealthColor> = {
  on_track: '#34A853',
  warning:  '#FBBC04',
  critical: '#EA4335',
};

export const DEFAULT_COLOR: HealthColor = '#34A853';
```

### 9.3 Observações Técnicas

**Parametrização de weight_field:**
- Pre-Sales usa `ci.weight_presales_id` → `DashboardRepository.getCoverageByItem(..., 'weight_presales_id')`
- Post-Sales usa `ci.weight_postsales_id` → `DashboardRepository.getCoverageByItem(..., 'weight_postsales_id')`
- O campo é interpolado de forma segura na query (não vem do usuário — é determinado internamente pelo `service` com base no `team`)

**Denominador dos cálculos:**
- Tech: `COUNT(users WHERE 'Post-Sales' = ANY(team) AND 'Tech' = ANY(type) AND deleted_at IS NULL)`
- Business: `COUNT(users WHERE 'Post-Sales' = ANY(team) AND 'Business' = ANY(type) AND deleted_at IS NULL)`

**Algoritmo de cálculo de cor da categoria (idêntico ao Pre-Sales):**
1. Para cada item da categoria, obter `weight_postsales_id` (excluir peso 0)
2. Média dos IDs de peso = `SUM(weightId) / COUNT(items com peso != 0)`
3. `avgWeight = CEIL(media)` — arredondar para cima
4. Consultar `health_ranges WHERE weight_id = avgWeight`
5. Classificar: `if coveragePercent >= onTrack.min → on_track; elif coveragePercent >= warning.min → warning; else → critical`

**Guard de team no controller:**
```typescript
// Após requireTeam (que garante que user.team não está vazio):
if (!req.user.team.includes('Post-Sales')) {
  throw new AppError(403, 'FORBIDDEN', 'You do not have permission to access this resource.');
}
```

**Itens em múltiplas categorias Post-Sales:** mesma decisão da spec 6.1 — aparecem uma vez por categoria no gráfico de items (reflete a lógica de pesos independentes por associação).

**Peso 0 (Not applicable):** excluído do cálculo de média de pesos para cor da categoria. Se todos os pesos forem 0, não classificar (cor neutra ou não exibir).

### 9.4 Referências de Código

- [PRESALES-DASHBOARD-tech.md](PRESALES-DASHBOARD-tech.md) — módulo base que este spec estende
- `documentos/negocio/POSTSALES-DASHBOARD-tech-categories-chart.md`
- `documentos/negocio/POSTSALES-DASHBOARD-tech-items-chart.md`
- `documentos/negocio/POSTSALES-DASHBOARD-filter-by-category.md`
- [RULES-CONFIGURATION-configure-health-ranges-tech.md](RULES-CONFIGURATION-configure-health-ranges-tech.md)
- [MAPPING-CONFIGURATION-associate-items-categories-weights-tech.md](MAPPING-CONFIGURATION-associate-items-categories-weights-tech.md) — tabela `category_items` com `weight_postsales_id`

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Gráfico de categorias Tech Post-Sales — On Track
  Given categoria "Cloud Fundamentals" tem peso postsales médio 2 (Important) e 68% de cobertura Post-Sales
  And range On Track para peso 2 é 60%-100%
  When chama GET /api/dashboard/postsales/categories?type=tech
  Then retorna coveragePercent=68 e color="#34A853"

Scenario: Gráfico de categorias Tech Post-Sales — Critical
  Given categoria "Container Orchestration" tem peso postsales médio 3 (Mandatory) e 25% de cobertura Post-Sales
  And range Critical para peso 3 é 0%-49%
  When chama GET /api/dashboard/postsales/categories?type=tech
  Then retorna coveragePercent=25 e color="#EA4335"

Scenario: Gráfico de itens Post-Sales — Warning
  Given item "Terraform" tem peso Post-Sales = 2 e 50% de cobertura Post-Sales
  And range Warning para peso 2 é 40%-59%
  When chama GET /api/dashboard/postsales/items?type=tech
  Then retorna item com color="#FBBC04"

Scenario: Filtro por categoria específica Post-Sales
  Given filtro categoryId = "clxabc789" (Cloud Fundamentals)
  When chama GET /api/dashboard/postsales/items?type=tech&categoryId=clxabc789
  Then retorna apenas itens da categoria "Cloud Fundamentals"

Scenario: Filtro "All" retorna todas as categorias Post-Sales
  Given nenhum categoryId especificado
  When chama GET /api/dashboard/postsales/categories?type=tech
  Then retorna todas as categorias Tech do time Post-Sales

Scenario: Usuário sem Post-Sales no team bloqueado
  Given usuário tem team = ["Pre-Sales"]
  When tenta GET /api/dashboard/postsales/categories
  Then retorna HTTP 403

Scenario: Usuário com ambos os times acessa Post-Sales
  Given usuário tem team = ["Pre-Sales", "Post-Sales"]
  When chama GET /api/dashboard/postsales/categories?type=tech
  Then retorna dados Post-Sales calculados corretamente

Scenario: Gráfico Business Post-Sales
  Given existem categorias Business Post-Sales e avaliações Business
  When chama GET /api/dashboard/postsales/categories?type=business
  Then retorna dados calculados com threshold Business e pesos postsales

Scenario: Denominador correto — apenas usuários Post-Sales
  Given existem 10 usuários Pre-Sales Tech e 5 usuários Post-Sales Tech
  And item "Kubernetes" tem 3 avaliações de usuários Post-Sales acima do threshold
  When chama GET /api/dashboard/postsales/items?type=tech
  Then retorna coveragePercent=60 (3/5 * 100), não 30 (3/10 * 100)
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial — agrupa as 5 stories Post-Sales Dashboard; estende módulo `dashboard` da spec 6.1 |

---
