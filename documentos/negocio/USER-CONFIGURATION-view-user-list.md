# Feature Title

User Configuration

---

# Story Title

View the list of all users who have logged into the system

---

## Visão do Usuário

---
- **COMO** Admin
- **DESEJO** visualizar a lista de todos os usuários que já fizeram login no sistema
- **PARA QUE** eu possa ter uma visão centralizada de todos os acessos e gerenciar as configurações de cada usuário

## Objetivo da História

---
Fornecer ao Admin uma interface centralizada com todos os registros de usuário criados automaticamente no primeiro login, exibindo o status atual de configuração (perfil, time e tipo) de cada um.

## Contexto

---
O sistema cria automaticamente um registro de usuário a cada primeiro login via Google SSO, com perfil Frontline e sem time ou tipo atribuídos. O Admin precisa de uma tela centralizada para identificar usuários sem configuração completa e gerenciar seus acessos.

## Visão de Negócio

---
Uma lista centralizada de usuários garante governança e rastreabilidade dos acessos, permite identificar rapidamente quem ainda não tem time ou tipo configurado — o que impediria o uso das funcionalidades principais do sistema — e torna o processo de gerenciamento eficiente.

## Métricas de Sucesso

---
- 100% dos usuários que realizaram ao menos um login exibidos na lista
- Tempo de carregamento da tela < 2 segundos

## Dependências

---
- US-01 e US-02 (Feature: Authentication & User Onboarding) — os registros de usuário são criados no primeiro login
- US-03 (Feature: Authentication & User Onboarding) — acesso restrito ao perfil Admin

## Design

---
- Tela acessível apenas com `profile = Admin`, seguindo controle de acesso da Feature 1
- Tabela listando todos os usuários com colunas: Nome, E-mail, Perfil, Time(s), Tipo(s)
- Campos não configurados exibidos com indicação visual distinta (ex.: badge "Not assigned" em `--color-text-secondary`)
- Componentes seguindo Design System: fundo `--color-bg-page`, tabela/cards com `--color-bg-card`, `shadow-sm`, `radius-md`, tipografia `text-base`
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. A lista deve exibir todos os usuários que realizaram ao menos um login no sistema.
2. Para cada usuário devem ser exibidos: Nome, E-mail, Perfil atual, Time(s) e Tipo(s).
3. Campos `team` e `type` com valor nulo devem ser exibidos como "Not assigned".
4. Somente usuários com `profile = Admin` podem acessar esta tela.
5. A lista deve suportar paginação ou scroll para garantir usabilidade em grandes volumes.

## Critérios de Aceite

---
- [ ] A tela exibe todos os usuários que já fizeram login no sistema.
- [ ] Para cada usuário são exibidos: Nome, E-mail, Perfil, Time(s) e Tipo(s).
- [ ] Campos `team` e `type` com valor nulo exibem a indicação "Not assigned".
- [ ] A tela é acessível somente por usuários com `profile = Admin`; outros perfis são redirecionados para "Access Denied".
- [ ] A lista suporta paginação ou scroll para grandes volumes de usuários.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Feature 1 (Authentication) implementada e funcional.
- [ ] Estrutura da tabela de usuários no banco definida com os campos: `id`, `email`, `name`, `picture`, `profile`, `team`, `type`, `created_at`.
- [ ] Layout da tela de User Configuration aprovado.

## Definição de Finalizado (DoD)

---
- [ ] Lista de usuários renderizada corretamente com todos os campos exigidos.
- [ ] Indicação visual "Not assigned" para campos nulos implementada.
- [ ] Tela protegida por controle de acesso (somente Admin).
- [ ] Testes unitários e de integração cobrindo: listagem de usuários, exibição de campos nulos e acesso negado para não-Admin.

## Nota Técnica (se aplicável):

---
- Implementar paginação server-side para garantir performance com grandes volumes de usuários.
- Busca por nome ou e-mail pode ser adicionada como refinamento futuro para facilitar a localização de usuários específicos.

## Sugestão de BDD para Testes

---
**Cenário 1 — Admin visualiza a lista:**
- **Dado que** o usuário autenticado tem `profile = Admin`
- **Quando** acessa a tela User Configuration
- **Então** vê a lista de todos os usuários registrados com Nome, E-mail, Perfil, Time(s) e Tipo(s)

**Cenário 2 — Usuário sem time exibido corretamente:**
- **Dado que** um usuário registrado tem `team = null`
- **Quando** o Admin visualiza a lista
- **Então** o campo Time desse usuário exibe "Not assigned"

**Cenário 3 — Acesso negado para não-Admin:**
- **Dado que** o usuário autenticado tem `profile = Frontline`
- **Quando** tenta acessar a tela User Configuration
- **Então** é redirecionado para a tela "Access Denied"
