# CODING ORDER — Knowledge Map

> **Como usar este documento:**
> Sempre forneça a lista de features e pergunte qual feature deverá ser implementada. Implemente uma fase por vez, na ordem apresentada. Cada fase contém:
> - As user stories de negócio a satisfazer
> - A spec técnica de backend a seguir
> - A spec técnica de frontend a seguir
> - A sequência exata de implementação dentro da fase
> - A Definition of Done que deve ser validada antes de avançar
>
> **Regras de ouro:**
> - Leia a spec técnica completa antes de escrever qualquer linha de código
> - Valide no codebase se esse código já foi implementado. Caso sim, avalie se existe alguma alteração ou evolução a ser implementada
> - Backend e frontend de uma mesma fase podem ser desenvolvidos em paralelo quando o contrato de API já está definido na spec
> - Nunca avance para a próxima fase sem que todos os itens da DoD da fase atual estejam verdes
> - Siga exatamente a arquitetura e convenções de `documentos/definicoes/SYSTEM_RULES.md`
> - Para cada interface visual, siga `documentos/definicoes/DESIGN_SYSTEM.md`
> - Após finalizar a criação do código, garanta atualização do arquivo de memória considerando a fase implementada como concluída

---

## Fase 0 — Bootstrap

**Objetivo:** Criar a infraestrutura base de backend e frontend sem nenhuma feature de negócio.

### Backend
| Spec técnica | Link |
|---|---|
| Setup do projeto | [BOOTSTRAP-tech.md](../tecnicos/backend/BOOTSTRAP-tech.md) |

**O que criar:**
- Estrutura de pastas `src/` (config, modules, shared, routes, database)
- TypeScript strict + ESLint + Prettier + Vitest + Supertest
- Prisma + PostgreSQL — schema base sem modelos de domínio
- Middleware global de erro (`errorHandler.ts`)
- `app.ts` + `GET /health`
- `.env.example` com `DATABASE_URL`, `PORT`, `NODE_ENV`

### Frontend
| Spec técnica | Link |
|---|---|
| Setup do projeto | [BOOTSTRAP-frontend-tech.md](../tecnicos/frontend/BOOTSTRAP-frontend-tech.md) |

**O que criar:**
- Projeto Next.js 15 App Router em `/frontend`
- Tailwind CSS + shadcn/ui + tokens CSS do Design System
- Fonte Inter, variáveis CSS (light/dark), `globals.css`
- `Providers.tsx` (QueryClientProvider + SessionProvider)
- Layout shell: `Topbar` + `Sidebar` (estruturas vazias)
- `.env.local.example`

### Definition of Done — Fase 0
- [ ] `npm run test` no backend passa (healthcheck)
- [ ] `npm run build` no backend sem erros TypeScript
- [ ] `npm run build` no frontend sem erros TypeScript
- [ ] `GET /health` retorna `{ data: { status: "ok" } }`
- [ ] Layout shell renderiza em `npm run dev` no frontend

---

## Fase 1 — Authentication & User Onboarding

**Objetivo:** Usuários podem logar via Google SSO. Todo novo usuário recebe o perfil Frontline automaticamente. Rotas são protegidas por perfil e time via JWT.

### User Stories
| Story | Arquivo de negócio |
|---|---|
| Sign in with Google SSO | [AUTHENTICATION-USER-ONBOARDING-google-sso-signin.md](../negocio/AUTHENTICATION-USER-ONBOARDING-google-sso-signin.md) |
| Auto Frontline Profile | [AUTHENTICATION-USER-ONBOARDING-auto-frontline-profile.md](../negocio/AUTHENTICATION-USER-ONBOARDING-auto-frontline-profile.md) |
| Role-Based Access Control | [AUTHENTICATION-USER-ONBOARDING-role-based-access-control.md](../negocio/AUTHENTICATION-USER-ONBOARDING-role-based-access-control.md) |

### Backend
| Spec técnica | Link |
|---|---|
| Google SSO + JWT + upsert de usuário | [AUTHENTICATION-USER-ONBOARDING-google-sso-signin-tech.md](../tecnicos/backend/AUTHENTICATION-USER-ONBOARDING-google-sso-signin-tech.md) |
| Perfil Frontline padrão na criação | [AUTHENTICATION-USER-ONBOARDING-auto-frontline-profile-tech.md](../tecnicos/backend/AUTHENTICATION-USER-ONBOARDING-auto-frontline-profile-tech.md) |
| Middlewares requireAuth / requireProfile / requireTeam | [AUTHENTICATION-USER-ONBOARDING-role-based-access-control-tech.md](../tecnicos/backend/AUTHENTICATION-USER-ONBOARDING-role-based-access-control-tech.md) |

**Sequência de implementação backend:**
1. Migration: tabela `users` com campos `profile` (default `"Frontline"`), `team[]`, `type[]`, `deleted_at`
2. Módulo `src/modules/auth/`: dto → repository (`upsertUser`) → service (`getGoogleAuthUrl`, `handleGoogleCallback`) → controller (`GET /auth/google`, `GET /auth/google/callback`)
3. `src/shared/utils/jwt.ts`: `signToken`, `signRefreshToken`, `verifyToken`, `verifyRefreshToken`
4. Middlewares: `requireAuth.ts`, `requireProfile.ts`, `requireTeam.ts`, `redirectIfAuthenticated.ts`
5. Endpoint `POST /auth/refresh`
6. Registrar rotas em `src/routes/index.ts`
7. Testes: `auth.test.ts` + `rbac.test.ts`

### Frontend
| Spec técnica | Link |
|---|---|
| Login page + NextAuth + Sidebar por perfil | [AUTHENTICATION-frontend-tech.md](../tecnicos/frontend/AUTHENTICATION-frontend-tech.md) |

**Sequência de implementação frontend:**
1. `lib/auth.ts` — NextAuth com Google Provider + callback que troca id_token pelo JWT do backend
2. `app/api/auth/[...nextauth]/route.ts`
3. `types/next-auth.d.ts` — extend Session com `profile`, `team`, `type`, `accessToken`
4. `middleware.ts` — protege todas as rotas `/(app)/*`
5. `hooks/useCurrentUser.ts`
6. `components/auth/AuthGuard.tsx`
7. `app/(auth)/login/page.tsx` — botão "Sign in with Google"
8. `lib/nav-items.ts` + `components/layout/Sidebar.tsx` com filtragem por perfil
9. Botão de logout na Sidebar

### Definition of Done — Fase 1
- [ ] Login via Google redireciona para o app após autenticação
- [ ] Novo usuário tem `profile = "Frontline"` no banco
- [ ] Login subsequente preserva o perfil já atribuído
- [ ] Rota protegida sem token retorna HTTP 401
- [ ] Rota com perfil insuficiente retorna HTTP 403
- [ ] Usuário sem time tentando acessar self-assessment retorna HTTP 403 (`TEAM_NOT_ASSIGNED`)
- [ ] Sidebar exibe apenas itens permitidos para o perfil do usuário logado
- [ ] Logout encerra a sessão e redireciona para `/login`
- [ ] Todos os testes de backend passam

---

## Fase 2 — Rules Configuration

**Objetivo:** Admin pode configurar os lookup tables que alimentam todo o sistema: labels de peso, níveis de conhecimento, thresholds de cobertura e ranges de saúde.

### User Stories
| Story | Arquivo de negócio |
|---|---|
| Configure Weight Labels | [RULES-CONFIGURATION-configure-weight-labels.md](../negocio/RULES-CONFIGURATION-configure-weight-labels.md) |
| Configure Tech Knowledge Levels | [RULES-CONFIGURATION-configure-tech-knowledge-levels.md](../negocio/RULES-CONFIGURATION-configure-tech-knowledge-levels.md) |
| Configure Business Knowledge Levels | [RULES-CONFIGURATION-configure-business-knowledge-levels.md](../negocio/RULES-CONFIGURATION-configure-business-knowledge-levels.md) |
| Configure Tech Coverage Threshold | [RULES-CONFIGURATION-configure-tech-coverage-threshold.md](../negocio/RULES-CONFIGURATION-configure-tech-coverage-threshold.md) |
| Configure Business Coverage Threshold | [RULES-CONFIGURATION-configure-business-coverage-threshold.md](../negocio/RULES-CONFIGURATION-configure-business-coverage-threshold.md) |
| Configure Health Ranges | [RULES-CONFIGURATION-configure-health-ranges.md](../negocio/RULES-CONFIGURATION-configure-health-ranges.md) |

### Backend
| Spec técnica | Link |
|---|---|
| Weight Labels | [RULES-CONFIGURATION-configure-weight-labels-tech.md](../tecnicos/backend/RULES-CONFIGURATION-configure-weight-labels-tech.md) |
| Tech Knowledge Levels | [RULES-CONFIGURATION-configure-tech-knowledge-levels-tech.md](../tecnicos/backend/RULES-CONFIGURATION-configure-tech-knowledge-levels-tech.md) |
| Business Knowledge Levels | [RULES-CONFIGURATION-configure-business-knowledge-levels-tech.md](../tecnicos/backend/RULES-CONFIGURATION-configure-business-knowledge-levels-tech.md) |
| Tech Coverage Threshold | [RULES-CONFIGURATION-configure-tech-coverage-threshold-tech.md](../tecnicos/backend/RULES-CONFIGURATION-configure-tech-coverage-threshold-tech.md) |
| Business Coverage Threshold | [RULES-CONFIGURATION-configure-business-coverage-threshold-tech.md](../tecnicos/backend/RULES-CONFIGURATION-configure-business-coverage-threshold-tech.md) |
| Health Ranges | [RULES-CONFIGURATION-configure-health-ranges-tech.md](../tecnicos/backend/RULES-CONFIGURATION-configure-health-ranges-tech.md) |

**Sequência de implementação backend:**
1. Migrations: `weight_options`, `knowledge_level_options`, `system_settings`, `health_ranges`
2. **Seeds obrigatórios** (dados iniciais — não são schema):
   - `weight_options`: 0=Not applicable, 1=Good to have, 2=Important, 3=Mandatory
   - `knowledge_level_options` tech: No knowledge → Mastered the subject (IDs 0–4)
   - `knowledge_level_options` business: No knowledge → Have presented/taught (IDs 0–4)
   - `system_settings`: `tech_coverage_threshold_id=3`, `business_coverage_threshold_id=3`
   - `health_ranges`: valores padrão por peso (1, 2, 3) conforme SYSTEM_BLUEPRINT
3. Módulo `src/modules/rules/`: endpoints GET/PUT para cada recurso
4. Proteção: `requireAuth + requireProfile('Admin')` em todas as rotas
5. Testes: `rules.test.ts`

### Frontend
| Spec técnica | Link |
|---|---|
| Tela /rules com todas as seções | [RULES-CONFIGURATION-frontend-tech.md](../tecnicos/frontend/RULES-CONFIGURATION-frontend-tech.md) |

**Sequência de implementação frontend:**
1. `lib/api/rules.ts` — funções de fetch para cada endpoint
2. `hooks/useRules.ts` — hooks TanStack Query (useQuery + useMutation por seção)
3. `components/rules/WeightLabelsForm.tsx`
4. `components/rules/KnowledgeLevelsForm.tsx` (recebe `type: 'tech' | 'business'`)
5. `components/rules/CoverageThresholdForm.tsx`
6. `components/rules/HealthRangesForm.tsx`
7. `app/(app)/rules/page.tsx` — compõe todas as seções, `<AuthGuard allowedProfiles={['Admin']}>`

### Definition of Done — Fase 2
- [ ] Seeds aplicados: banco tem os valores padrão em todas as tabelas de lookup
- [ ] `GET /api/rules/weights` retorna os 4 pesos com labels
- [ ] `PUT /api/rules/weights` atualiza labels; label vazio retorna HTTP 400
- [ ] `GET/PUT /api/rules/knowledge-levels?type=tech` funcional
- [ ] `GET/PUT /api/rules/knowledge-levels?type=business` funcional
- [ ] `GET/PUT /api/rules/coverage-threshold?type=tech` funcional
- [ ] `GET/PUT /api/rules/coverage-threshold?type=business` funcional
- [ ] `GET/PUT /api/rules/health-ranges` funcional
- [ ] Acesso negado para não-Admin (HTTP 403)
- [ ] Tela `/rules` carrega os valores atuais em cada seção
- [ ] Cada seção salva independentemente com feedback de sucesso/erro
- [ ] Todos os testes de backend passam

---

## Fase 3 — User Configuration

**Objetivo:** Admin pode visualizar todos os usuários e atribuir perfil, time e tipo a cada um.

### User Stories
| Story | Arquivo de negócio |
|---|---|
| View User List | [USER-CONFIGURATION-view-user-list.md](../negocio/USER-CONFIGURATION-view-user-list.md) |
| Assign Profile | [USER-CONFIGURATION-assign-profile.md](../negocio/USER-CONFIGURATION-assign-profile.md) |
| Assign Team | [USER-CONFIGURATION-assign-team.md](../negocio/USER-CONFIGURATION-assign-team.md) |
| Assign Type | [USER-CONFIGURATION-assign-type.md](../negocio/USER-CONFIGURATION-assign-type.md) |

> **Nota:** Assign Profile, Assign Team e Assign Type são atributos do mesmo endpoint `PATCH /api/users/:id` — implementar em um único módulo, não em três módulos separados.

### Backend
| Spec técnica | Link |
|---|---|
| GET /api/users — listar usuários | [USER-CONFIGURATION-view-user-list-tech.md](../tecnicos/backend/USER-CONFIGURATION-view-user-list-tech.md) |
| PATCH /api/users/:id — atribuir profile, team, type | [USER-CONFIGURATION-assign-user-attributes-tech.md](../tecnicos/backend/USER-CONFIGURATION-assign-user-attributes-tech.md) |

**Sequência de implementação backend:**
1. Módulo `src/modules/users/`: dto → repository (`findAll`, `updateUserAttributes`, `countAdmins`) → service → controller
2. `GET /api/users` — lista usuários ativos (`deleted_at IS NULL`)
3. `PATCH /api/users/:id` — atualiza `profile`, `team` e/ou `type` (body parcial)
4. Regra de negócio: bloquear rebaixamento do último Admin (`LAST_ADMIN_PROTECTION`)
5. Proteção: `requireAuth + requireProfile('Admin')`
6. Testes: `users.test.ts`

### Frontend
| Spec técnica | Link |
|---|---|
| Tela /users com tabela e edição inline | [USER-CONFIGURATION-frontend-tech.md](../tecnicos/frontend/USER-CONFIGURATION-frontend-tech.md) |

**Sequência de implementação frontend:**
1. `lib/api/users.ts`
2. `hooks/useUsers.ts`
3. `components/ui/multi-select.tsx` — componente reutilizável (Popover + Command do shadcn)
4. `components/users/UserRow.tsx` — linha com selects inline (Profile: Select; Team e Type: MultiSelect)
5. `components/users/UserTable.tsx`
6. `app/(app)/users/page.tsx` — `<AuthGuard allowedProfiles={['Admin']}>`

### Definition of Done — Fase 3
- [ ] `GET /api/users` retorna lista de usuários com `profile`, `team`, `type`
- [ ] `PATCH /api/users/:id` atualiza campos corretamente
- [ ] Tentativa de rebaixar o último Admin retorna HTTP 400 (`LAST_ADMIN_PROTECTION`)
- [ ] Body vazio retorna HTTP 400
- [ ] Acesso negado para não-Admin (HTTP 403)
- [ ] Tela `/users` exibe a lista completa
- [ ] Alterar qualquer campo no select dispara o PATCH e atualiza a célula
- [ ] Erro do backend reverte o select e exibe toast de erro
- [ ] Todos os testes de backend passam

---

## Fase 4 — Mapping Configuration

**Objetivo:** Leadership e Admin podem criar categorias (com tipo e time), criar itens e associar itens a categorias com pesos diferenciados para Pre-Sales e Post-Sales.

### User Stories
| Story | Arquivo de negócio |
|---|---|
| Manage Categories | [MAPPING-CONFIGURATION-manage-categories.md](../negocio/MAPPING-CONFIGURATION-manage-categories.md) |
| Define Category Type | [MAPPING-CONFIGURATION-define-category-type.md](../negocio/MAPPING-CONFIGURATION-define-category-type.md) |
| Define Category Team Scope | [MAPPING-CONFIGURATION-define-category-team-scope.md](../negocio/MAPPING-CONFIGURATION-define-category-team-scope.md) |
| Manage Items | [MAPPING-CONFIGURATION-manage-items.md](../negocio/MAPPING-CONFIGURATION-manage-items.md) |
| Associate Items ↔ Categories + Weights | [MAPPING-CONFIGURATION-associate-items-categories-weights.md](../negocio/MAPPING-CONFIGURATION-associate-items-categories-weights.md) |

> **Nota:** As stories de Define Category Type e Define Category Team Scope são **atributos da categoria**, não módulos separados. Implemente dentro do mesmo módulo `categories`.

### Backend
| Spec técnica | Link |
|---|---|
| CRUD de categorias (+ type e team) | [MAPPING-CONFIGURATION-categories-tech.md](../tecnicos/backend/MAPPING-CONFIGURATION-categories-tech.md) |
| CRUD de itens | [MAPPING-CONFIGURATION-manage-items-tech.md](../tecnicos/backend/MAPPING-CONFIGURATION-manage-items-tech.md) |
| Associação categoria ↔ item + pesos | [MAPPING-CONFIGURATION-associate-items-categories-weights-tech.md](../tecnicos/backend/MAPPING-CONFIGURATION-associate-items-categories-weights-tech.md) |

**Sequência de implementação backend:**
1. Migrations: `categories`, `items`, `category_items` (FK para `weight_options`)
2. Módulo `src/modules/categories/`: CRUD com `name`, `type`, `team[]`, soft delete
3. Módulo `src/modules/items/`: CRUD com `name`, soft delete
4. Endpoints de associação: `GET /api/categories/:id/items`, `PUT /api/categories/:id/items`, `DELETE /api/categories/:id/items/:itemId`
5. Proteção: `requireAuth + requireProfile('Leadership', 'Admin')`
6. Regras: delete de categoria com itens → HTTP 409; delete de item com associações → HTTP 409; name único
7. Testes: `categories.test.ts` + `items.test.ts`

### Frontend
| Spec técnica | Link |
|---|---|
| Tela /mapping com Tabs e modais | [MAPPING-CONFIGURATION-frontend-tech.md](../tecnicos/frontend/MAPPING-CONFIGURATION-frontend-tech.md) |

**Sequência de implementação frontend:**
1. `lib/api/mapping.ts`
2. `hooks/useMapping.ts`
3. `components/mapping/CategoryFormModal.tsx` — criar/editar categoria (name, type RadioGroup, team Checkboxes)
4. `components/mapping/AssociateItemsModal.tsx` — selecionar itens + pesos Pre/Post-Sales
5. `components/mapping/CategoryRow.tsx` — linha expansível com itens associados
6. `components/mapping/CategoriesPanel.tsx`
7. `components/mapping/ItemsPanel.tsx`
8. `app/(app)/mapping/page.tsx` — Tabs + `<AuthGuard allowedProfiles={['Leadership','Admin']}>`

### Definition of Done — Fase 4
- [ ] CRUD de categorias funcional com `name`, `type` e `team[]`
- [ ] CRUD de itens funcional
- [ ] Associação categoria ↔ item com `weight_presales_id` e `weight_postsales_id` funcional
- [ ] Delete bloqueado com itens vinculados (HTTP 409)
- [ ] Name único validado (HTTP 409)
- [ ] Acesso negado para Frontline (HTTP 403)
- [ ] Tela `/mapping` — criar, editar e excluir categorias e itens via modais
- [ ] Modal de associação exibe itens do catálogo com selects de peso; salva corretamente
- [ ] Todos os testes de backend passam

---

## Fase 5 — Knowledge Self-Assessment

**Objetivo:** Usuários podem visualizar os itens do seu time e auto-avaliar seu nível de conhecimento em cada um. Cada seleção é salva automaticamente. Cada usuário vê apenas a própria avaliação.

### User Stories
| Story | Arquivo de negócio |
|---|---|
| View Tech Items | [KNOWLEDGE-SELF-ASSESSMENT-view-tech-items.md](../negocio/KNOWLEDGE-SELF-ASSESSMENT-view-tech-items.md) |
| Select Tech Level | [KNOWLEDGE-SELF-ASSESSMENT-select-tech-level.md](../negocio/KNOWLEDGE-SELF-ASSESSMENT-select-tech-level.md) |
| View Business Items | [KNOWLEDGE-SELF-ASSESSMENT-view-business-items.md](../negocio/KNOWLEDGE-SELF-ASSESSMENT-view-business-items.md) |
| Select Business Level | [KNOWLEDGE-SELF-ASSESSMENT-select-business-level.md](../negocio/KNOWLEDGE-SELF-ASSESSMENT-select-business-level.md) |
| Auto-save Selection | [KNOWLEDGE-SELF-ASSESSMENT-auto-save-selection.md](../negocio/KNOWLEDGE-SELF-ASSESSMENT-auto-save-selection.md) |
| View Own Assessment Only | [KNOWLEDGE-SELF-ASSESSMENT-view-own-assessment-only.md](../negocio/KNOWLEDGE-SELF-ASSESSMENT-view-own-assessment-only.md) |

> **Nota:** Auto-save e View Own Only são **comportamentos do endpoint** — não módulos separados. Implementar dentro do módulo `assessments`.

### Backend
| Spec técnica | Link |
|---|---|
| GET + PATCH /api/assessments | [KNOWLEDGE-SELF-ASSESSMENT-tech.md](../tecnicos/backend/KNOWLEDGE-SELF-ASSESSMENT-tech.md) |

**Sequência de implementação backend:**
1. Migration: tabela `assessments` com PK composta `(user_id, item_id, assessment_type)`
2. Módulo `src/modules/assessments/`: dto → repository (`findItemsWithAssessment`, `upsertAssessment`) → service → controller
3. `GET /api/assessments?type=tech|business` — itens do time do usuário (do JWT) com avaliação existente
4. `PATCH /api/assessments` — upsert; `user_id` extraído do JWT, nunca do body
5. Proteção: `requireAuth + requireProfile('Frontline','Leadership','Admin') + requireTeam`
6. Isolamento: todas as queries filtradas por `user_id = req.user.sub`
7. Testes incluindo testes de segurança (tentativa de fraude com `user_id` no body)

### Frontend
| Spec técnica | Link |
|---|---|
| Tela /assessment com auto-save | [KNOWLEDGE-SELF-ASSESSMENT-frontend-tech.md](../tecnicos/frontend/KNOWLEDGE-SELF-ASSESSMENT-frontend-tech.md) |

**Sequência de implementação frontend:**
1. `lib/api/assessment.ts`
2. `hooks/useAssessment.ts`
3. `components/assessment/KnowledgeLevelSelect.tsx` — select com spinner/check de auto-save
4. `components/assessment/AssessmentList.tsx` — agrupa itens por categoria, renderiza um select por item
5. `app/(app)/assessment/page.tsx` — Tabs Tech/Business; mensagem para usuário sem time

### Definition of Done — Fase 5
- [ ] `GET /api/assessments?type=tech` retorna itens do time do usuário com nível salvo (ou null)
- [ ] `PATCH /api/assessments` salva e faz upsert corretamente
- [ ] `user_id` no body é ignorado — apenas o JWT é usado
- [ ] Usuário sem time recebe HTTP 403 (`TEAM_NOT_ASSIGNED`)
- [ ] Tela `/assessment` exibe itens agrupados por categoria
- [ ] Seleção de nível dispara PATCH imediato com feedback visual (spinner → check)
- [ ] Reload da página exibe os níveis previamente salvos
- [ ] Todos os testes de backend passam (incluindo testes de segurança)

---

## Fase 6 — Pre-Sales Dashboard

**Objetivo:** Usuários com time Pre-Sales podem visualizar dois gráficos de barras (categorias e itens) com cobertura de conhecimento e classificação de saúde por cor, filtráveis por categoria.

### User Stories
| Story | Arquivo de negócio |
|---|---|
| Tech Categories Chart | [PRESALES-DASHBOARD-tech-categories-chart.md](../negocio/PRESALES-DASHBOARD-tech-categories-chart.md) |
| Tech Items Chart | [PRESALES-DASHBOARD-tech-items-chart.md](../negocio/PRESALES-DASHBOARD-tech-items-chart.md) |
| Business Categories Chart | [PRESALES-DASHBOARD-business-categories-chart.md](../negocio/PRESALES-DASHBOARD-business-categories-chart.md) |
| Business Items Chart | [PRESALES-DASHBOARD-business-items-chart.md](../negocio/PRESALES-DASHBOARD-business-items-chart.md) |
| Filter by Category | [PRESALES-DASHBOARD-filter-by-category.md](../negocio/PRESALES-DASHBOARD-filter-by-category.md) |

### Backend
| Spec técnica | Link |
|---|---|
| GET /api/dashboard/presales/categories, /items, /filters | [PRESALES-DASHBOARD-tech.md](../tecnicos/backend/PRESALES-DASHBOARD-tech.md) |

**Sequência de implementação backend:**
1. Módulo `src/modules/dashboard/`: dto → repository → service → controller
2. `GET /api/dashboard/presales/categories?type=tech|business[&categoryId=]`
3. `GET /api/dashboard/presales/items?type=tech|business[&categoryId=]`
4. `GET /api/dashboard/presales/filters?type=tech|business`
5. Helper `classifyHealth(weightId, coveragePercent, healthRanges)` — retorna `{ healthLevel, color }`
6. Algoritmo de cobertura de categoria: média da cobertura dos itens
7. Algoritmo de cor: média dos pesos (ceiling) → consulta health_ranges → classifica
8. Proteção: `requireAuth + requireTeam` + guard que verifica `user.team.includes('Pre-Sales')`
9. Testes unitários de `classifyHealth` + testes de integração

### Frontend
| Spec técnica | Link |
|---|---|
| /dashboard/presales com Recharts | [DASHBOARD-frontend-tech.md](../tecnicos/frontend/DASHBOARD-frontend-tech.md) |

**Sequência de implementação frontend:**
1. `npm install recharts`
2. `lib/api/dashboard.ts`
3. `hooks/useDashboard.ts`
4. `components/dashboard/CoverageBarChart.tsx` — BarChart com Cell por barra (cor vem da API)
5. `components/dashboard/CategoryFilter.tsx` — Select "All" + lista de categorias
6. `components/dashboard/DashboardTabContent.tsx` — filtro + 2 gráficos
7. Atualizar `components/auth/AuthGuard.tsx` com prop `requireTeam`
8. `app/(app)/dashboard/presales/page.tsx`

### Definition of Done — Fase 6
- [ ] Endpoints de Pre-Sales retornam `coveragePercent`, `healthLevel` e `color` corretos
- [ ] Algoritmo de classificação testado com dados conhecidos
- [ ] Usuário sem Pre-Sales no team recebe HTTP 403
- [ ] Tela `/dashboard/presales` exibe gráfico de categorias e gráfico de itens
- [ ] Barras coloridas por health (verde/amarelo/vermelho)
- [ ] Filtro por categoria atualiza ambos os gráficos
- [ ] Todos os testes de backend passam (incluindo unitários de `classifyHealth`)

---

## Fase 7 — Post-Sales Dashboard

**Objetivo:** Usuários com time Post-Sales podem visualizar o dashboard equivalente, usando `weight_postsales_id` e filtrando por `team = Post-Sales`.

### User Stories
| Story | Arquivo de negócio |
|---|---|
| Tech Categories Chart | [POSTSALES-DASHBOARD-tech-categories-chart.md](../negocio/POSTSALES-DASHBOARD-tech-categories-chart.md) |
| Tech Items Chart | [POSTSALES-DASHBOARD-tech-items-chart.md](../negocio/POSTSALES-DASHBOARD-tech-items-chart.md) |
| Business Categories Chart | [POSTSALES-DASHBOARD-business-categories-chart.md](../negocio/POSTSALES-DASHBOARD-business-categories-chart.md) |
| Business Items Chart | [POSTSALES-DASHBOARD-business-items-chart.md](../negocio/POSTSALES-DASHBOARD-business-items-chart.md) |
| Filter by Category | [POSTSALES-DASHBOARD-filter-by-category.md](../negocio/POSTSALES-DASHBOARD-filter-by-category.md) |

### Backend
| Spec técnica | Link |
|---|---|
| Extensão do módulo dashboard para Post-Sales | [POSTSALES-DASHBOARD-tech.md](../tecnicos/backend/POSTSALES-DASHBOARD-tech.md) |

**Sequência de implementação backend:**
1. **Não criar novo módulo** — estender `src/modules/dashboard/` já criado na Fase 6
2. Parametrizar `repository.ts`: `getCoverageByItem(team, type, weightField, categoryId?)` — `weightField` é `'weight_presales_id'` ou `'weight_postsales_id'`
3. Parametrizar `service.ts`: inferir `weightField` com base no `team`
4. Adicionar 3 handlers Post-Sales ao `controller.ts`: `postsalesCategories`, `postsalesItems`, `postsalesFilters`
5. Registrar rotas: `GET /api/dashboard/postsales/categories`, `/items`, `/filters`
6. Testes Post-Sales no mesmo arquivo `dashboard.test.ts`

### Frontend
| Spec técnica | Link |
|---|---|
| /dashboard/postsales (reutiliza componentes da Fase 6) | [DASHBOARD-frontend-tech.md](../tecnicos/frontend/DASHBOARD-frontend-tech.md) |

**Sequência de implementação frontend:**
1. **Não criar novos componentes** — reutilizar `DashboardTabContent` e `CoverageBarChart`
2. `app/(app)/dashboard/postsales/page.tsx` — passa `team="postsales"` para `DashboardTabContent`

### Definition of Done — Fase 7
- [ ] Endpoints Post-Sales calculam cobertura usando `weight_postsales_id`
- [ ] Denominador correto: apenas usuários com `Post-Sales` no team
- [ ] Usuário com apenas Pre-Sales no team não acessa endpoints Post-Sales (HTTP 403)
- [ ] Usuário com ambos os times acessa ambos os dashboards
- [ ] Tela `/dashboard/postsales` funcional sem código duplicado de componentes
- [ ] Todos os testes de backend passam

---

## Dependências Resumidas

```
Fase 0: Bootstrap (backend + frontend — independentes entre si)
    └─► Fase 1: Auth (backend + frontend)
            ├─► Fase 2: Rules Config (backend → frontend)
            │       └─► Fase 3: User Config (backend → frontend)
            │               └─► Fase 4: Mapping Config (backend → frontend)
            │                       └─► Fase 5: Self-Assessment (backend → frontend)
            │                               ├─► Fase 6: Pre-Sales Dashboard (backend → frontend)
            │                               └─► Fase 7: Post-Sales Dashboard (estende Fase 6)
            └─► (RBAC disponível para todas as fases)
```

---

## Contexto de Arquivos de Referência

| Documento | Uso |
|---|---|
| [SYSTEM_RULES.md](SYSTEM_RULES.md) | Stack, arquitetura, padrões de código, testes, API, banco |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Cores, tipografia, componentes, layout — fonte de verdade visual |
| [SYSTEM_BLUEPRINT.md](SYSTEM_BLUEPRINT.md) | Descrição original da aplicação e regras de negócio |
| [SPECS-ORDER.md](SPECS-ORDER.md) | Análise de dependências e premissas de ordenação das specs |
| [IMPLEMENTATION-ORDER.md](IMPLEMENTATION-ORDER.md) | Índice de todos os arquivos de spec por fase |

---

*Última atualização: 2026-03-20*
