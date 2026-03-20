# Feature Title

Mapping Configuration

---

# Story Title

Define the team scope (Pre-Sales, Post-Sales) for each category

---

## Visão do Usuário

---
- **COMO** Leadership ou Admin
- **DESEJO** definir a quais times (Pre-Sales e/ou Post-Sales) uma categoria pertence
- **PARA QUE** ela e seus itens sejam exibidos apenas para os usuários dos times relevantes nas telas de self-assessment e dashboard

## Objetivo da História

---
Garantir que cada categoria tenha o(s) time(s) correto(s) configurado(s), determinando para quais equipes ela e seus itens serão visíveis nas telas de self-assessment e nos dashboards correspondentes.

## Contexto

---
Algumas categorias de conhecimento são relevantes apenas para Pre-Sales, outras apenas para Post-Sales e outras para ambos. A configuração de team na categoria é o filtro que determina onde ela aparece no sistema, evitando que usuários vejam categorias irrelevantes para sua equipe.

## Visão de Negócio

---
A segmentação de categorias por time garante que cada equipe avalie apenas as competências relevantes para seu contexto, tornando o mapeamento mais preciso e os dashboards mais focados nas necessidades específicas de cada time.

## Métricas de Sucesso

---
- 100% das categorias cadastradas com ao menos um time atribuído
- Categorias exibidas somente para os times corretos no self-assessment e dashboard

## Dependências

---
- US: Create and manage knowledge categories (Feature: Mapping Configuration) — o team scope é atributo da categoria, definido no mesmo formulário de criação/edição
- Feature: Knowledge Self-Assessment — a tela de self-assessment filtra categorias pelo time do usuário
- Feature: Pre-Sales Dashboard / Post-Sales Dashboard — os gráficos exibem apenas categorias associadas ao time do dashboard

## Design

---
- Campo de seleção múltipla (multi-select ou checkboxes) dentro do formulário de criação/edição de categoria
- Opções: Pre-Sales, Post-Sales (ambas podem ser selecionadas simultaneamente)
- Campo obrigatório — ao menos um time deve ser selecionado
- Seguindo Design System: multi-select com `--color-bg-input`, `radius-sm`, borda `--color-border`
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. Uma categoria pode pertencer a Pre-Sales, Post-Sales ou ambos (seleção múltipla, ao menos um obrigatório).
2. O team scope determina em qual(is) dashboard(s) a categoria aparece e quais usuários a veem no self-assessment.
3. É possível alterar o team scope de uma categoria existente.
4. A alteração do team scope é refletida imediatamente nas telas de self-assessment e dashboard.
5. Somente Leadership e Admin podem configurar o team scope de uma categoria.

## Critérios de Aceite

---
- [ ] O formulário de criação/edição de categoria contém um campo multi-select para Team (Pre-Sales, Post-Sales).
- [ ] Ao menos um time deve ser selecionado — não é possível salvar sem nenhum time.
- [ ] Categorias com team "Pre-Sales" aparecem somente na tela de self-assessment e dashboard de Pre-Sales.
- [ ] Categorias com team "Post-Sales" aparecem somente na tela de self-assessment e dashboard de Post-Sales.
- [ ] Categorias com ambos os times aparecem nas telas de ambos os times.
- [ ] É possível alterar o team scope de uma categoria existente, com a mudança refletida imediatamente.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Campo `team` (array ou relação N:N) definido na tabela `categories`.
- [ ] Lógica de filtragem de categorias por team nas telas de self-assessment e dashboard documentada.

## Definição de Finalizado (DoD)

---
- [ ] Campo de team scope no formulário de categoria implementado com validação de mínimo um time.
- [ ] Filtragem de categorias por team nas telas de self-assessment e dashboard implementada.
- [ ] Testes cobrindo: criação com um time, criação com múltiplos times, tentativa de salvar sem time, alteração de team scope e reflexo nas telas corretas.

## Nota Técnica (se aplicável):

---
- O campo `team` já é parte da estrutura da categoria (ver US de criação de categorias).
- As queries para self-assessment e dashboard devem incluir filtro por `team` para retornar apenas categorias do time em questão.
- Considerar se a alteração do team scope de uma categoria deve gerar algum alerta quando houver avaliações existentes de usuários de um time que deixaria de ver a categoria.

## Sugestão de BDD para Testes

---
**Cenário 1 — Categoria apenas Pre-Sales:**
- **Dado que** a categoria "Prospecting Techniques" tem team "Pre-Sales"
- **Quando** um usuário Pre-Sales acessa o self-assessment
- **Então** "Prospecting Techniques" é exibida; quando um usuário Post-Sales acessa, ela não é exibida

**Cenário 2 — Categoria para ambos os times:**
- **Dado que** a categoria "Product Knowledge" tem team ["Pre-Sales", "Post-Sales"]
- **Quando** qualquer usuário (Pre-Sales ou Post-Sales) acessa o self-assessment
- **Então** "Product Knowledge" é exibida

**Cenário 3 — Team obrigatório:**
- **Dado que** o usuário está criando uma nova categoria
- **Quando** tenta salvar sem selecionar nenhum time
- **Então** uma mensagem de erro indica que ao menos um time deve ser selecionado
