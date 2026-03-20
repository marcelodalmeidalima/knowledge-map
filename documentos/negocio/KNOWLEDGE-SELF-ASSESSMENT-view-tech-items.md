# Feature Title

Knowledge Self-Assessment

---

# Story Title

View my Tech knowledge items for self-assessment according to my team

---

## Visão do Usuário

---
- **COMO** usuário autenticado com time e tipo Tech atribuídos
- **DESEJO** visualizar a lista de itens de conhecimento Tech associados ao meu time, organizados por categoria
- **PARA QUE** eu possa identificar todos os itens que preciso avaliar na dimensão técnica

## Objetivo da História

---
Exibir ao usuário, na aba Tech da tela de self-assessment do seu time, todos os itens de conhecimento Tech organizados por categoria, mostrando o nível de conhecimento já selecionado (se houver) para cada item.

## Contexto

---
O self-assessment é a funcionalidade principal para os usuários Frontline. Para que a avaliação seja eficiente, o usuário precisa ver todos os itens relevantes para seu time e tipo de forma organizada, com o estado atual de suas respostas já preenchido quando retornar à tela.

## Visão de Negócio

---
A visualização clara dos itens de avaliação Tech garante que todos os membros do time preencham sua autoavaliação de forma completa, gerando dados confiáveis para os dashboards de cobertura técnica utilizados pela liderança.

## Métricas de Sucesso

---
- 100% dos itens Tech associados ao time do usuário exibidos na lista
- Nível de conhecimento já salvo exibido corretamente ao recarregar a tela

## Dependências

---
- Feature: Mapping Configuration — categorias e itens Tech com team scope configurado precisam existir
- US-03 (Feature: Authentication) — acesso à tela filtrado por team e type do usuário
- Feature: Rules Configuration — opções de nível de conhecimento Tech configuradas

## Design

---
- Tela de Self-Assessment com duas abas: Tech e Business
- Aba Tech exibe categorias como seções e itens como linhas dentro de cada seção
- Para cada item: nome do item + selector de nível de conhecimento (opções configuradas na tela Rules Configuration)
- Nível já selecionado pelo usuário exibido como valor pré-selecionado no selector
- Itens sem avaliação exibem o selector sem seleção
- Seguindo Design System: fundo `--color-bg-page`; categorias como cabeçalhos de seção (`text-lg`, `--color-text-primary`, separador `--color-border`); itens com `--color-bg-card`, `shadow-sm`, `radius-md`; selector seguindo padrão de inputs/selects
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. Somente itens pertencentes a categorias com tipo "Tech" e team incluindo o time do usuário são exibidos.
2. Os itens são agrupados por categoria, com o nome da categoria como título de seção.
3. Para cada item, o nível de conhecimento já salvo pelo usuário (se houver) é exibido como valor pré-selecionado.
4. Itens sem avaliação prévia exibem o selector sem valor selecionado.
5. O usuário vê apenas os itens do seu time — usuários Pre-Sales não veem itens exclusivos de Post-Sales e vice-versa.
6. Usuário sem `type` Tech atribuído não tem acesso à aba Tech.

## Critérios de Aceite

---
- [ ] A aba Tech da tela de self-assessment exibe todos os itens Tech do time do usuário, agrupados por categoria.
- [ ] O nível de conhecimento já salvo é exibido como valor pré-selecionado para cada item avaliado.
- [ ] Itens sem avaliação prévia exibem o selector vazio.
- [ ] Apenas itens das categorias com tipo "Tech" e team compatível com o usuário são exibidos.
- [ ] Usuário sem `type` Tech não vê a aba Tech ou ela está desabilitada.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Categorias e itens Tech com team scope configurados no banco.
- [ ] Opções de conhecimento Tech configuradas (seed padrão aplicado).
- [ ] Estrutura da tabela de avaliações definida: `user_id`, `item_id`, `knowledge_level_id`, `updated_at`.
- [ ] Layout da tela de self-assessment aprovado.

## Definição de Finalizado (DoD)

---
- [ ] Itens Tech do time do usuário exibidos corretamente agrupados por categoria.
- [ ] Avaliações existentes exibidas como pré-seleção nos selectors.
- [ ] Acesso filtrado por team e type do usuário.
- [ ] Testes cobrindo: exibição de itens por time e tipo, pré-seleção de avaliações existentes e ausência de itens de outros times.

## Nota Técnica (se aplicável):

---
- A query de busca dos itens deve filtrar por: `category.type = 'tech'` AND `category.team CONTAINS user.team`.
- Os itens de avaliação do usuário devem ser carregados em uma única query com JOIN para evitar N+1 queries.
- Considerar paginação ou virtualização de lista se o volume de itens for grande.

## Sugestão de BDD para Testes

---
**Cenário 1 — Exibição dos itens Tech:**
- **Dado que** o usuário tem team="Pre-Sales" e type="Tech"
- **Quando** acessa a aba Tech do self-assessment Pre-Sales
- **Então** vê todos os itens das categorias Tech com team="Pre-Sales", agrupados por categoria

**Cenário 2 — Pré-seleção de avaliação existente:**
- **Dado que** o usuário já avaliou o item "Kubernetes" com nível "3 — Extensive practice"
- **Quando** acessa a aba Tech
- **Então** o selector do item "Kubernetes" exibe "3 — Extensive practice" como valor selecionado

**Cenário 3 — Isolamento por time:**
- **Dado que** o usuário tem team="Pre-Sales"
- **Quando** acessa a aba Tech
- **Então** itens exclusivos de categorias com team="Post-Sales" não são exibidos
