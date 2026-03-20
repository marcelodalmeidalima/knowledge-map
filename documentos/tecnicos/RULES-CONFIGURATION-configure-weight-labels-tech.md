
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
* **Use Case:** [x] Nova [ ] Modificar [ ] N/S — Módulo `rules` com endpoint de leitura e atualização de pesos
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `GET /api/rules/weights` e `PUT /api/rules/weights`
* **Step:** [ ] Nova [ ] Modificar [x] N/S
* **core/dataprovider:** [x] Nova [ ] Modificar [ ] N/S — `src/modules/rules/repository.ts` — CRUD weight_options
* **core/database:** [x] Nova [ ] Modificar [ ] N/S — Tabela `weight_options` + seed padrão

---

## 2. Definição de Escopo

### 2.1 Inclui

1. Módulo `src/modules/rules/` com arquivos: `controller.ts`, `service.ts`, `repository.ts`, `dto.ts`, `rules.test.ts`
2. `GET /api/rules/weights` — retorna os 4 pesos com ID e label atual
3. `PUT /api/rules/weights` — atualiza os labels dos 4 pesos (IDs imutáveis)
4. Validação Zod: nenhum label pode ser vazio
5. Migration Prisma: tabela `weight_options`
6. Seed: 4 registros padrão (0–Not applicable, 1–Good to have, 2–Important, 3–Mandatory)
7. Proteção da rota: `requireAuth` + `requireProfile('Admin')`
8. Testes unitários e de integração

### 2.2 Não inclui

1. Criação ou remoção de pesos — IDs são fixos (0–3), só labels editáveis
2. Endpoints de knowledge levels, thresholds ou health ranges — specs separadas (2.2–2.6)

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta                                                                            |
| ------ | ----------- | ------------------------------------------------------------------------------- |
| RNF-T1 | Integridade | Exatamente 4 registros em `weight_options` em todo momento; deleção bloqueada   |
| RNF-T2 | Segurança   | Rota acessível apenas por `profile = Admin`                                     |
| RNF-T3 | Qualidade   | Labels atualizados imediatamente — sem cache que adie a propagação               |

---

## 4. Contratos (Interfaces)

```typescript
// src/modules/rules/dto.ts

export interface WeightOptionDTO {
  id:    number; // 0 | 1 | 2 | 3 — imutável
  label: string;
}

export const UpdateWeightsSchema = z.object({
  weights: z.array(
    z.object({
      id:    z.number().int().min(0).max(3),
      label: z.string().min(1),
    })
  ).length(4),
});
export type UpdateWeightsDTO = z.infer<typeof UpdateWeightsSchema>;
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

```prisma
model WeightOption {
  id    Int    @id  // 0, 1, 2, 3 — fixos
  label String

  categoryItems CategoryItem[]

  @@map("weight_options")
}
```

### 5.2 Plano de Rollback

```sql
DROP TABLE IF EXISTS weight_options;
```

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome            | Objetivo                      | SQL                                                    |
| --------------- | ----------------------------- | ------------------------------------------------------ |
| getAllWeights    | Listar os 4 pesos             | `SELECT * FROM weight_options ORDER BY id`             |
| updateWeightById| Atualizar label de um peso    | `UPDATE weight_options SET label = $1 WHERE id = $2`   |

---

## 7. Exemplos de Entrada / Saída

### 7.1 GET /api/rules/weights (HTTP 200)

```json
{
  "data": [
    { "id": 0, "label": "Not applicable" },
    { "id": 1, "label": "Good to have" },
    { "id": 2, "label": "Important" },
    { "id": 3, "label": "Mandatory" }
  ]
}
```

### 7.2 PUT /api/rules/weights — entrada

```json
{
  "weights": [
    { "id": 0, "label": "Not applicable" },
    { "id": 1, "label": "Nice to have" },
    { "id": 2, "label": "Important" },
    { "id": 3, "label": "Mandatory" }
  ]
}
```

**Resposta (HTTP 200):**
```json
{ "data": [{ "id": 0, "label": "Not applicable" }, ...], "message": "Weight labels updated." }
```

### 7.3 Label vazio (HTTP 400)

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Weight labels cannot be empty." } }
```

---

## 8. Passos de Implementação

1. Criar model `WeightOption` em `prisma/schema.prisma` e executar migration.
2. Criar seed `prisma/seeds/weightOptions.ts` com os 4 registros padrão.
3. Criar `src/modules/rules/dto.ts` com `WeightOptionDTO` e `UpdateWeightsSchema`.
4. Criar `src/modules/rules/repository.ts`: `findAll()` e `updateLabel(id, label)`.
5. Criar `src/modules/rules/service.ts`: `getWeights()` e `updateWeights(dto)` — valida schema, chama repository em transação.
6. Criar `src/modules/rules/controller.ts`: `GET /weights` e `PUT /weights`.
7. Registrar rotas em `src/routes/index.ts` com `requireAuth + requireProfile('Admin')`.
8. Criar testes em `src/modules/rules/rules.test.ts`.

---

## 9. Informações Úteis

### 9.1 Novas Entidades

```typescript
export interface WeightOption { id: number; label: string; }
```

### 9.2 Constantes Necessárias

```typescript
export const WEIGHT_DEFAULTS = [
  { id: 0, label: 'Not applicable' },
  { id: 1, label: 'Good to have' },
  { id: 2, label: 'Important' },
  { id: 3, label: 'Mandatory' },
] as const;
```

### 9.3 Observações Técnicas

- O seed deve ser executado via script separado (`prisma/seeds/index.ts`) chamado após cada migration de dev.
- O `PUT` atualiza todos os 4 pesos em uma única transação — ou todos salvam ou nenhum.
- Deleção de `weight_options` deve ser bloqueada por FK em `category_items` (criada na Phase 4).

### 9.4 Referências de Código

- `documentos/negocio/RULES-CONFIGURATION-configure-weight-labels.md`
- [AUTHENTICATION-USER-ONBOARDING-role-based-access-control-tech.md](AUTHENTICATION-USER-ONBOARDING-role-based-access-control-tech.md) — middlewares de proteção

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Edição bem-sucedida de weight label
  Given o Admin está autenticado
  When envia PUT /api/rules/weights com label do peso 1 = "Nice to have"
  Then o servidor retorna HTTP 200
   And GET /api/rules/weights retorna peso 1 com label "Nice to have"

Scenario: Tentativa de salvar label vazio
  Given o Admin envia PUT com label do peso 2 vazio
  Then o servidor retorna HTTP 400 com code VALIDATION_ERROR

Scenario: Valores padrão na inicialização
  Given o seed foi aplicado e nenhuma edição foi feita
  When Admin chama GET /api/rules/weights
  Then retorna os 4 pesos com labels padrão

Scenario: Acesso negado para não-Admin
  Given usuário com profile = "Leadership" tenta PUT /api/rules/weights
  Then o servidor retorna HTTP 403
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial    |

---
