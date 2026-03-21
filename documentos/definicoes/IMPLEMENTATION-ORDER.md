# ORDEM DE IMPLEMENTAÇÃO — Knowledge Map

## Backend

| Fase | Spec  | Arquivo de Spec Técnica                                                                      |
| ---- | ----- | --------------------------------------------------------------------------------------------- |
| 0    | 0.1   | [BOOTSTRAP-tech.md](../tecnicos/backend/BOOTSTRAP-tech.md)                                            |
| 1    | 1.1   | [AUTHENTICATION-USER-ONBOARDING-google-sso-signin-tech.md](../tecnicos/backend/AUTHENTICATION-USER-ONBOARDING-google-sso-signin-tech.md) |
| 1    | 1.2   | [AUTHENTICATION-USER-ONBOARDING-auto-frontline-profile-tech.md](../tecnicos/backend/AUTHENTICATION-USER-ONBOARDING-auto-frontline-profile-tech.md) |
| 1    | 1.3   | [AUTHENTICATION-USER-ONBOARDING-role-based-access-control-tech.md](../tecnicos/backend/AUTHENTICATION-USER-ONBOARDING-role-based-access-control-tech.md) |
| 2    | 2.1   | [RULES-CONFIGURATION-configure-weight-labels-tech.md](../tecnicos/backend/RULES-CONFIGURATION-configure-weight-labels-tech.md) |
| 2    | 2.2   | [RULES-CONFIGURATION-configure-tech-knowledge-levels-tech.md](../tecnicos/backend/RULES-CONFIGURATION-configure-tech-knowledge-levels-tech.md) |
| 2    | 2.3   | [RULES-CONFIGURATION-configure-business-knowledge-levels-tech.md](../tecnicos/backend/RULES-CONFIGURATION-configure-business-knowledge-levels-tech.md) |
| 2    | 2.4   | [RULES-CONFIGURATION-configure-tech-coverage-threshold-tech.md](../tecnicos/backend/RULES-CONFIGURATION-configure-tech-coverage-threshold-tech.md) |
| 2    | 2.5   | [RULES-CONFIGURATION-configure-business-coverage-threshold-tech.md](../tecnicos/backend/RULES-CONFIGURATION-configure-business-coverage-threshold-tech.md) |
| 2    | 2.6   | [RULES-CONFIGURATION-configure-health-ranges-tech.md](../tecnicos/backend/RULES-CONFIGURATION-configure-health-ranges-tech.md) |
| 3    | 3.1   | [USER-CONFIGURATION-view-user-list-tech.md](../tecnicos/backend/USER-CONFIGURATION-view-user-list-tech.md) |
| 3    | 3.2   | [USER-CONFIGURATION-assign-user-attributes-tech.md](../tecnicos/backend/USER-CONFIGURATION-assign-user-attributes-tech.md) |
| 4    | 4.1   | [MAPPING-CONFIGURATION-categories-tech.md](../tecnicos/backend/MAPPING-CONFIGURATION-categories-tech.md) |
| 4    | 4.2   | [MAPPING-CONFIGURATION-manage-items-tech.md](../tecnicos/backend/MAPPING-CONFIGURATION-manage-items-tech.md) |
| 4    | 4.3   | [MAPPING-CONFIGURATION-associate-items-categories-weights-tech.md](../tecnicos/backend/MAPPING-CONFIGURATION-associate-items-categories-weights-tech.md) |
| 5    | 5.1   | [KNOWLEDGE-SELF-ASSESSMENT-tech.md](../tecnicos/backend/KNOWLEDGE-SELF-ASSESSMENT-tech.md)            |
| 6    | 6.1   | [PRESALES-DASHBOARD-tech.md](../tecnicos/backend/PRESALES-DASHBOARD-tech.md)                          |
| 7    | 7.1   | [POSTSALES-DASHBOARD-tech.md](../tecnicos/backend/POSTSALES-DASHBOARD-tech.md)                        |

---

## Frontend

> O frontend pode ser desenvolvido em paralelo ao backend a partir da Fase F0.
> As fases F1+ dependem dos endpoints de backend correspondentes estarem disponíveis.

| Fase | Spec  | Arquivo de Spec Técnica                                                                      |
| ---- | ----- | --------------------------------------------------------------------------------------------- |
| F0   | F0.1  | [BOOTSTRAP-frontend-tech.md](../tecnicos/frontend/BOOTSTRAP-frontend-tech.md)                |
| F1   | F1.1  | [AUTHENTICATION-frontend-tech.md](../tecnicos/frontend/AUTHENTICATION-frontend-tech.md)      |
| F2   | F2.1  | [RULES-CONFIGURATION-frontend-tech.md](../tecnicos/frontend/RULES-CONFIGURATION-frontend-tech.md) |
| F3   | F3.1  | [USER-CONFIGURATION-frontend-tech.md](../tecnicos/frontend/USER-CONFIGURATION-frontend-tech.md) |
| F4   | F4.1  | [MAPPING-CONFIGURATION-frontend-tech.md](../tecnicos/frontend/MAPPING-CONFIGURATION-frontend-tech.md) |
| F5   | F5.1  | [KNOWLEDGE-SELF-ASSESSMENT-frontend-tech.md](../tecnicos/frontend/KNOWLEDGE-SELF-ASSESSMENT-frontend-tech.md) |
| F6   | F6.1  | [DASHBOARD-frontend-tech.md](../tecnicos/frontend/DASHBOARD-frontend-tech.md)                |

---

## Dependências entre Backend e Frontend

| Fase Frontend | Depende do Backend |
|---------------|--------------------|
| F0            | — (independente)   |
| F1            | Fase 0 + 1         |
| F2            | Fase 2             |
| F3            | Fase 3             |
| F4            | Fase 4             |
| F5            | Fase 5             |
| F6            | Fase 6 + 7         |
