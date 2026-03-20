# Feature Title

User Configuration

---

# Story Title

Assign one or more types to a user

---

## Visão do Usuário

---
- **COMO** Admin
- **DESEJO** atribuir um ou mais tipos (Tech, Business) a um usuário
- **PARA QUE** o sistema saiba quais abas de self-assessment e de dashboard são relevantes para cada usuário

## Objetivo da História

---
Permitir que o Admin configure o campo `type` de cada usuário, determinando se ele é um profissional Tech, Business ou ambos, informação utilizada para exibir as abas corretas nas telas de self-assessment e dashboard.

## Contexto

---
O sistema possui duas dimensões de avaliação de conhecimento: Tech e Business. O campo `type` do usuário define em quais dessas dimensões ele participa. Por padrão, `type = null` após o primeiro login.

## Visão de Negócio

---
A separação entre perfis Tech e Business garante que cada usuário seja avaliado e exibido nos dashboards somente nas dimensões relevantes para sua função, tornando as métricas de cobertura mais precisas e representativas da realidade do time.

## Métricas de Sucesso

---
- 100% dos usuários ativos com `type` configurado de acordo com sua função
- Zero usuários computados em cálculos de dashboards para tipos que não lhes foram atribuídos

## Dependências

---
- US: View the list of all users (Feature: User Configuration) — a atribuição é feita a partir da lista
- Feature: Knowledge Self-Assessment — as abas Tech/Business exibidas dependem do `type` configurado
- Feature: Pre-Sales Dashboard / Post-Sales Dashboard — o denominador dos cálculos de cobertura usa apenas usuários do tipo correspondente

## Design

---
- Componente de seleção múltipla (multi-select) disponível na linha do usuário ou em modal/drawer de edição
- Opções disponíveis: Tech, Business
- Seguindo Design System: select com `--color-bg-input`, `radius-sm`, borda `--color-border`
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. O campo `type` suporta seleção múltipla: um usuário pode ser Tech, Business ou ambos.
2. Por padrão, `type = null` após o primeiro login.
3. Somente o Admin pode alterar o campo `type` de qualquer usuário.
4. A alteração é persistida no banco ao ser confirmada.
5. É permitido remover todos os tipos de um usuário, retornando o campo a `null`.
6. O `type` do usuário afeta: quais abas são exibidas no self-assessment e em qual grupo o usuário é contabilizado nos cálculos de cobertura do dashboard.

## Critérios de Aceite

---
- [ ] O Admin consegue selecionar um ou mais tipos (Tech, Business) para qualquer usuário.
- [ ] A seleção é persistida no banco ao ser confirmada.
- [ ] A lista de usuários exibe o tipo atualizado imediatamente após o salvamento.
- [ ] Campos `type` com valor nulo exibem "Not assigned" na lista.
- [ ] É possível remover todos os tipos de um usuário, retornando o campo a `null`.
- [ ] Somente o Admin consegue realizar essa ação.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Tela de User Configuration com listagem de usuários implementada.
- [ ] Estrutura de dados do campo `type` definida (array ou tabela de relacionamento).
- [ ] Layout do componente de edição de tipo aprovado.

## Definição de Finalizado (DoD)

---
- [ ] Seleção múltipla de tipos implementada e salvando corretamente no banco.
- [ ] Lista de usuários exibe o tipo atualizado imediatamente após o salvamento.
- [ ] Testes unitários e de integração cobrindo: atribuição de um tipo, atribuição de múltiplos tipos e remoção de tipos.

## Nota Técnica (se aplicável):

---
- O campo `type` segue a mesma estrutura do campo `team`: array de strings ou relação N:N em tabela auxiliar.
- Os cálculos de cobertura no dashboard utilizam apenas usuários cujo `type` inclui o tipo da aba em questão como denominador, portanto a integridade desse campo é crítica para a corretude das métricas.

## Sugestão de BDD para Testes

---
**Cenário 1 — Atribuição de tipo único:**
- **Dado que** o Admin está na tela User Configuration
- **Quando** seleciona "Tech" para um usuário e confirma
- **Então** o campo `type` do usuário é atualizado para `["Tech"]` e exibido na lista

**Cenário 2 — Atribuição de múltiplos tipos:**
- **Dado que** o Admin seleciona "Tech" e "Business" para um usuário e confirma
- **Então** o campo `type` contém ambos os valores

**Cenário 3 — Remoção de tipo:**
- **Dado que** um usuário tem `type = ["Business"]`
- **Quando** o Admin remove a seleção e confirma
- **Então** o campo `type` volta a `null` e exibe "Not assigned" na lista
