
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
* **Use Case:** [ ] Nova [x] Modificar [ ] N/S — Adição de endpoints de health ranges ao módulo `rules`
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `GET /api/rules/health-ranges` e `PUT /api/rules/health-ranges`
* **Step:** [ ] Nova [ ] Modificar [x] N/S
* **core/dataprovider:** [ ] Nova [x] Modificar [ ] N/S — `RulesRepository` recebe métodos de `health_ranges`
* **core/database:** [x] Nova [ ] Modificar [ ] N/S — Tabela `health_ranges` + seed padrão

---

## 2. Definição de Escopo

### 2.1 Inclui

1. `GET /api/rules/health-ranges` — retorna todos os ranges por peso (1, 2, 3)
2. `PUT /api/rules/health-ranges` — atualiza todos os ranges em transação única
3. Validações Zod: sem sobreposição entre níveis para o mesmo peso; cobertura completa 0–100% (exceto quando Critical é nulo)
4. Migration: tabela `health_ranges`
5. Seed padrão: ranges para pesos 1, 2 e 3 conforme documento de negócio
6. Proteção: `requireAuth + requireProfile('Admin')`
7. Testes unitários e de integração

### 2.2 Não inclui

1. Peso 0 (Not applicable) — não participa de cálculos de saúde; não tem health range configurável
2. Lógica de coloração das barras no dashboard — Phase 6/7

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta                                                                                              |
| ------ | ----------- | ------------------------------------------------------------------------------------------------- |
| RNF-T1 | Integridade | Ranges de um mesmo peso não se sobrepõem — validado no backend antes de persistir                 |
| RNF-T2 | Integridade | Ranges cobrem 0%–100% sem lacuna para cada peso (exceto Critical nulo)                            |
| RNF-T3 | Segurança   | Rota acessível apenas por `profile = Admin`                                                       |
| RNF-T4 | Qualidade   | Alterações aplicadas imediatamente nos próximos cálculos do dashboard                             |

---

## 4. Contratos (Interfaces)

```typescript
// src/modules/rules/dto.ts — adições

export type HealthLevel = 'on_track' | 'warning' | 'critical';

export interface HealthRangeDTO {
  weightId:   number;       // 1 | 2 | 3
  level:      HealthLevel;
  minPercent: number | null;
  maxPercent: number | null;
}

export interface HealthRangesGroupDTO {
  weightId: number;
  ranges: {
    onTrack:  { min: number; max: number };
    warning:  { min: number; max: number };
    critical: { min: number | null; max: number | null };
  };
}

export const UpdateHealthRangesSchema = z.object({
  weights: z.array(
    z.object({
      weightId: z.number().int().min(1).max(3),
      ranges: z.object({
        onTrack:  z.object({ min: z.number().min(0).max(100), max: z.number().min(0).max(100) }),
        warning:  z.object({ min: z.number().min(0).max(100), max: z.number().min(0).max(100) }),
        critical: z.object({ min: z.number().min(0).max(100).nullable(), max: z.number().min(0).max(100).nullable() }),
      }),
    })
  ).length(3),
});
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

```prisma
model HealthRange {
  weightId   Int     @map("weight_id")
  level      String  // 'on_track' | 'warning' | 'critical'
  minPercent Int?    @map("min_percent")
  maxPercent Int?    @map("max_percent")

  weight WeightOption @relation(fields: [weightId], references: [id])

  @@id([weightId, level])
  @@map("health_ranges")
}
```

```sql
-- seed padrão
INSERT INTO health_ranges (weight_id, level, min_percent, max_percent) VALUES
-- Peso 1
(1, 'on_track', 40,  100),
(1, 'warning',  0,   39),
(1, 'critical', NULL, NULL),
-- Peso 2
(2, 'on_track', 60,  100),
(2, 'warning',  40,  59),
(2, 'critical', 0,   39),
-- Peso 3
(3, 'on_track', 80,  100),
(3, 'warning',  50,  79),
(3, 'critical', 0,   49);
```

### 5.2 Plano de Rollback

```sql
DROP TABLE IF EXISTS health_ranges;
```

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome              | Objetivo                          | SQL                                                              |
| ----------------- | --------------------------------- | ---------------------------------------------------------------- |
| getAllHealthRanges | Listar todos os ranges            | `SELECT * FROM health_ranges ORDER BY weight_id, level`          |
| updateHealthRange | Atualizar range específico        | `UPDATE health_ranges SET min_percent=$1, max_percent=$2 WHERE weight_id=$3 AND level=$4` |

---

## 7. Exemplos de Entrada / Saída

### 7.1 GET /api/rules/health-ranges (HTTP 200)

```json
{
  "data": [
    {
      "weightId": 1,
      "ranges": {
        "onTrack":  { "min": 40, "max": 100 },
        "warning":  { "min": 0,  "max": 39  },
        "critical": { "min": null, "max": null }
      }
    },
    {
      "weightId": 2,
      "ranges": {
        "onTrack":  { "min": 60, "max": 100 },
        "warning":  { "min": 40, "max": 59  },
        "critical": { "min": 0,  "max": 39  }
      }
    },
    {
      "weightId": 3,
      "ranges": {
        "onTrack":  { "min": 80, "max": 100 },
        "warning":  { "min": 50, "max": 79  },
        "critical": { "min": 0,  "max": 49  }
      }
    }
  ]
}
```

### 7.2 PUT — sobreposição de ranges (HTTP 400)

```json
{ "error": { "code": "HEALTH_RANGE_OVERLAP", "message": "Ranges for weight 2 overlap between on_track and warning." } }
```

---

## 8. Passos de Implementação

1. Criar model `HealthRange` em `prisma/schema.prisma` e executar migration.
2. Criar seed `prisma/seeds/healthRanges.ts` com os 9 registros padrão (3 pesos × 3 níveis).
3. Adicionar `getAllHealthRanges()` e `updateHealthRanges(dto)` ao `RulesRepository`.
4. Adicionar `getHealthRanges()` e `updateHealthRanges(dto)` ao `RulesService`:
   - Validar schema Zod
   - Validar ausência de sobreposição por peso (service layer, não Zod)
   - Validar cobertura 0–100% sem lacuna por peso
   - Atualizar em transação
5. Adicionar endpoints ao `RulesController`.
6. Registrar rotas.
7. Adicionar testes.

---

## 9. Informações Úteis

### 9.1 Novas Entidades

```typescript
export interface HealthRange {
  weightId:   number;
  level:      'on_track' | 'warning' | 'critical';
  minPercent: number | null;
  maxPercent: number | null;
}
```

### 9.2 Constantes Necessárias

```typescript
export const HEALTH_LEVELS = ['on_track', 'warning', 'critical'] as const;
export type HealthLevel = (typeof HEALTH_LEVELS)[number];

export const HEALTH_COLORS = {
  on_track: '#34A853',
  warning:  '#FBBC04',
  critical: '#EA4335',
} as const;
```

### 9.3 Observações Técnicas

- **Algoritmo de validação de sobreposição** (por peso): ordenar os ranges por `minPercent` e verificar que `ranges[i].maxPercent + 1 === ranges[i+1].minPercent` (sem gap, sem overlap).
- Peso 0 (Not applicable) é excluído dos cálculos de cor e dos health ranges.
- O dashboard usa este dado para classificar cada barra: `if (coverage >= onTrack.min) → '#34A853'`, etc.
- A transação de update deve garantir atomicidade: ou todos os 9 registros são atualizados ou nenhum.

### 9.4 Referências de Código

- [RULES-CONFIGURATION-configure-weight-labels-tech.md](RULES-CONFIGURATION-configure-weight-labels-tech.md) — FK de `weight_id`
- `documentos/negocio/RULES-CONFIGURATION-configure-health-ranges.md`

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Edição bem-sucedida de health ranges
  Given Admin altera onTrack do peso 2 para min=70, max=100 e warning para min=40, max=69
  When envia PUT /api/rules/health-ranges
  Then o servidor retorna HTTP 200
   And GET retorna os novos ranges para peso 2

Scenario: Validação de sobreposição
  Given Admin configura onTrack: 60-100 e warning: 50-80 para peso 2
  When envia PUT
  Then retorna HTTP 400 com code HEALTH_RANGE_OVERLAP

Scenario: Critical nulo permitido
  Given Admin configura peso 1 sem critical (min=null, max=null)
  When envia PUT
  Then o servidor retorna HTTP 200 e persiste critical como nulo

Scenario: Valores padrão na inicialização
  Given o seed foi aplicado
  When Admin chama GET /api/rules/health-ranges
  Then retorna os ranges padrão para pesos 1, 2 e 3

Scenario: Acesso negado para não-Admin
  Given usuário com profile = "Leadership"
  When tenta PUT /api/rules/health-ranges
  Then retorna HTTP 403
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial    |

---
