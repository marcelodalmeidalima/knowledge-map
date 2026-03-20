# Feature Title

Mapping Configuration

---

# Story Title

Create and manage knowledge categories

---

## Visão do Usuário

---
- **COMO** Leadership ou Admin
- **DESEJO** criar, editar e remover categorias de conhecimento
- **PARA QUE** os itens de conhecimento possam ser agrupados de forma organizada e apresentados nos dashboards por agrupamento temático

## Objetivo da História

---
Fornecer uma interface de gestão CRUD de categorias, que são os agrupamentos de alto nível do mapeamento de conhecimento, cada uma com nome, tipo (Tech/Business) e time (Pre-Sales/Post-Sales).

## Contexto

---
As categorias são o nível superior da estrutura de mapeamento. Elas agrupam itens relacionados e são a unidade de análise do primeiro gráfico do dashboard. Sem categorias configuradas, não é possível organizar o mapeamento nem calcular as métricas do dashboard.

## Visão de Negócio

---
Categorias bem definidas refletem as áreas de competência mais relevantes para o negócio e permitem à liderança analisar a cobertura de conhecimento do time de forma estruturada, identificando rapidamente quais áreas têm mais gaps.

## Métricas de Sucesso

---
- Categorias criadas/editadas refletidas imediatamente nas telas de self-assessment e dashboard
- Zero categorias criadas sem tipo ou time atribuídos

## Dependências

---
- US: Configure weight label texts (Feature: Rules Configuration) — os pesos disponíveis na relação categoria-item dependem dessa configuração
- Feature: Knowledge Self-Assessment — as categorias e itens são exibidos nas abas do self-assessment
- Feature: Pre-Sales Dashboard / Post-Sales Dashboard — o primeiro gráfico de cada dashboard exibe métricas por categoria

## Design

---
- Tela acessível por Leadership e Admin
- Lista de categorias cadastradas com opções de edição e remoção por item
- Formulário de criação/edição com campos: Nome (text input), Tipo (single-select: Tech, Business), Team (multi-select: Pre-Sales, Post-Sales)
- Seguindo Design System: inputs com `--color-bg-input`, `radius-sm`; botão de criar como Primary Button; botão de remover como Destructive; tabela/lista com `--color-bg-card`, `shadow-sm`
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. Uma categoria possui: Nome (obrigatório), Tipo (Tech ou Business, obrigatório) e Team (Pre-Sales e/ou Post-Sales, obrigatório — ao menos um).
2. O nome da categoria deve ser único no sistema.
3. É possível editar o nome, tipo e team de uma categoria existente.
4. A remoção de uma categoria só é permitida se não houver itens associados a ela; caso contrário, exibir mensagem de erro informando a dependência.
5. Somente Leadership e Admin têm acesso à tela de Mapping Configuration.

## Critérios de Aceite

---
- [ ] O usuário consegue criar uma nova categoria com Nome, Tipo e Team.
- [ ] O nome da categoria é obrigatório — não é possível salvar sem preenchê-lo.
- [ ] O Tipo é obrigatório (Tech ou Business).
- [ ] Ao menos um Team deve ser selecionado.
- [ ] A categoria criada aparece imediatamente na lista da tela de Mapping Configuration.
- [ ] É possível editar Nome, Tipo e Team de uma categoria existente.
- [ ] A remoção de uma categoria sem itens associados é permitida.
- [ ] A remoção de uma categoria com itens associados exibe mensagem de erro com instrução para remover as associações primeiro.
- [ ] A tela é acessível para Leadership e Admin; outros perfis são redirecionados para "Access Denied".

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Estrutura da tabela de categorias definida no banco: `id`, `name`, `type` (enum: tech/business), `team` (array ou relação N:N).
- [ ] Layout da tela de Mapping Configuration aprovado.
- [ ] Regras de unicidade de nome e bloqueio de remoção com dependências documentadas.

## Definição de Finalizado (DoD)

---
- [ ] CRUD de categorias implementado (criar, listar, editar, remover).
- [ ] Validações implementadas: nome obrigatório, tipo obrigatório, ao menos um team, unicidade de nome.
- [ ] Bloqueio de remoção com itens associados implementado.
- [ ] Testes cobrindo: criação, edição, remoção com e sem itens associados e acesso por perfil.

## Nota Técnica (se aplicável):

---
- Tabela sugerida: `categories` com campos `id`, `name` (unique), `type` (enum), `created_at`.
- Team pode ser armazenado como array JSON ou como tabela de relação `category_teams`.
- Implementar soft delete para preservar integridade de dados históricos do dashboard.

## Sugestão de BDD para Testes

---
**Cenário 1 — Criação bem-sucedida:**
- **Dado que** o usuário está na tela Mapping Configuration
- **Quando** cria uma categoria com Nome="Cloud Fundamentals", Tipo="Tech", Team="Pre-Sales"
- **Então** a categoria aparece na lista e está disponível para associação de itens

**Cenário 2 — Bloqueio de remoção com itens:**
- **Dado que** a categoria "Cloud Fundamentals" tem 3 itens associados
- **Quando** o usuário tenta removê-la
- **Então** uma mensagem de erro informa que é necessário remover as associações de itens antes

**Cenário 3 — Remoção sem itens:**
- **Dado que** a categoria "Empty Category" não tem itens associados
- **Quando** o usuário a remove
- **Então** ela é removida da lista e não aparece mais nas telas de self-assessment e dashboard
