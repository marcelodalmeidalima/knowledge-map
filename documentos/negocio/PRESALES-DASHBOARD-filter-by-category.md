# Feature Title

Pre-Sales Dashboard

---

# Story Title

Filter the Pre-Sales dashboard by category

---

## Visão do Usuário

---
- **COMO** usuário com team Pre-Sales (qualquer perfil)
- **DESEJO** filtrar os gráficos do dashboard Pre-Sales por uma categoria específica
- **PARA QUE** eu possa analisar em detalhe os dados de cobertura de uma única categoria sem o ruído das demais

## Objetivo da História

---
Implementar o filtro de categoria no Dashboard Pre-Sales: um combobox de seleção única que permite ao usuário escolher "All" (visão geral) ou uma categoria específica, atualizando dinamicamente os dois gráficos da aba ativa (Categories e Items).

## Contexto

---
Quando o número de categorias e itens é grande, os gráficos podem ficar poluídos visualmente. O filtro permite ao usuário focar em uma área específica do mapeamento para análise detalhada, sem perder o contexto geral que a opção "All" oferece.

## Visão de Negócio

---
O filtro de categoria torna o dashboard mais útil em reuniões e análises específicas, permitindo que a liderança foque a discussão em uma área de competência por vez, tornando as ações derivadas da análise mais precisas e priorizadas.

## Métricas de Sucesso

---
- Gráficos atualizados em < 1 segundo após seleção do filtro
- Filtro persistido durante a navegação na mesma sessão (não resetar ao trocar de aba)

## Dependências

---
- US: View Tech Categories / Items coverage charts (Feature: Pre-Sales Dashboard)
- US: View Business Categories / Items coverage charts (Feature: Pre-Sales Dashboard)
- Feature: Mapping Configuration — lista de categorias populadas a partir do banco

## Design

---
- Combobox de seleção única posicionado no cabeçalho do dashboard, acima dos gráficos
- Label: "Category"
- Primeira opção: "All" (padrão, sem filtro aplicado)
- Demais opções: lista de categorias cadastradas para o time Pre-Sales e o tipo da aba ativa (Tech ou Business)
- Ao trocar de aba (Tech ↔ Business), as opções do combobox se atualizam para refletir as categorias do tipo da aba
- Seguindo Design System: combobox com `--color-bg-input`, `radius-sm`, borda `--color-border`, `text-base`; label com `text-md`, `--color-text-primary`
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. O filtro "Category" é um combobox de seleção única.
2. A primeira opção é sempre "All" — quando selecionada, todos os dados do time e tipo da aba são exibidos.
3. As demais opções são as categorias cadastradas para o time Pre-Sales e o tipo da aba ativa (Tech ou Business).
4. Ao selecionar uma categoria específica:
   - O gráfico "Categories" exibe apenas a barra da categoria selecionada.
   - O gráfico "Items" exibe apenas os itens associados à categoria selecionada.
5. Ao trocar de aba (Tech ↔ Business), as opções do filtro são atualizadas para o tipo correspondente e o filtro retorna para "All".
6. O filtro afeta ambos os gráficos da aba simultaneamente.

## Critérios de Aceite

---
- [ ] O combobox "Category" exibe "All" como primeira e padrão opção.
- [ ] As demais opções listam as categorias do time Pre-Sales e tipo da aba ativa.
- [ ] Ao selecionar "All", os dois gráficos exibem dados de todas as categorias.
- [ ] Ao selecionar uma categoria específica, os dois gráficos são atualizados para exibir apenas os dados daquela categoria.
- [ ] Ao trocar de aba, o filtro retorna para "All" e as opções são atualizadas para o tipo da nova aba.
- [ ] O combobox exibe apenas categorias do time Pre-Sales (não categorias exclusivas de Post-Sales).

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Gráficos de Categories e Items (Tech e Business) implementados.
- [ ] Categorias Tech e Business com team "Pre-Sales" configuradas no banco.
- [ ] Comportamento do filtro por aba especificado.

## Definição de Finalizado (DoD)

---
- [ ] Combobox "Category" implementado com opções dinâmicas por aba.
- [ ] Gráficos atualizando corretamente ao selecionar filtro.
- [ ] Reset do filtro ao trocar de aba implementado.
- [ ] Testes cobrindo: seleção de "All", seleção de categoria específica, troca de aba com reset do filtro.

## Nota Técnica (se aplicável):

---
- O filtro pode ser implementado no frontend (filtrar os dados já carregados) ou via nova chamada ao backend com parâmetro `category_id`. Para grandes volumes, preferir a abordagem backend.
- O estado do filtro deve ser mantido por aba independentemente: o filtro da aba Tech não afeta a aba Business.

## Sugestão de BDD para Testes

---
**Cenário 1 — Filtro "All":**
- **Dado que** o filtro está selecionado como "All"
- **Quando** os gráficos são renderizados
- **Então** ambos os gráficos (Categories e Items) exibem dados de todas as categorias do time e tipo da aba

**Cenário 2 — Filtro por categoria específica:**
- **Dado que** o usuário seleciona a categoria "Cloud Fundamentals" no filtro
- **Quando** os gráficos são renderizados
- **Então** o gráfico "Categories" exibe apenas a barra de "Cloud Fundamentals" e o gráfico "Items" exibe apenas os itens dessa categoria

**Cenário 3 — Reset ao trocar de aba:**
- **Dado que** o usuário selecionou "Cloud Fundamentals" no filtro da aba Tech
- **Quando** clica na aba Business
- **Então** o filtro retorna para "All" e as opções exibem categorias Business do Pre-Sales
