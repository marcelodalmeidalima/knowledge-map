# Feature Title

Mapping Configuration

---

# Story Title

Define the type (Tech or Business) for each category

---

## Visão do Usuário

---
- **COMO** Leadership ou Admin
- **DESEJO** definir se uma categoria é do tipo Tech ou Business
- **PARA QUE** ela seja exibida na aba correta do self-assessment e do dashboard (aba Tech ou aba Business)

## Objetivo da História

---
Garantir que cada categoria tenha seu tipo (Tech ou Business) corretamente configurado, determinando em qual aba ela e seus itens serão exibidos nas telas de self-assessment e dashboard.

## Contexto

---
O sistema possui duas dimensões de conhecimento: Tech e Business. O tipo da categoria é o atributo que determina em qual aba ela aparece. Sem o tipo definido, a categoria não seria exibida em nenhuma aba, tornando seus itens inacessíveis para avaliação.

## Visão de Negócio

---
A separação entre categorias Tech e Business permite que a liderança analise independentemente a cobertura técnica e comercial do time, e que cada usuário (Tech, Business ou ambos) seja avaliado apenas nas dimensões relevantes para sua função.

## Métricas de Sucesso

---
- 100% das categorias cadastradas com tipo definido
- Categorias exibidas somente na aba correspondente ao seu tipo no self-assessment e dashboard

## Dependências

---
- US: Create and manage knowledge categories (Feature: Mapping Configuration) — o tipo é atributo da categoria, definido no mesmo formulário de criação/edição
- Feature: Knowledge Self-Assessment — as abas Tech e Business filtram as categorias pelo tipo
- Feature: Pre-Sales Dashboard / Post-Sales Dashboard — os gráficos filtram categorias pelo tipo da aba em questão

## Design

---
- Campo de seleção única (radio button ou single-select dropdown) dentro do formulário de criação/edição de categoria
- Opções: Tech, Business
- Campo obrigatório — não é possível criar uma categoria sem tipo
- Seguindo Design System: select/radio com `--color-bg-input`, `radius-sm`, borda `--color-border`
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. Toda categoria deve ter exatamente um tipo: Tech ou Business (seleção única, obrigatória).
2. O tipo determina em qual aba a categoria (e seus itens) é exibida: aba Tech para tipo Tech, aba Business para tipo Business.
3. É possível alterar o tipo de uma categoria existente — a mudança é refletida imediatamente nas telas de self-assessment e dashboard.
4. A alteração do tipo de uma categoria não afeta as avaliações já realizadas pelos usuários, mas pode mudar onde as avaliações são exibidas nos dashboards.
5. Somente Leadership e Admin podem configurar o tipo de uma categoria.

## Critérios de Aceite

---
- [ ] O formulário de criação/edição de categoria contém um campo de seleção única para Tipo (Tech ou Business).
- [ ] O Tipo é obrigatório — não é possível salvar uma categoria sem selecioná-lo.
- [ ] Categorias com tipo "Tech" aparecem apenas na aba Tech do self-assessment e do dashboard.
- [ ] Categorias com tipo "Business" aparecem apenas na aba Business do self-assessment e do dashboard.
- [ ] É possível alterar o tipo de uma categoria existente, com a mudança refletida imediatamente.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Campo `type` (enum: 'tech', 'business') definido na tabela `categories`.
- [ ] Lógica de filtragem de categorias por tipo nas telas de self-assessment e dashboard documentada.

## Definição de Finalizado (DoD)

---
- [ ] Campo de tipo no formulário de categoria implementado com validação obrigatória.
- [ ] Filtragem de categorias por tipo nas telas de self-assessment e dashboard implementada.
- [ ] Testes cobrindo: criação com tipo Tech, criação com tipo Business, tentativa de salvar sem tipo, alteração de tipo e reflexo nas abas corretas.

## Nota Técnica (se aplicável):

---
- O campo `type` já é parte da tabela `categories` (ver US de criação de categorias).
- As queries de busca para self-assessment e dashboard devem incluir filtro por `type` para garantir que somente categorias do tipo correto sejam retornadas para cada aba.

## Sugestão de BDD para Testes

---
**Cenário 1 — Categoria Tech exibida na aba correta:**
- **Dado que** a categoria "Cloud Fundamentals" tem tipo "Tech"
- **Quando** um usuário acessa o self-assessment
- **Então** "Cloud Fundamentals" aparece na aba Tech e não na aba Business

**Cenário 2 — Tipo obrigatório:**
- **Dado que** o usuário está criando uma nova categoria
- **Quando** tenta salvar sem selecionar o tipo
- **Então** uma mensagem de erro indica que o campo é obrigatório

**Cenário 3 — Alteração de tipo:**
- **Dado que** a categoria "Sales Process" tem tipo "Tech"
- **Quando** o Admin altera o tipo para "Business" e salva
- **Então** a categoria passa a aparecer na aba Business e não mais na aba Tech
