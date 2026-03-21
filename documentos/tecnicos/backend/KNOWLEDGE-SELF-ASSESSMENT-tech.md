
# MODELO DE DOCUMENTAÇÃO — REFINAMENTO TÉCNICO

---

## 0. Metadados

| Campo         | Valor                                                                                          |
| ------------- | ---------------------------------------------------------------------------------------------- |
| Projeto       | Knowledge Map                                                                                  |
| Autor         | IA — gerado via Prompt-002                                                                     |
| Data          | 2026-03-20                                                                                     |
| Versão do doc | v1.0                                                                                           |
| Branch alvo   | develop                                                                                        |

> **Nota:** Este documento agrupa as 6 stories de Knowledge Self-Assessment: view-tech-items, select-tech-level, view-business-items, select-business-level, auto-save-selection e view-own-assessment-only. Todas fazem parte de um único módulo `assessments`.

---

## 1. Identificação de Modificações

* **Strategy:** [ ] Nova [ ] Modificar [x] N/S
* **Use Case:** [x] Nova [ ] Modificar [ ] N/S — Módulo `assessments` com endpoints de leitura e upsert
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `GET /api/assessments`, `PATCH /api/assessments`
* **Step:** [ ] Nova [ ] Modificar [x] N/S
* **core/dataprovider:** [x] Nova [ ] Modificar [ ] N/S — `src/modules/assessments/repository.ts`
* **core/database:** [x] Nova [ ] Modificar [ ] N/S — Tabela `assessments`

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Módulo `src/modules/assessments/` com: `controller.ts`, `service.ts`, `repository.ts`, `dto.ts`, `assessments.test.ts`
2. `GET /api/assessments?type=tech|business` — retorna itens do time do usuário (filtrados por team + type) com nível de conhecimento já salvo por esse usuário
3. `PATCH /api/assessments` — upsert de uma avaliação individual: `{ itemId, assessmentType, knowledgeLevelId }`
4. **Auto-save**: PATCH é chamado imediatamente a cada seleção (sem debounce — seleção pontual)
5. **Isolamento**: `user_id` extraído exclusivamente do JWT (`req.user.sub`) — nunca de parâmetros de request
6. **Filtro por team + type**: GET retorna apenas itens de categorias com `type = query.type` E `team CONTAINS user.team`
7. Validações Zod: `itemId` e `knowledgeLevelId` obrigatórios; `assessmentType` = `'tech' | 'business'`; `knowledgeLevelId` deve existir na tabela `knowledge_level_options` com o tipo correto
8. Proteção: `requireAuth + requireProfile('Frontline', 'Leadership', 'Admin') + requireTeam`
9. Testes unitários e de integração incluindo testes de segurança

### 2.2 Não inclui

1. Visualização de avaliações de outros usuários — por design, nunca exposto
2. Funcionalidade de apagar avaliação — não há "deselect" (usuário pode selecionar um nível diferente mas não limpar)
3. Calculos de cobertura para o dashboard — Phase 6/7

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta                                                                                         |
| ------ | ----------- | -------------------------------------------------------------------------------------------- |
| RNF-T1 | Performance | Persistência do PATCH < 500ms após seleção                                                   |
| RNF-T2 | Performance | Taxa de erro na persistência < 0,1%                                                          |
| RNF-T3 | Segurança   | `user_id` extraído do JWT — tentativa de usar `user_id` de outro usuário retorna HTTP 403    |
| RNF-T4 | Segurança   | 100% das queries filtradas por `user_id = req.user.sub` no backend                          |
| RNF-T5 | Integridade | Upsert: se avaliação existe para `(user_id, item_id, type)`, atualiza; senão cria            |

---

## 4. Contratos (Interfaces)

```typescript
// src/modules/assessments/dto.ts

export type AssessmentType = 'tech' | 'business';

export const GetAssessmentsQuerySchema = z.object({
  type: z.enum(['tech', 'business']),
});

export const UpsertAssessmentSchema = z.object({
  itemId:         z.string().min(1),
  assessmentType: z.enum(['tech', 'business']),
  knowledgeLevelId: z.number().int().min(0),
});
export type UpsertAssessmentDTO = z.infer<typeof UpsertAssessmentSchema>;

export interface AssessmentItemDTO {
  categoryId:   string;
  categoryName: string;
  itemId:       string;
  itemName:     string;
  knowledgeLevelId:    number | null; // null se ainda não avaliado
  knowledgeLevelLabel: string | null;
}

export interface UpsertedAssessmentDTO {
  userId:          string;
  itemId:          string;
  assessmentType:  AssessmentType;
  knowledgeLevelId: number;
  updatedAt:       string;
}
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

```prisma
model Assessment {
  userId           String   @map("user_id")
  itemId           String   @map("item_id")
  assessmentType   String   @map("assessment_type") // 'tech' | 'business'
  knowledgeLevelId Int      @map("knowledge_level_id")
  updatedAt        DateTime @updatedAt @map("updated_at")

  user  User                 @relation(fields: [userId], references: [id])
  item  Item                 @relation(fields: [itemId], references: [id])
  level KnowledgeLevelOption @relation(fields: [knowledgeLevelId, assessmentType], references: [id, type])

  @@id([userId, itemId, assessmentType])
  @@map("assessments")
}
```

### 5.2 Plano de Rollback

```sql
DROP TABLE IF EXISTS assessments;
```

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome               | Objetivo                                                                  | SQL (simplificado)                                                                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| findItemsWithAssessment | Listar itens do time do usuário com nível salvo (se houver)           | `SELECT c.id AS category_id, c.name AS category_name, i.id AS item_id, i.name AS item_name, a.knowledge_level_id, kl.label FROM categories c JOIN category_items ci ON ci.category_id=c.id JOIN items i ON i.id=ci.item_id LEFT JOIN assessments a ON a.item_id=i.id AND a.user_id=$1 AND a.assessment_type=$2 LEFT JOIN knowledge_level_options kl ON kl.id=a.knowledge_level_id AND kl.type=$2 WHERE c.type=$2 AND $3 = ANY(c.team) AND c.deleted_at IS NULL AND i.deleted_at IS NULL ORDER BY c.name, i.name` |
| upsertAssessment   | Criar ou atualizar avaliação                                              | `INSERT INTO assessments (user_id, item_id, assessment_type, knowledge_level_id, updated_at) VALUES ($1,$2,$3,$4,NOW()) ON CONFLICT (user_id, item_id, assessment_type) DO UPDATE SET knowledge_level_id=EXCLUDED.knowledge_level_id, updated_at=NOW()` |

---

## 7. Exemplos de Entrada / Saída

### 7.1 GET /api/assessments?type=tech (HTTP 200)

```json
{
  "data": [
    {
      "categoryId": "clxabc789",
      "categoryName": "Cloud Fundamentals",
      "itemId": "clxitem001",
      "itemName": "Kubernetes",
      "knowledgeLevelId": 3,
      "knowledgeLevelLabel": "Extensive practice"
    },
    {
      "categoryId": "clxabc789",
      "categoryName": "Cloud Fundamentals",
      "itemId": "clxitem002",
      "itemName": "Docker",
      "knowledgeLevelId": null,
      "knowledgeLevelLabel": null
    }
  ]
}
```

### 7.2 PATCH /api/assessments (HTTP 200)

**Entrada:**
```json
{ "itemId": "clxitem001", "assessmentType": "tech", "knowledgeLevelId": 3 }
```
**Saída:**
```json
{
  "data": {
    "userId": "clxabc123",
    "itemId": "clxitem001",
    "assessmentType": "tech",
    "knowledgeLevelId": 3,
    "updatedAt": "2026-03-20T10:05:00Z"
  },
  "message": "Assessment saved."
}
```

### 7.3 Tentativa com user_id de outro usuário (HTTP 403)

```json
{ "error": { "code": "FORBIDDEN", "message": "You do not have permission to access this resource." } }
```

---

## 8. Passos de Implementação

1. Criar model `Assessment` em `prisma/schema.prisma` e executar migration.
2. Criar `src/modules/assessments/dto.ts`.
3. Criar `src/modules/assessments/repository.ts`:
   - `findItemsWithAssessment(userId, assessmentType, userTeams)` — query com LEFT JOIN
   - `upsertAssessment(userId, dto)` — upsert por `(userId, itemId, assessmentType)`
4. Criar `src/modules/assessments/service.ts`:
   - `getAssessments(userId, query, userTeams)` — chama repository com filtros corretos
   - `upsertAssessment(userId, dto)` — valida que `knowledgeLevelId` existe para o tipo correto; chama repository
5. Criar `src/modules/assessments/controller.ts`:
   - `GET /`: extrai `req.user.sub` e `req.user.team` do JWT; valida query; chama service
   - `PATCH /`: extrai `req.user.sub`; valida body; chama service — nunca aceita `userId` do body
6. Registrar rotas:
   ```typescript
   router.get('/api/assessments',  requireAuth, requireProfile('Frontline','Leadership','Admin'), requireTeam, assessmentsController.list);
   router.patch('/api/assessments', requireAuth, requireProfile('Frontline','Leadership','Admin'), requireTeam, assessmentsController.upsert);
   ```
7. Criar testes incluindo testes de segurança (tentativa de acessar dados de outro usuário).

---

## 9. Informações Úteis

### 9.1 Novas Entidades

```typescript
export interface Assessment {
  userId:           string;
  itemId:           string;
  assessmentType:   'tech' | 'business';
  knowledgeLevelId: number;
  updatedAt:        Date;
}
```

### 9.2 Constantes Necessárias

```typescript
export const ASSESSMENT_TYPES = ['tech', 'business'] as const;
export type AssessmentType = (typeof ASSESSMENT_TYPES)[number];
```

### 9.3 Observações Técnicas

- A query de `GET` usa LEFT JOIN com `assessments` para retornar **todos os itens** do time, independente de já terem sido avaliados. Itens não avaliados retornam `knowledgeLevelId: null`.
- O `user_id` é sempre extraído de `req.user.sub` (JWT). Se o body do PATCH contiver um `userId`, ele deve ser ignorado — nunca confiado.
- Isolamento: a middleware `requireTeam` garante que usuários sem time não chegam ao service.
- Filtro por time: `user.team` pode ser array (ex. `["Pre-Sales", "Post-Sales"]`). A query usa `ANY(c.team)` com um dos times do usuário — ou os itens de ambos os times são retornados se o usuário pertence a ambos.
- **Otimização**: a query principal usa um único SQL com JOINs para evitar N+1. Não buscar avaliações separadamente.

### 9.4 Referências de Código

- `documentos/negocio/KNOWLEDGE-SELF-ASSESSMENT-view-tech-items.md`
- `documentos/negocio/KNOWLEDGE-SELF-ASSESSMENT-select-tech-level.md`
- `documentos/negocio/KNOWLEDGE-SELF-ASSESSMENT-auto-save-selection.md`
- `documentos/negocio/KNOWLEDGE-SELF-ASSESSMENT-view-own-assessment-only.md`

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Exibição dos itens Tech com avaliação existente
  Given usuário tem team=["Pre-Sales"] e type=["Tech"]
  When chama GET /api/assessments?type=tech
  Then retorna itens Tech de categorias Pre-Sales
   And itens já avaliados exibem knowledgeLevelId preenchido
   And itens não avaliados exibem knowledgeLevelId = null

Scenario: Auto-save bem-sucedido
  Given usuário está autenticado com team Pre-Sales
  When envia PATCH /api/assessments com itemId, assessmentType="tech", knowledgeLevelId=3
  Then retorna HTTP 200 e a avaliação é persistida no banco

Scenario: Upsert atualiza avaliação existente
  Given usuário já avaliou item "Kubernetes" com nível 2
  When envia PATCH com mesmo itemId e knowledgeLevelId=4
  Then retorna HTTP 200 e o banco registra nível 4 (não duplica)

Scenario: Persistência verificada após reload
  Given usuário avaliou 3 itens
  When chama GET /api/assessments novamente
  Then os 3 itens exibem os níveis previamente selecionados

Scenario: Proteção de dados — backend filtra por user_id do JWT
  Given usuário A está autenticado
  When chama GET /api/assessments
  Then recebe apenas suas próprias avaliações, não as de usuário B

Scenario: Tentativa de fraude com user_id no body
  Given atacante envia PATCH com user_id de outro usuário no body
  When o servidor processa a requisição
  Then a avaliação é salva com o user_id do JWT, ignorando o body

Scenario: Usuário sem time bloqueado
  Given usuário tem team = []
  When tenta GET /api/assessments
  Then retorna HTTP 403 com code TEAM_NOT_ASSIGNED
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial — agrupa as 6 stories de Knowledge Self-Assessment |

---
