# Feature Title

Post-Sales Dashboard

---

# Story Title

Filter the Post-Sales dashboard by category

---

## Visão do Usuário

---
- **COMO** usuário com team Post-Sales (qualquer perfil)
- **DESEJO** filtrar os gráficos do dashboard Post-Sales por uma categoria específica
- **PARA QUE** eu possa analisar em detalhe os dados de cobertura de uma única categoria do time Post-Sales sem o ruído das demais

## Objetivo da História

---
Implementar o filtro de categoria no Dashboard Post-Sales: mesma funcionalidade do filtro do Pre-Sales Dashboard, porém listando e filtrando as categorias do time Post-Sales (Tech na aba Tech, Business na aba Business).

## Contexto

---
O filtro de categoria no Dashboard Post-Sales segue exatamente a mesma lógica do Pre-Sales, com a diferença de que as opções do combobox refletem as categorias do time Post-Sales. Isso permite análises focadas durante reuniões de acompanhamento ou revisões de performance do time.

## Visão de Negócio

---
O filtro torna o dashboard Post-Sales mais acionável em contextos específicos — por exemplo, ao revisar o desempenho de uma área de competência específica durante uma squad review ou ao preparar um plano de capacitação direcionado.

## Métricas de Sucesso

---
- Gráficos atualizados em < 1 segundo após seleção do filtro
- Opções do combobox refletindo apenas categorias do time Post-Sales

## Dependências

---
- US: View Tech/Business Categories/Items charts (Feature: Post-Sales Dashboard)
- Feature: Mapping Configuration — categorias Post-Sales configuradas

## Design

---
- Mesmo componente de combobox do Pre-Sales Dashboard, na tela do Dashboard Post-Sales
- Label: "Category"
- Primeira opção: "All"
- Demais opções: categorias do time Post-Sales e tipo da aba ativa (Tech ou Business)
- Seguindo Design System: mesma linguagem visual do filtro Pre-Sales (`--color-bg-input`, `radius-sm`, `text-base`)
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. O filtro "Category" é um combobox de seleção única.
2. A primeira opção é sempre "All".
3. As demais opções listam as categorias do time **Post-Sales** e do tipo da aba ativa (Tech ou Business).
4. Ao selecionar uma categoria:
   - O gráfico "Categories" exibe apenas a barra da categoria selecionada.
   - O gráfico "Items" exibe apenas os itens da categoria selecionada.
5. Ao trocar de aba (Tech ↔ Business), o filtro retorna para "All" e as opções são atualizadas para o tipo da nova aba.
6. O combobox exibe apenas categorias Post-Sales — não categorias exclusivas de Pre-Sales.

## Critérios de Aceite

---
- [ ] O combobox "Category" exibe "All" como opção padrão.
- [ ] As demais opções listam as categorias do time Post-Sales e tipo da aba ativa.
- [ ] Ao selecionar "All", os dois gráficos exibem dados de todas as categorias Post-Sales.
- [ ] Ao selecionar uma categoria específica, ambos os gráficos são atualizados.
- [ ] Ao trocar de aba, o filtro retorna para "All" e as opções se atualizam.
- [ ] Categorias exclusivas de Pre-Sales não aparecem nas opções.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Gráficos de Categories e Items (Tech e Business) do Dashboard Post-Sales implementados.
- [ ] Categorias Tech e Business com team "Post-Sales" configuradas.

## Definição de Finalizado (DoD)

---
- [ ] Combobox "Category" implementado com opções Post-Sales dinâmicas por aba.
- [ ] Gráficos atualizando corretamente ao selecionar filtro.
- [ ] Testes cobrindo: seleção de "All", categoria específica, troca de aba com reset e ausência de categorias Pre-Sales.

## Nota Técnica (se aplicável):

---
- Reutilizar o mesmo componente de filtro do Pre-Sales Dashboard, parametrizado por `team = 'post-sales'`.
- O estado do filtro é independente entre os dashboards Pre-Sales e Post-Sales.

## Sugestão de BDD para Testes

---
**Cenário 1 — Filtro "All" Post-Sales:**
- **Dado que** o filtro está em "All"
- **Quando** os gráficos do Dashboard Post-Sales são renderizados
- **Então** ambos os gráficos exibem dados de todas as categorias Post-Sales da aba ativa

**Cenário 2 — Filtro por categoria Post-Sales:**
- **Dado que** o usuário seleciona "Implementation Practices" no filtro
- **Quando** os gráficos são renderizados
- **Então** apenas os dados de "Implementation Practices" são exibidos

**Cenário 3 — Categorias Pre-Sales não exibidas:**
- **Dado que** existe a categoria "Prospecting" exclusiva de Pre-Sales
- **Quando** o usuário abre o combobox do Dashboard Post-Sales
- **Então** "Prospecting" não aparece nas opções do filtro

**Cenário 4 — Reset ao trocar de aba:**
- **Dado que** o filtro está em "DevOps Practices" na aba Tech
- **Quando** o usuário clica na aba Business
- **Então** o filtro retorna para "All" com opções Business Post-Sales
