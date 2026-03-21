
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
* **Use Case:** [ ] Nova [x] Modificar [ ] N/S — Adição de endpoints de knowledge levels Business ao módulo `rules`
* **Endpoint:** [x] Nova [ ] Modificar [ ] N/S — `GET /api/rules/knowledge-levels/business`, `POST`, `PUT /:id`, `DELETE /:id`
* **Step:** [ ] Nova [ ] Modificar [x] N/S
* **core/dataprovider:** [ ] Nova [x] Modificar [ ] N/S — Mesmos métodos da spec 2.2 reutilizados com `type = 'business'`
* **core/database:** [ ] Nova [x] Modificar [ ] N/S — Seed Business padrão na tabela `knowledge_level_options`

---

## 2. Definição de Escopo

### 2.1 Inclui

1. `GET /api/rules/knowledge-levels/business` — lista opções Business ordenadas por ID
2. `POST /api/rules/knowledge-levels/business` — adiciona nova opção ao final
3. `PUT /api/rules/knowledge-levels/business/:id` — edita label
4. `DELETE /api/rules/knowledge-levels/business/:id` — remove (mínimo 2 restantes)
5. Seed Business padrão: IDs 0–4 com textos do documento de negócio
6. Proteção: `requireAuth + requireProfile('Admin')`
7. Testes unitários e de integração incluindo isolamento entre listas

### 2.2 Não inclui

1. Lista Tech — spec 2.2
2. Threshold de cobertura Business — spec 2.5

---

## 3. Requisitos Não Funcionais (técnicos)

| ID     | Categoria   | Meta                                                                           |
| ------ | ----------- | ------------------------------------------------------------------------------ |
| RNF-T1 | Integridade | Mínimo de 2 opções Business; IDs independentes da sequência Tech               |
| RNF-T2 | Isolamento  | Alterações na lista Business não afetam a lista Tech e vice-versa              |
| RNF-T3 | Segurança   | Rota acessível apenas por `profile = Admin`                                    |

---

## 4. Contratos (Interfaces)

Reutiliza `KnowledgeLevelDTO`, `CreateKnowledgeLevelSchema` e `UpdateKnowledgeLevelSchema` da spec 2.2. Nenhum novo DTO.

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

Mesma tabela `knowledge_level_options` da spec 2.2. Apenas seed adicional com `type = 'business'`.

```sql
-- seed business
INSERT INTO knowledge_level_options (id, type, label) VALUES
(0, 'business', 'No knowledge'),
(1, 'business', 'Limited knowledge'),
(2, 'business', 'Good knowledge'),
(3, 'business', 'Able to present/teach'),
(4, 'business', 'Have presented/taught');
```

### 5.2 Plano de Rollback

```sql
DELETE FROM knowledge_level_options WHERE type = 'business';
```

---

## 6. Consultas SQL Implementadas (se aplicável)

Reutiliza as mesmas queries da spec 2.2, parametrizadas por `type = 'business'`.

---

## 7. Exemplos de Entrada / Saída

### 7.1 GET /api/rules/knowledge-levels/business (HTTP 200)

```json
{
  "data": [
    { "id": 0, "type": "business", "label": "No knowledge" },
    { "id": 1, "type": "business", "label": "Limited knowledge" },
    { "id": 2, "type": "business", "label": "Good knowledge" },
    { "id": 3, "type": "business", "label": "Able to present/teach" },
    { "id": 4, "type": "business", "label": "Have presented/taught" }
  ]
}
```

### 7.2 POST — adicionar opção Business (HTTP 201)

**Entrada:** `{ "label": "Strategic advisor" }`
**Saída:** `{ "data": { "id": 5, "type": "business", "label": "Strategic advisor" } }`

---

## 8. Passos de Implementação

1. Adicionar seed Business em `prisma/seeds/knowledgeLevelOptions.ts` (já existente da spec 2.2).
2. Adicionar métodos `getBusinessLevels()`, `addBusinessLevel(dto)`, `updateBusinessLevel(id, dto)`, `deleteBusinessLevel(id)` ao `service.ts` — reutilizando os métodos de repository parametrizados por tipo.
3. Adicionar endpoints `/business/*` ao `controller.ts`.
4. Registrar rotas em `src/routes/index.ts`.
5. Adicionar testes de isolamento Business/Tech ao `rules.test.ts`.

---

## 9. Informações Úteis

### 9.1 Novas Entidades

Nenhuma nova entidade — reutiliza `KnowledgeLevelOption` com `type = 'business'`.

### 9.2 Constantes Necessárias

```typescript
export const BUSINESS_KNOWLEDGE_DEFAULTS = [
  { id: 0, label: 'No knowledge' },
  { id: 1, label: 'Limited knowledge' },
  { id: 2, label: 'Good knowledge' },
  { id: 3, label: 'Able to present/teach' },
  { id: 4, label: 'Have presented/taught' },
];
```

### 9.3 Observações Técnicas

- Mesma decisão pendente de PO da spec 2.2 sobre avaliações existentes com IDs removidos aplica-se aqui.
- O controller pode ser implementado como métodos genéricos recebendo `type` como parâmetro de rota: `/knowledge-levels/:type` com validação `z.enum(['tech', 'business'])`.

### 9.4 Referências de Código

- [RULES-CONFIGURATION-configure-tech-knowledge-levels-tech.md](RULES-CONFIGURATION-configure-tech-knowledge-levels-tech.md)
- `documentos/negocio/RULES-CONFIGURATION-configure-business-knowledge-levels.md`

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: Adição de nova opção Business
  Given a lista Business tem 5 opções (IDs 0-4)
  When Admin envia POST /api/rules/knowledge-levels/business com label "Strategic advisor"
  Then a opção é criada com ID 5

Scenario: Isolamento entre listas
  Given Admin adiciona opção à lista Business
  When chama GET /api/rules/knowledge-levels/tech
  Then a lista Tech permanece com o mesmo número de opções

Scenario: Valores padrão Business na inicialização
  Given o seed foi aplicado
  When Admin chama GET /api/rules/knowledge-levels/business
  Then retorna 5 opções com os labels padrão definidos

Scenario: Bloqueio de remoção com mínimo atingido
  Given a lista Business tem exatamente 2 opções
  When Admin tenta deletar uma
  Then retorna HTTP 400 com code KNOWLEDGE_LEVEL_MINIMUM_REQUIRED
```

---

## 11. Changelog

| Versão | Data       | Autor                      | Alteração resumida |
| ------ | ---------- | -------------------------- | ------------------ |
| v1.0   | 2026-03-20 | IA — gerado via Prompt-002 | Criação inicial    |

---
