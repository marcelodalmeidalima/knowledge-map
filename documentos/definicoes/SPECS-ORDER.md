# Implementation Order — Architectural Analysis

## Ordering Premises

1. **Data dependencies first** — a feature can only be implemented if the entities it consumes already exist in the database
2. **Infrastructure before features** — auth, RBAC, and the base project are prerequisites for everything
3. **Configuration before consumption** — configuration features (Rules, Mapping) precede those that consume them (Self-Assessment, Dashboard)
4. **Module grouping** — the AI must close a complete module (controller + service + repository + dto + tests) before moving on

---

## Phase 0 — Project Bootstrap (pre-implementation)

> Not a user story. This is the setup the AI must complete before any module.

- Project scaffolding (`src/` following the structure in SYSTEM_RULES Section 2)
- Configuration: TypeScript strict, ESLint, Prettier, Vitest, Supertest
- Prisma setup + PostgreSQL connection
- Global error middleware (Section 5 — standard response structure)
- `app.ts` + `src/routes/index.ts`

---

## Phase 1 — Authentication & Access Control

> Everything depends on having an authenticated user with `profile` and `team` in the JWT.

| # | Story | File |
|---|-------|------|
| 1 | Google SSO Sign-in | `AUTHENTICATION-USER-ONBOARDING-google-sso-signin.md` |
| 2 | Auto Frontline Profile | `AUTHENTICATION-USER-ONBOARDING-auto-frontline-profile.md` |
| 3 | RBAC | `AUTHENTICATION-USER-ONBOARDING-role-based-access-control.md` |

**Entities created:** `users`

**Why here:** The `auth` module and RBAC middleware are cross-cutting dependencies. Every subsequent route will require authentication and profile verification.

---

## Phase 2 — Rules Configuration

> Settings that act as lookup tables. Must exist before Mapping and Dashboards consume them.

| # | Story | File |
|---|-------|------|
| 4 | Configure Weight Labels | `RULES-CONFIGURATION-configure-weight-labels.md` |
| 5 | Configure Tech Knowledge Levels | `RULES-CONFIGURATION-configure-tech-knowledge-levels.md` |
| 6 | Configure Business Knowledge Levels | `RULES-CONFIGURATION-configure-business-knowledge-levels.md` |
| 7 | Configure Tech Coverage Threshold | `RULES-CONFIGURATION-configure-tech-coverage-threshold.md` |
| 8 | Configure Business Coverage Threshold | `RULES-CONFIGURATION-configure-business-coverage-threshold.md` |
| 9 | Configure Health Ranges | `RULES-CONFIGURATION-configure-health-ranges.md` |

**Entities created:** `weight_options`, `knowledge_level_options`, `system_settings`, `health_ranges`

**Required seed:** Default values must be created via seed (not migration), as they are data, not schema.

**Why before Mapping:** `associate-items-categories-weights` requires `weight_options` to exist. Dashboards require `health_ranges` and `system_settings`.

---

## Phase 3 — User Configuration

> Depends only on the `users` table (created in Phase 1) and RBAC.

| # | Story | File |
|---|-------|------|
| 10 | View User List | `USER-CONFIGURATION-view-user-list.md` |
| 11 | Assign Profile | `USER-CONFIGURATION-assign-profile.md` |
| 12 | Assign Team | `USER-CONFIGURATION-assign-team.md` |
| 13 | Assign Type | `USER-CONFIGURATION-assign-type.md` |

**Entities modified:** `users` (fields `profile`, `team`, `type`)

**Why here and not later:** Self-Assessment filters by `user.team` and `user.type`. If we implement Self-Assessment first, there is no way to test with configured users.

---

## Phase 4 — Mapping Configuration

> Depends on `weight_options` (Phase 2) and RBAC (Phase 1).

| # | Story | File |
|---|-------|------|
| 14 | Manage Categories | `MAPPING-CONFIGURATION-manage-categories.md` |
| 15 | Define Category Type | `MAPPING-CONFIGURATION-define-category-type.md` |
| 16 | Define Category Team Scope | `MAPPING-CONFIGURATION-define-category-team-scope.md` |
| 17 | Manage Items | `MAPPING-CONFIGURATION-manage-items.md` |
| 18 | Associate Items ↔ Categories + Weights | `MAPPING-CONFIGURATION-associate-items-categories-weights.md` |

**Entities created:** `categories`, `items`, `category_items`

**Note for the AI:** Stories 15 and 16 are **attributes of the category** (not separate modules). They must be implemented within the same module as story 14, not as independent modules. The document `MAPPING-CONFIGURATION-manage-categories.md` already covers `type` and `team` in the form.

---

## Phase 5 — Knowledge Self-Assessment

> Depends on `categories`, `items`, `category_items` (Phase 4), `knowledge_level_options` (Phase 2), and `users.team`/`users.type` (Phase 3).

| # | Story | File |
|---|-------|------|
| 19 | View Tech Items | `KNOWLEDGE-SELF-ASSESSMENT-view-tech-items.md` |
| 20 | Select Tech Level | `KNOWLEDGE-SELF-ASSESSMENT-select-tech-level.md` |
| 21 | View Business Items | `KNOWLEDGE-SELF-ASSESSMENT-view-business-items.md` |
| 22 | Select Business Level | `KNOWLEDGE-SELF-ASSESSMENT-select-business-level.md` |
| 23 | Auto-save Selection | `KNOWLEDGE-SELF-ASSESSMENT-auto-save-selection.md` |
| 24 | View Own Assessment Only | `KNOWLEDGE-SELF-ASSESSMENT-view-own-assessment-only.md` |

**Entities created:** `assessments`

**Note for the AI:** Auto-save (23) and View Own Only (24) are **behaviors of the assessments endpoint**, not separate modules. They must be implemented within the same `assessments` module, not as independent controllers.

---

## Phase 6 — Pre-Sales Dashboard

> Depends on everything that came before. The feature with the highest business logic complexity.

| # | Story | File |
|---|-------|------|
| 25 | Tech Categories Chart | `PRESALES-DASHBOARD-tech-categories-chart.md` |
| 26 | Tech Items Chart | `PRESALES-DASHBOARD-tech-items-chart.md` |
| 27 | Business Categories Chart | `PRESALES-DASHBOARD-business-categories-chart.md` |
| 28 | Business Items Chart | `PRESALES-DASHBOARD-business-items-chart.md` |
| 29 | Filter by Category | `PRESALES-DASHBOARD-filter-by-category.md` |

**No new entities.** All logic is query/aggregation over existing tables.

---

## Phase 7 — Post-Sales Dashboard

> Same logic as Pre-Sales, using `weight_postsales_id` and filter `team = Post-Sales`.

| # | Story | File |
|---|-------|------|
| 30 | Tech Categories Chart | `POSTSALES-DASHBOARD-tech-categories-chart.md` |
| 31 | Tech Items Chart | `POSTSALES-DASHBOARD-tech-items-chart.md` |
| 32 | Business Categories Chart | `POSTSALES-DASHBOARD-business-categories-chart.md` |
| 33 | Business Items Chart | `POSTSALES-DASHBOARD-business-items-chart.md` |
| 34 | Filter by Category | `POSTSALES-DASHBOARD-filter-by-category.md` |

**Recommendation:** The dashboard service can be a single `dashboard` module with a `team` parameter (presales/postsales), avoiding logic duplication.

---

## Dependency Graph Summary

```
Phase 0: Bootstrap
    └─► Phase 1: Auth (users)
            ├─► Phase 2: Rules Config (lookup tables)
            │       └─► Phase 3: User Config (users.team, users.type)
            │               └─► Phase 4: Mapping Config (categories, items, category_items)
            │                       └─► Phase 5: Self-Assessment (assessments)
            │                               └─► Phase 6: Pre-Sales Dashboard
            │                               └─► Phase 7: Post-Sales Dashboard
            └─► (RBAC available to all phases)
```

---

## Additional Recommendations for the Implementing AI

| Recommendation | Reason |
|---|---|
| Create seed for `weight_options`, `knowledge_level_options`, `health_ranges`, and `system_settings` in Phase 2 | These are fixed initial data, not schema |
| Stories 15 and 16 are attributes of story 14 | Implement within the same `categories` module |
| Stories 23 and 24 are behaviors of stories 19/20 | Implement within the same `assessments` module |
| Pre-Sales and Post-Sales Dashboards can share a `DashboardService` | Differentiation via parameter, not duplicated modules |
| Separate migrations per phase | Facilitates rollback and review |
| Follow the commit pattern from Section 3 when closing each phase | `feat: #<ID> first commit by flow` |

---

*Last updated: 2026-03-20*
