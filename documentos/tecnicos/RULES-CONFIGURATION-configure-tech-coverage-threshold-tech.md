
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
* **Use Case:** [ ] Nova [x] Modificar [ ] N/S — Adição de endpoints de threshold ao módulo `rules`
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `GET /api/rules/thresholds/tech` e `PUT /api/rules/thresholds/tech`
* **Step:** [ ] Nova [ ] Modificar [x] N/S
* **core/dataprovider:** [ ] Nova [x] Modificar [ ] N/S — `RulesRepository` recebe métodos de `system_settings`
* **core/database:** [x] Nova [ ] Modificar [ ] N/S — Tabela `system_settings` com chave `tech_coverage_threshold_id`

---

## 2. Definição de Escopo

### 2.1 Inclui

1. `GET /api/rules/thresholds/tech` — retorna o threshold Tech atual (`{ knowledgeLevelId: number }`)
2. `PUT /api/rules/thresholds/tech` — atualiza o threshold Tech
3. Validação Zod: `knowledgeLevelId` deve referenciar ID existente em `knowledge_level_options WHERE type='tech'`
4. Migration: tabela `system_settings` com `(key VARCHAR PK, value TEXT)`
5. Seed: `tech_coverage_threshold_id = '2'` (Limited practice, índice padrão razoável)
6. Proteção: `requireAuth + requireProfile('Admin')`
7. Testes unitários e de integração

### 2.2 Não inclui

1. Threshold Business — spec 2.5
2. Lógica de cálculo do dashboard — Phase 6/7

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta                                                                                           |
| ------ | ----------- | ---------------------------------------------------------------------------------------------- |
| RNF-T1 | Integridade | Threshold nunca nulo em produção — seed garante valor inicial                                  |
| RNF-T2 | Consistência| Ao deletar opção de knowledge level Tech referenciada como threshold, threshold deve ser invalidado e exigir nova configuração |
| RNF-T3 | Segurança   | Rota acessível apenas por `profile = Admin`                                                    |

---

## 4. Contratos (Interfaces)

```typescript
// src/modules/rules/dto.ts — adições

export interface ThresholdDTO {
  knowledgeLevelId: number;
  knowledgeLevelLabel?: string; // populado no GET para exibição
}

export const UpdateThresholdSchema = z.object({
  knowledgeLevelId: z.number().int().min(0),
});
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

```prisma
model SystemSetting {
  key   String @id
  value String

  @@map("system_settings")
}
```

```sql
-- seed
INSERT INTO system_settings (key, value) VALUES
('tech_coverage_threshold_id', '2'),
('business_coverage_threshold_id', '2');
```

### 5.2 Plano de Rollback

```sql
DELETE FROM system_settings WHERE key IN ('tech_coverage_threshold_id', 'business_coverage_threshold_id');
DROP TABLE IF EXISTS system_settings;
```

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome                 | Objetivo                          | SQL                                                                            |
| -------------------- | --------------------------------- | ------------------------------------------------------------------------------ |
| getThreshold         | Ler valor atual                   | `SELECT value FROM system_settings WHERE key = 'tech_coverage_threshold_id'`  |
| updateThreshold      | Atualizar valor                   | `UPDATE system_settings SET value = $1 WHERE key = 'tech_coverage_threshold_id'` |

---

## 7. Exemplos de Entrada / Saída

### 7.1 GET /api/rules/thresholds/tech (HTTP 200)

```json
{
  "data": {
    "knowledgeLevelId": 2,
    "knowledgeLevelLabel": "Limited practice"
  }
}
```

### 7.2 PUT /api/rules/thresholds/tech — entrada

```json
{ "knowledgeLevelId": 3 }
```

**Resposta (HTTP 200):**
```json
{ "data": { "knowledgeLevelId": 3, "knowledgeLevelLabel": "Extensive practice" }, "message": "Tech coverage threshold updated." }
```

### 7.3 ID inválido (HTTP 400)

```json
{ "error": { "code": "INVALID_KNOWLEDGE_LEVEL_ID", "message": "Knowledge level ID 9 does not exist for type 'tech'." } }
```

---

## 8. Passos de Implementação

1. Criar model `SystemSetting` em `prisma/schema.prisma` e executar migration.
2. Adicionar seeds de ambos os thresholds (Tech e Business) em `prisma/seeds/systemSettings.ts`.
3. Adicionar `getThreshold(type)` e `updateThreshold(type, id)` ao `RulesRepository`.
4. Adicionar `getTechThreshold()` e `updateTechThreshold(dto)` ao `RulesService` — valida que o ID existe em `knowledge_level_options WHERE type='tech'`.
5. Adicionar endpoints ao `RulesController`.
6. Registrar rotas.
7. Atualizar o hook de deleção de knowledge level (spec 2.2) para invalidar threshold se necessário.
8. Adicionar testes.

---

## 9. Informações Úteis

### 9.1 Novas Entidades

```typescript
export interface SystemSetting { key: string; value: string; }
```

### 9.2 Constantes Necessárias

```typescript
export const SYSTEM_SETTING_KEYS = {
  TECH_COVERAGE_THRESHOLD:     'tech_coverage_threshold_id',
  BUSINESS_COVERAGE_THRESHOLD: 'business_coverage_threshold_id',
} as const;
```

### 9.3 Observações Técnicas

- `system_settings` é uma tabela chave-valor genérica. O valor é armazenado como `TEXT` e convertido para `number` no service.
- O cálculo do dashboard usa: `COUNT(users WHERE knowledge_level_id >= threshold_id) / COUNT(total_users_by_team_type)`.
- Threshold e lista de knowledge levels Tech são validados em conjunto: se a lista muda, verificar se o threshold ainda é válido.

### 9.4 Referências de Código

- [RULES-CONFIGURATION-configure-tech-knowledge-levels-tech.md](RULES-CONFIGURATION-configure-tech-knowledge-levels-tech.md)
- `documentos/negocio/RULES-CONFIGURATION-configure-tech-coverage-threshold.md`

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Configuração do threshold Tech
  Given a lista Tech tem opções 0-4
  When Admin envia PUT /api/rules/thresholds/tech com knowledgeLevelId = 3
  Then GET retorna threshold = 3 com label "Extensive practice"

Scenario: Campo obrigatório
  Given Admin envia PUT sem knowledgeLevelId
  Then retorna HTTP 400 com code VALIDATION_ERROR

Scenario: ID inválido rejeitado
  Given Admin envia PUT com knowledgeLevelId = 99
  Then retorna HTTP 400 com code INVALID_KNOWLEDGE_LEVEL_ID

Scenario: Threshold independente do Business
  Given Admin atualiza threshold Tech para ID 3
  When chama GET /api/rules/thresholds/business
  Then o threshold Business permanece inalterado
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial    |

---
