# Feature Title

Mapping Configuration

---

# Story Title

Associate items to categories and define pre-sales and post-sales weights per association

---

## Visão do Usuário

---
- **COMO** Leadership ou Admin
- **DESEJO** associar itens a categorias e definir um peso de Pre-Sales e um peso de Post-Sales para cada associação
- **PARA QUE** cada item tenha um nível de importância diferenciado por time dentro de cada categoria, refletindo as prioridades distintas de cada equipe

## Objetivo da História

---
Permitir a criação e gerenciamento da relação N:N entre categorias e itens, onde cada relação carrega dois pesos independentes (Pre-Sales e Post-Sales), configuráveis a partir das opções de peso definidas na tela de Rules Configuration.

## Contexto

---
Um mesmo item pode ter importâncias diferentes para os times de Pre-Sales e Post-Sales dentro de uma mesma categoria. Por exemplo, o item "Demo Scripting" pode ser "Mandatory" para Pre-Sales e apenas "Good to have" para Post-Sales. Essa granularidade é fundamental para que os dashboards de cada time reflitam os critérios de saúde corretos.

## Visão de Negócio

---
A diferenciação de pesos por time em cada associação garante que as métricas de cobertura do dashboard sejam calculadas com os critérios corretos para cada equipe, evitando que a mesma escala seja aplicada indiscriminadamente a todos os times.

## Métricas de Sucesso

---
- 100% das associações com peso Pre-Sales e peso Post-Sales configurados
- Zero associações sem pelo menos um peso definido

## Dependências

---
- US: Create and manage knowledge categories (Feature: Mapping Configuration) — as categorias precisam existir
- US: Create and manage knowledge items (Feature: Mapping Configuration) — os itens precisam existir
- US: Configure weight label texts (Feature: Rules Configuration) — as opções de peso são as configuradas nessa US
- Feature: Pre-Sales Dashboard / Post-Sales Dashboard — os pesos por time são usados nos cálculos de saúde (cor das barras)

## Design

---
- Dentro da tela de edição de uma categoria, seção para gerenciar os itens associados
- Para cada associação: exibir o nome do item, select de Peso Pre-Sales e select de Peso Post-Sales
- Botão para adicionar novo item à categoria (selecionando do catálogo de itens existentes)
- Botão para remover a associação de um item da categoria
- Selects populados com as opções de peso configuradas na tela Rules Configuration (exibindo ID + texto)
- Seguindo Design System: selects com `--color-bg-input`, `radius-sm`; botão de adicionar como Secondary Button; botão de remover como Ghost
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. A relação entre categoria e item é N:N: um item pode estar em múltiplas categorias e uma categoria pode ter múltiplos itens.
2. O mesmo item pode aparecer em categorias diferentes com pesos diferentes.
3. Para cada relação categoria-item, devem ser definidos: Peso Pre-Sales (obrigatório) e Peso Post-Sales (obrigatório).
4. As opções de peso são as configuradas na tela Rules Configuration (IDs 0, 1, 2, 3 com seus textos).
5. A remoção de uma associação não exclui o item do catálogo — apenas remove o vínculo com aquela categoria.
6. Somente Leadership e Admin têm acesso a esta configuração.

## Critérios de Aceite

---
- [ ] Na tela de edição de uma categoria, é possível adicionar itens do catálogo à categoria.
- [ ] Para cada item adicionado, é obrigatório selecionar um Peso Pre-Sales e um Peso Post-Sales.
- [ ] As opções de peso disponíveis são as configuradas na tela Rules Configuration.
- [ ] É possível remover a associação de um item de uma categoria (sem excluir o item do catálogo).
- [ ] O mesmo item pode ser associado a múltiplas categorias com pesos diferentes.
- [ ] Não é possível salvar uma associação sem ambos os pesos preenchidos.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Tabelas de categorias e itens implementadas.
- [ ] Opções de peso cadastradas no banco (seed padrão aplicado).
- [ ] Estrutura da tabela de associação definida: `category_id`, `item_id`, `weight_presales_id`, `weight_postsales_id`.
- [ ] Layout da seção de associação na tela de edição de categoria aprovado.

## Definição de Finalizado (DoD)

---
- [ ] Associação de itens a categorias com pesos Pre-Sales e Post-Sales implementada.
- [ ] Validação de pesos obrigatórios implementada.
- [ ] Remoção de associação sem exclusão do item implementada.
- [ ] Testes cobrindo: associação com pesos, tentativa de salvar sem peso, remoção de associação e mesmo item em múltiplas categorias.

## Nota Técnica (se aplicável):

---
- Tabela de associação sugerida: `category_items` com campos `category_id` (FK), `item_id` (FK), `weight_presales_id` (FK → weight_options), `weight_postsales_id` (FK → weight_options), com constraint de unicidade em `(category_id, item_id)`.
- Os pesos pré-configurados devem ser carregados dinamicamente do banco ao abrir o formulário, para refletir sempre as opções atuais da tela Rules Configuration.

## Sugestão de BDD para Testes

---
**Cenário 1 — Associação com pesos:**
- **Dado que** o usuário está editando a categoria "Cloud Fundamentals"
- **Quando** adiciona o item "AWS S3" com Peso Pre-Sales="Mandatory" e Peso Post-Sales="Important"
- **Então** a associação é salva e o item aparece na lista da categoria com os pesos definidos

**Cenário 2 — Pesos obrigatórios:**
- **Dado que** o usuário adiciona um item a uma categoria
- **Quando** tenta salvar sem selecionar o Peso Post-Sales
- **Então** uma mensagem de erro indica que o campo é obrigatório

**Cenário 3 — Mesmo item em múltiplas categorias:**
- **Dado que** o item "AWS S3" já está na categoria "Cloud Fundamentals"
- **Quando** o usuário o associa também à categoria "Data Infrastructure" com pesos diferentes
- **Então** a associação é criada com sucesso e o item aparece nas duas categorias com os respectivos pesos
