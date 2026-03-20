# Feature Title

Mapping Configuration

---

# Story Title

Create and manage knowledge items

---

## Visão do Usuário

---
- **COMO** Leadership ou Admin
- **DESEJO** criar, editar e remover itens de conhecimento
- **PARA QUE** eles possam ser associados a categorias e avaliados pelos membros do time no self-assessment

## Objetivo da História

---
Fornecer uma interface de gestão CRUD de itens de conhecimento, que são as unidades avaliáveis do mapeamento. Itens são entidades independentes que podem ser associados a uma ou mais categorias.

## Contexto

---
Os itens são o nível mais granular do mapeamento de conhecimento. Cada item representa uma competência ou tecnologia específica que o time precisa dominar. Um item pode aparecer em múltiplas categorias (ex.: "AWS S3" pode estar em "Cloud Storage" e em "Data Infrastructure"), e para cada associação pode ter pesos diferentes.

## Visão de Negócio

---
Um catálogo de itens bem mantido garante que o mapeamento reflita com precisão as competências relevantes para o negócio, sem duplicatas ou itens obsoletos, e serve de base para todas as avaliações e métricas do sistema.

## Métricas de Sucesso

---
- Itens criados/editados refletidos imediatamente nas associações de categorias e no self-assessment
- Zero itens duplicados no catálogo

## Dependências

---
- US: Create and manage knowledge categories (Feature: Mapping Configuration) — itens são associados a categorias após sua criação
- Feature: Knowledge Self-Assessment — os itens são exibidos na lista de avaliação do usuário via sua associação com categorias

## Design

---
- Tela acessível por Leadership e Admin (mesma tela de Mapping Configuration, seção de itens)
- Lista de itens cadastrados com opções de edição e remoção por item
- Formulário de criação/edição com campo: Nome (text input)
- Seguindo Design System: inputs com `--color-bg-input`, `radius-sm`; botão de criar como Primary Button; botão de remover como Destructive
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. Um item possui apenas Nome (obrigatório) como atributo próprio. Tipo e Team são definidos pelas categorias às quais é associado.
2. O nome do item deve ser único no catálogo.
3. É possível editar o nome de um item existente.
4. A remoção de um item só é permitida se ele não estiver associado a nenhuma categoria; caso contrário, exibir mensagem informando as associações existentes.
5. Um item pode ser associado a múltiplas categorias com pesos diferentes por associação (ver US de associação de itens).
6. Somente Leadership e Admin têm acesso à tela de Mapping Configuration.

## Critérios de Aceite

---
- [ ] O usuário consegue criar um novo item com um Nome.
- [ ] O nome do item é obrigatório — não é possível salvar sem preenchê-lo.
- [ ] O nome do item deve ser único — tentativa de criar item com nome duplicado exibe mensagem de erro.
- [ ] O item criado aparece imediatamente no catálogo de itens da tela.
- [ ] É possível editar o nome de um item existente.
- [ ] A remoção de um item sem associações é permitida.
- [ ] A remoção de um item com associações a categorias exibe mensagem de erro.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Estrutura da tabela de itens definida no banco: `id`, `name`.
- [ ] Regra de unicidade de nome e bloqueio de remoção com associações documentada.
- [ ] Layout da seção de itens na tela Mapping Configuration aprovado.

## Definição de Finalizado (DoD)

---
- [ ] CRUD de itens implementado (criar, listar, editar, remover).
- [ ] Validações implementadas: nome obrigatório, unicidade de nome, bloqueio de remoção com associações.
- [ ] Testes cobrindo: criação, edição, remoção com e sem associações, tentativa de duplicata.

## Nota Técnica (se aplicável):

---
- Tabela sugerida: `items` com campos `id`, `name` (unique), `created_at`.
- A relação com categorias é gerenciada pela tabela de associação `category_items` (ver US de associação).
- Implementar soft delete para preservar histórico de avaliações de usuários.

## Sugestão de BDD para Testes

---
**Cenário 1 — Criação bem-sucedida:**
- **Dado que** o usuário está na tela Mapping Configuration
- **Quando** cria um item com Nome="Kubernetes"
- **Então** o item aparece no catálogo e está disponível para associação a categorias

**Cenário 2 — Nome duplicado:**
- **Dado que** já existe um item com nome "Kubernetes"
- **Quando** o usuário tenta criar outro item com o mesmo nome
- **Então** uma mensagem de erro informa que o nome já existe

**Cenário 3 — Bloqueio de remoção com associação:**
- **Dado que** o item "Kubernetes" está associado à categoria "Container Orchestration"
- **Quando** o usuário tenta remover o item
- **Então** uma mensagem de erro informa que o item possui associações ativas
