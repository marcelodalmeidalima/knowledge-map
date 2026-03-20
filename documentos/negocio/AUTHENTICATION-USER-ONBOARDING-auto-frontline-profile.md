# Feature Title

Authentication & User Onboarding

---

# Story Title

Receive Frontline profile automatically upon first login

---

## Visão do Usuário

---
- **COMO** novo usuário que faz login pela primeira vez
- **DESEJO** receber automaticamente o perfil Frontline
- **PARA QUE** eu possa começar a usar as funcionalidades básicas do sistema sem depender de uma ação manual de um administrador

## Objetivo da História

---
Garantir que todo usuário autenticado pela primeira vez tenha um perfil atribuído automaticamente ao sistema, evitando estados de usuário sem perfil e eliminando a necessidade de intervenção manual para o onboarding inicial.

## Contexto

---
O sistema possui três perfis de acesso com diferentes níveis de permissão (Admin, Leadership, Frontline). Exigir que um administrador atribua manualmente um perfil antes do primeiro acesso criaria atrito operacional e risco de bloqueio de novos usuários. O perfil Frontline, sendo o mais restritivo, é a opção padrão mais segura para novos acessos.

## Visão de Negócio

---
A atribuição automática do perfil Frontline reduz a dependência operacional no onboarding de novos membros do time, permite que o usuário acesse imediatamente as funcionalidades básicas (self-assessment) e mantém a segurança do sistema ao não conceder permissões elevadas por padrão.

## Métricas de Sucesso

---
- 100% dos novos usuários com perfil Frontline atribuído imediatamente após o primeiro login
- Zero ocorrências de registros de usuário sem perfil no banco de dados

## Dependências

---
- US-01 (Sign in to the system using Google SSO) — o registro do usuário é criado durante o primeiro login, momento em que o perfil deve ser atribuído
- Estrutura da tabela de usuários com campos `profile`, `team` e `type` definidos

## Design

---
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor.
- Esta história não gera tela visível para o usuário; o perfil é atribuído de forma transparente no backend durante o fluxo de autenticação.

## Regras de Negócio

---
1. O perfil `Frontline` deve ser atribuído automaticamente no momento da criação do registro do usuário, que ocorre no primeiro login.
2. Os campos `team` e `type` devem ser inicializados como nulos — sua configuração é responsabilidade do Admin (Feature: User Configuration).
3. Em logins subsequentes, o perfil já configurado não deve ser alterado — a lógica de atribuição automática só se aplica na criação do registro.
4. Nenhuma notificação ou tela adicional deve ser exibida ao usuário em decorrência desta atribuição automática.

## Critérios de Aceite

---
- [ ] Após o primeiro login, o registro do usuário no banco contém `profile = "Frontline"`.
- [ ] Após o primeiro login, os campos `team` e `type` do usuário estão nulos.
- [ ] Um usuário cujo perfil foi alterado para `Leadership` ou `Admin` por um administrador não tem seu perfil resetado para `Frontline` em logins subsequentes.
- [ ] Não existe nenhum registro de usuário no banco sem o campo `profile` preenchido.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] US-01 implementada e funcional (o fluxo de primeiro login deve estar disponível).
- [ ] Estrutura da tabela de usuários definida com os campos: `id`, `email`, `name`, `picture`, `profile`, `team`, `type`, `created_at`.
- [ ] Os valores válidos para `profile` documentados: `Admin`, `Leadership`, `Frontline`.

## Definição de Finalizado (DoD)

---
- [ ] Atribuição automática do perfil `Frontline` implementada no callback de criação de usuário.
- [ ] Testes unitários cobrindo: primeiro login (perfil atribuído), login subsequente (perfil preservado) e ausência de registro duplicado.
- [ ] Verificado que nenhum registro de usuário pode existir sem o campo `profile` preenchido (constraint de banco, se aplicável).

## Nota Técnica (se aplicável):

---
- A lógica de atribuição deve ser executada no callback de autenticação do lado do servidor (ex.: callback `signIn` ou `jwt` no NextAuth.js), imediatamente após a verificação de que o usuário não existe no banco.
- A operação de criação do usuário deve ser idempotente: verificar se o e-mail já existe antes de inserir, para evitar duplicatas em condições de race condition.
- Sugestão de lógica:
  ```
  if (user not found in DB) {
    create user with { profile: "Frontline", team: null, type: null }
  }
  ```

## Sugestão de BDD para Testes

---
**Cenário 1 — Primeiro login atribui perfil Frontline:**
- **Dado que** um usuário se autentica pelo Google SSO pela primeira vez
- **Quando** o sistema processa o callback de autenticação
- **Então** um registro é criado no banco com `profile = "Frontline"`, `team = null` e `type = null`

**Cenário 2 — Login subsequente preserva perfil existente:**
- **Dado que** um usuário já possui o registro no banco com `profile = "Leadership"`
- **Quando** ele faz login novamente
- **Então** o registro é recuperado sem alteração, e `profile` permanece `"Leadership"`

**Cenário 3 — Garantia de integridade dos dados:**
- **Dado que** múltiplos logins simultâneos do mesmo usuário são processados
- **Quando** o sistema processa os callbacks de autenticação
- **Então** apenas um registro é criado no banco para esse usuário
