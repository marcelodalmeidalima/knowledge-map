# Feature Title

User Configuration

---

# Story Title

Assign one or more teams to a user

---

## Visão do Usuário

---
- **COMO** Admin
- **DESEJO** atribuir um ou mais times (Pre-Sales, Post-Sales) a um usuário
- **PARA QUE** o usuário tenha acesso às telas de self-assessment e dashboard correspondentes ao seu time

## Objetivo da História

---
Permitir que o Admin configure o campo `team` de cada usuário, habilitando o acesso às funcionalidades restritas por time (self-assessment e dashboard), já que por padrão o campo fica nulo após o primeiro login.

## Contexto

---
Após o primeiro login, o campo `team` é nulo, impedindo o usuário de acessar as telas principais de self-assessment e dashboard. O Admin é o único responsável por essa configuração, garantindo controle sobre quem acessa os dados de cada time.

## Visão de Negócio

---
A atribuição de times garante que somente usuários formalmente cadastrados em um time acessem os dados de mapeamento correspondentes, mantendo a integridade e relevância das informações por equipe.

## Métricas de Sucesso

---
- Tempo médio de atribuição (do clique ao salvamento confirmado) < 2 segundos
- Zero registros de usuário com acesso a time para o qual não foi atribuído

## Dependências

---
- US: View the list of all users (Feature: User Configuration) — a atribuição é feita a partir da lista de usuários
- US-03 (Feature: Authentication & User Onboarding) — o acesso às telas de self-assessment e dashboard depende do campo `team` configurado

## Design

---
- Componente de seleção múltipla (multi-select) disponível na linha do usuário ou em modal/drawer de edição
- Opções disponíveis: Pre-Sales, Post-Sales
- Seguindo Design System: select com `--color-bg-input`, `radius-sm`, borda `--color-border`, borda em foco `--color-border-focus`
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. O campo `team` suporta seleção múltipla: um usuário pode pertencer a Pre-Sales, Post-Sales ou ambos.
2. Por padrão, `team = null` — nenhum time atribuído após o primeiro login.
3. Somente o Admin pode alterar o campo `team` de qualquer usuário.
4. A alteração é persistida no banco ao ser confirmada.
5. Após a alteração, a nova configuração entra em vigor no próximo login do usuário (ou imediatamente, se a sessão for invalidada).
6. É permitido remover todos os times de um usuário, retornando o campo a `null`.

## Critérios de Aceite

---
- [ ] O Admin consegue selecionar uma ou mais opções de time (Pre-Sales, Post-Sales) para qualquer usuário da lista.
- [ ] A seleção é persistida no banco ao ser confirmada.
- [ ] A lista de usuários exibe o time atualizado imediatamente após o salvamento.
- [ ] Um usuário com `team` atribuído tem acesso às telas correspondentes no próximo login.
- [ ] É possível remover todos os times de um usuário, retornando o campo a `null`.
- [ ] Somente o Admin consegue realizar essa ação.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Tela de User Configuration com listagem de usuários implementada.
- [ ] Estrutura de dados do campo `team` definida (array ou tabela de relacionamento).
- [ ] Layout do componente de edição de time aprovado.

## Definição de Finalizado (DoD)

---
- [ ] Seleção múltipla de times implementada e salvando corretamente no banco.
- [ ] Lista de usuários atualiza o campo `team` imediatamente após o salvamento.
- [ ] Testes unitários e de integração cobrindo: atribuição de um time, atribuição de múltiplos times e remoção de times.

## Nota Técnica (se aplicável):

---
- Avaliar se a alteração de `team` deve invalidar a sessão ativa do usuário para que a nova configuração entre em vigor imediatamente.
- Armazenar `team` como array (ex.: `["Pre-Sales", "Post-Sales"]`) ou como relação N:N em tabela auxiliar.

## Sugestão de BDD para Testes

---
**Cenário 1 — Atribuição de time único:**
- **Dado que** o Admin está na tela User Configuration
- **Quando** seleciona "Pre-Sales" para um usuário e confirma
- **Então** o campo `team` do usuário é atualizado para `["Pre-Sales"]` e exibido na lista

**Cenário 2 — Atribuição de múltiplos times:**
- **Dado que** o Admin seleciona "Pre-Sales" e "Post-Sales" para um usuário e confirma
- **Então** o campo `team` contém ambos os valores

**Cenário 3 — Remoção de time:**
- **Dado que** um usuário tem `team = ["Pre-Sales"]`
- **Quando** o Admin remove a seleção e confirma
- **Então** o campo `team` do usuário volta a `null` e exibe "Not assigned" na lista
