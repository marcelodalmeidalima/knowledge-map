# Feature Title

User Configuration

---

# Story Title

Assign a profile to a user

---

## Visão do Usuário

---
- **COMO** Admin
- **DESEJO** atribuir um perfil (Admin, Leadership, Frontline) a um usuário
- **PARA QUE** o usuário tenha o nível de acesso correto às funcionalidades do sistema

## Objetivo da História

---
Permitir que o Admin eleve ou rebaixe o perfil de acesso de qualquer usuário registrado, controlando quais funcionalidades cada pessoa pode visualizar e operar no sistema.

## Contexto

---
Todo novo usuário recebe automaticamente o perfil Frontline. Perfis mais elevados (Leadership e Admin) precisam ser atribuídos manualmente pelo Admin conforme a responsabilidade de cada membro do time. Sem essa configuração, líderes não conseguiriam acessar a tela de Mapping Configuration e administradores não teriam acesso às configurações de regras e usuários.

## Visão de Negócio

---
O controle de perfis garante que funcionalidades sensíveis (configuração de regras, gerenciamento de usuários, configuração de mapeamento) sejam acessadas apenas por pessoas com o nível de responsabilidade adequado, reduzindo o risco de alterações indevidas.

## Métricas de Sucesso

---
- 100% dos usuários com perfil condizente com sua função no time
- Zero ocorrências de acesso indevido a funcionalidades restritas

## Dependências

---
- US: View the list of all users (Feature: User Configuration) — a atribuição é feita a partir da lista
- US-03 (Feature: Authentication & User Onboarding) — o controle de acesso lê o perfil do usuário para autorizar rotas

## Design

---
- Componente de seleção única (single-select / dropdown) na linha do usuário ou em modal/drawer de edição
- Opções disponíveis: Admin, Leadership, Frontline
- Valor padrão exibido: o perfil atual do usuário
- Seguindo Design System: select com `--color-bg-input`, `radius-sm`, borda `--color-border`
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. O campo `profile` suporta seleção única: Admin, Leadership ou Frontline.
2. Por padrão, `profile = Frontline` após o primeiro login.
3. Somente o Admin pode alterar o perfil de qualquer usuário.
4. Um Admin pode alterar seu próprio perfil, mas deve existir ao menos um outro usuário com perfil Admin no sistema para evitar bloqueio total (validação recomendada).
5. A alteração é persistida no banco ao ser confirmada.
6. Após a alteração, a nova configuração entra em vigor no próximo login do usuário (ou imediatamente, se a sessão for invalidada).

## Critérios de Aceite

---
- [ ] O Admin consegue selecionar um único perfil (Admin, Leadership, Frontline) para qualquer usuário.
- [ ] O perfil atual do usuário é exibido como valor pré-selecionado no componente.
- [ ] A seleção é persistida no banco ao ser confirmada.
- [ ] A lista de usuários exibe o perfil atualizado imediatamente após o salvamento.
- [ ] Somente o Admin consegue realizar essa ação.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Tela de User Configuration com listagem de usuários implementada.
- [ ] Valores válidos para `profile` definidos: `Admin`, `Leadership`, `Frontline`.
- [ ] Layout do componente de edição de perfil aprovado.

## Definição de Finalizado (DoD)

---
- [ ] Seleção única de perfil implementada e salvando corretamente no banco.
- [ ] Lista de usuários exibe o perfil atualizado imediatamente após o salvamento.
- [ ] Testes unitários e de integração cobrindo: elevação de perfil (Frontline → Leadership), rebaixamento (Leadership → Frontline) e edição pelo Admin.

## Nota Técnica (se aplicável):

---
- A alteração de `profile` deve invalidar o token de sessão do usuário afetado para que as novas permissões entrem em vigor imediatamente, evitando que o usuário continue com acesso do perfil anterior durante a sessão ativa.
- Implementar validação para impedir que o sistema fique sem nenhum usuário com `profile = Admin`.

## Sugestão de BDD para Testes

---
**Cenário 1 — Elevação de perfil:**
- **Dado que** um usuário tem `profile = Frontline`
- **Quando** o Admin seleciona "Leadership" e confirma
- **Então** o campo `profile` do usuário é atualizado para `"Leadership"` e exibido na lista

**Cenário 2 — Rebaixamento de perfil:**
- **Dado que** um usuário tem `profile = Leadership`
- **Quando** o Admin seleciona "Frontline" e confirma
- **Então** o campo `profile` é atualizado para `"Frontline"`

**Cenário 3 — Perfil refletido no próximo login:**
- **Dado que** um usuário com `profile = Frontline` teve seu perfil alterado para `"Leadership"`
- **Quando** faz login novamente
- **Então** tem acesso à tela Mapping Configuration, que antes estava inacessível
