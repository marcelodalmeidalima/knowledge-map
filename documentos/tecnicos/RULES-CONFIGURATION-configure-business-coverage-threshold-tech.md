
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
* **Use Case:** [ ] Nova [x] Modificar [ ] N/S — Adição de endpoints de threshold Business ao módulo `rules`
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `GET /api/rules/thresholds/business` e `PUT /api/rules/thresholds/business`
* **Step:** [ ] Nova [ ] Modificar [x] N/S
* **core/dataprovider:** [ ] Nova [x] Modificar [ ] N/S — Reutiliza `getThreshold('business')` e `updateThreshold('business', id)`
* **core/database:** [ ] Nova [x] Modificar [ ] N/S — Seed `business_coverage_threshold_id` (criado na spec 2.4)

---

## 2. Definição de Escopo

### 2.1 Inclui

1. `GET /api/rules/thresholds/business` — retorna threshold Business atual
2. `PUT /api/rules/thresholds/business` — atualiza threshold Business
3. Validação: `knowledgeLevelId` deve referenciar ID existente em `knowledge_level_options WHERE type='business'`
4. Proteção: `requireAuth + requireProfile('Admin')`
5. Testes incluindo isolamento entre thresholds Tech e Business

### 2.2 Não inclui

1. Threshold Tech — spec 2.4
2. Tabela `system_settings` — já criada na spec 2.4

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta                                                                               |
| ------ | ----------- | ---------------------------------------------------------------------------------- |
| RNF-T1 | Isolamento  | Alteração do threshold Business não afeta o threshold Tech e vice-versa            |
| RNF-T2 | Integridade | Threshold nunca nulo — seed garante valor inicial                                  |
| RNF-T3 | Segurança   | Rota acessível apenas por `profile = Admin`                                        |

---

## 4. Contratos (Interfaces)

Reutiliza `ThresholdDTO` e `UpdateThresholdSchema` da spec 2.4. Nenhum novo DTO.

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

Nenhuma nova migration — tabela `system_settings` e seed `business_coverage_threshold_id` criados na spec 2.4.

### 5.2 Plano de Rollback

```sql
UPDATE system_settings SET value = '2' WHERE key = 'business_coverage_threshold_id';
```

---

## 6. Consultas SQL Implementadas (se aplicável)

Reutiliza `getThreshold` e `updateThreshold` parametrizados por `key = 'business_coverage_threshold_id'`.

---

## 7. Exemplos de Entrada / Saída

### 7.1 GET /api/rules/thresholds/business (HTTP 200)

```json
{
  "data": {
    "knowledgeLevelId": 2,
    "knowledgeLevelLabel": "Good knowledge"
  }
}
```

### 7.2 PUT — atualizar threshold Business

**Entrada:** `{ "knowledgeLevelId": 3 }`
**Resposta:** `{ "data": { "knowledgeLevelId": 3, "knowledgeLevelLabel": "Able to present/teach" } }`

---

## 8. Passos de Implementação

1. Adicionar `getBusinessThreshold()` e `updateBusinessThreshold(dto)` ao `RulesService` — validando contra `type='business'`.
2. Adicionar endpoints `/thresholds/business` ao `RulesController`.
3. Registrar rotas.
4. Adicionar testes de isolamento Tech/Business.

---

## 9. Informações Úteis

### 9.1 Novas Entidades

Nenhuma nova entidade.

### 9.2 Constantes Necessárias

Reutiliza `SYSTEM_SETTING_KEYS.BUSINESS_COVERAGE_THRESHOLD` da spec 2.4.

### 9.3 Observações Técnicas

- O cálculo Business no dashboard usa: `COUNT(users WHERE business_knowledge_level_id >= threshold_id) / COUNT(total_users_by_team_and_business_type)`.
- Mesma regra de invalidação da spec 2.4: se a opção referenciada for deletada da lista Business, o threshold deve ser invalidado.
- O controller pode ser implementado com rota genérica `/thresholds/:type` com validação `z.enum(['tech', 'business'])`.

### 9.4 Referências de Código

- [RULES-CONFIGURATION-configure-tech-coverage-threshold-tech.md](RULES-CONFIGURATION-configure-tech-coverage-threshold-tech.md)
- `documentos/negocio/RULES-CONFIGURATION-configure-business-coverage-threshold.md`

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Configuração do threshold Business
  Given a lista Business tem opções 0-4
  When Admin envia PUT /api/rules/thresholds/business com knowledgeLevelId = 2
  Then GET retorna threshold = 2 com label "Good knowledge"

Scenario: Isolamento entre thresholds
  Given Admin atualiza threshold Business para ID 3
  When chama GET /api/rules/thresholds/tech
  Then o threshold Tech permanece inalterado

Scenario: Campo obrigatório
  Given Admin envia PUT sem knowledgeLevelId
  Then retorna HTTP 400 com code VALIDATION_ERROR

Scenario: ID de tipo errado rejeitado
  Given Admin envia PUT /thresholds/business com ID válido da lista Tech mas inválido na Business
  Then retorna HTTP 400 com code INVALID_KNOWLEDGE_LEVEL_ID
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial    |

---
