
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

* **Strategy:** [ ] Nova [ ] Modificar [x] N/S
* **Use Case:** [ ] Nova [x] Modificar [ ] N/S — Adição de endpoints de knowledge levels ao módulo `rules` (criado na spec 2.1)
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `GET /api/rules/knowledge-levels/tech`, `POST`, `PUT /:id`, `DELETE /:id`
* **Step:** [ ] Nova [ ] Modificar [x] N/S
* **core/dataprovider:** [ ] Nova [x] Modificar [ ] N/S — `RulesRepository` recebe métodos de knowledge levels Tech
* **core/database:** [ ] Nova [x] Modificar [ ] N/S — Tabela `knowledge_level_options` com coluna `type = 'tech'` + seed

---

## 2. Definição de Escopo

### 2.1 Inclui

1. `GET /api/rules/knowledge-levels/tech` — lista opções Tech ordenadas por ID
2. `POST /api/rules/knowledge-levels/tech` — adiciona nova opção ao final (ID auto-incrementado por tipo)
3. `PUT /api/rules/knowledge-levels/tech/:id` — edita label de opção existente
4. `DELETE /api/rules/knowledge-levels/tech/:id` — remove opção (mínimo 2 restantes)
5. Validações Zod: label obrigatório, mínimo de 2 opções na deleção
6. Migration: tabela `knowledge_level_options` com `(id, type, label)`
7. Seed Tech padrão: IDs 0–4 com textos definidos no documento de negócio
8. Proteção: `requireAuth + requireProfile('Admin')`
9. Testes unitários e de integração

### 2.2 Não inclui

1. Opções Business — spec 2.3 separada
2. Threshold de cobertura Tech — spec 2.4
3. Resequenciamento de avaliações existentes ao deletar opção — decisão de negócio pendente (registrada em 9.3)

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta                                                                                 |
| ------ | ----------- | ------------------------------------------------------------------------------------ |
| RNF-T1 | Integridade | Mínimo de 2 opções Tech em qualquer momento; DELETE bloqueado se restarem ≤ 2        |
| RNF-T2 | Integridade | IDs sequenciais por tipo: após inserção, novo ID = MAX(id WHERE type='tech') + 1     |
| RNF-T3 | Segurança   | Rota acessível apenas por `profile = Admin`                                          |

---

## 4. Contratos (Interfaces)

```typescript
// src/modules/rules/dto.ts — adições

export interface KnowledgeLevelDTO {
  id:    number;
  type:  'tech' | 'business';
  label: string;
}

export const CreateKnowledgeLevelSchema = z.object({
  label: z.string().min(1),
});

export const UpdateKnowledgeLevelSchema = z.object({
  label: z.string().min(1),
});
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

```prisma
model KnowledgeLevelOption {
  id    Int    @default(autoincrement())
  type  String // 'tech' | 'business'
  label String

  assessments Assessment[]

  @@id([id, type])
  @@map("knowledge_level_options")
}
```

> **Nota:** A PK composta `(id, type)` garante IDs independentes por tipo. Sequence manual: `MAX(id WHERE type=?) + 1` no service ao inserir.

### 5.2 Plano de Rollback

```sql
DROP TABLE IF EXISTS knowledge_level_options;
```

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome                      | Objetivo                              | SQL                                                                          |
| ------------------------- | ------------------------------------- | ---------------------------------------------------------------------------- |
| findAllByType             | Listar opções de um tipo ordenadas    | `SELECT * FROM knowledge_level_options WHERE type = $1 ORDER BY id`          |
| createOption              | Inserir nova opção com próximo ID     | `INSERT INTO knowledge_level_options (id, type, label) VALUES ($1, $2, $3)`  |
| updateOptionLabel         | Atualizar label                       | `UPDATE knowledge_level_options SET label = $1 WHERE id = $2 AND type = $3`  |
| deleteOption              | Remover opção                         | `DELETE FROM knowledge_level_options WHERE id = $1 AND type = $2`            |
| countByType               | Contar opções de um tipo              | `SELECT COUNT(*) FROM knowledge_level_options WHERE type = $1`               |

---

## 7. Exemplos de Entrada / Saída

### 7.1 GET /api/rules/knowledge-levels/tech (HTTP 200)

```json
{
  "data": [
    { "id": 0, "type": "tech", "label": "No knowledge" },
    { "id": 1, "type": "tech", "label": "Know the theory" },
    { "id": 2, "type": "tech", "label": "Limited practice" },
    { "id": 3, "type": "tech", "label": "Extensive practice" },
    { "id": 4, "type": "tech", "label": "Mastered the subject" }
  ]
}
```

### 7.2 POST — adicionar opção (HTTP 201)

**Entrada:** `{ "label": "Expert level" }`
**Saída:** `{ "data": { "id": 5, "type": "tech", "label": "Expert level" } }`

### 7.3 DELETE com mínimo atingido (HTTP 400)

```json
{ "error": { "code": "KNOWLEDGE_LEVEL_MINIMUM_REQUIRED", "message": "At least 2 options must remain." } }
```

---

## 8. Passos de Implementação

1. Criar model `KnowledgeLevelOption` em `prisma/schema.prisma` e executar migration.
2. Criar seed `prisma/seeds/knowledgeLevelOptions.ts` com os 5 registros Tech padrão.
3. Adicionar métodos ao `src/modules/rules/repository.ts`: `findAllByType`, `createOption`, `updateOption`, `deleteOption`, `countByType`.
4. Adicionar métodos ao `src/modules/rules/service.ts`: `getTechLevels()`, `addTechLevel(dto)`, `updateTechLevel(id, dto)`, `deleteTechLevel(id)`.
5. Adicionar endpoints ao `src/modules/rules/controller.ts`.
6. Registrar novas rotas em `src/routes/index.ts`.
7. Adicionar testes de knowledge levels Tech ao `src/modules/rules/rules.test.ts`.

---

## 9. Informações Úteis

### 9.1 Novas Entidades

```typescript
export interface KnowledgeLevelOption { id: number; type: 'tech' | 'business'; label: string; }
```

### 9.2 Constantes Necessárias

```typescript
export const TECH_KNOWLEDGE_DEFAULTS = [
  { id: 0, label: 'No knowledge' },
  { id: 1, label: 'Know the theory' },
  { id: 2, label: 'Limited practice' },
  { id: 3, label: 'Extensive practice' },
  { id: 4, label: 'Mastered the subject' },
];
export const KNOWLEDGE_LEVEL_MIN_OPTIONS = 2;
```

### 9.3 Observações Técnicas

- **Decisão pendente (PO):** se uma opção referenciada em avaliações existentes for deletada, as avaliações devem ser mantidas com o ID inválido (histórico) ou nullificadas? Até decisão, bloquear deleção de opções referenciadas em `assessments`.
- O service deve calcular o próximo ID como `MAX(id) + 1` filtrado por `type`, nunca confiando em auto-increment global.
- Separação entre listas Tech e Business é garantida pelo campo `type` na PK composta.

### 9.4 Referências de Código

- `documentos/negocio/RULES-CONFIGURATION-configure-tech-knowledge-levels.md`
- [RULES-CONFIGURATION-configure-weight-labels-tech.md](RULES-CONFIGURATION-configure-weight-labels-tech.md) — módulo `rules` base

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Adição de nova opção Tech
  Given a lista Tech tem 5 opções (IDs 0-4)
  When Admin envia POST /api/rules/knowledge-levels/tech com label "Expert level"
  Then a opção é criada com ID 5
   And GET retorna 6 opções

Scenario: Edição de label Tech
  Given opção Tech ID 2 tem label "Limited practice"
  When Admin envia PUT /:id com label "Some practice"
  Then GET retorna opção 2 com "Some practice"

Scenario: Remoção de opção
  Given a lista Tech tem 5 opções
  When Admin deleta a opção ID 4
  Then a lista passa a ter 4 opções

Scenario: Bloqueio de remoção com mínimo atingido
  Given a lista Tech tem exatamente 2 opções
  When Admin tenta deletar uma
  Then retorna HTTP 400 com code KNOWLEDGE_LEVEL_MINIMUM_REQUIRED

Scenario: Isolamento entre Tech e Business
  Given Admin adiciona opção à lista Tech
  When chama GET /api/rules/knowledge-levels/business
  Then a lista Business permanece inalterada
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial    |

---
