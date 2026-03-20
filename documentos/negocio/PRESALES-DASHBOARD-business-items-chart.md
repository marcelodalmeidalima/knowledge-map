# Feature Title

Pre-Sales Dashboard

---

# Story Title

View the Business Items coverage bar chart for the Pre-Sales team

---

## Visão do Usuário

---
- **COMO** usuário com team Pre-Sales (qualquer perfil)
- **DESEJO** visualizar o gráfico de barras de cobertura por item na aba Business do dashboard Pre-Sales
- **PARA QUE** eu possa identificar quais itens específicos de conhecimento de negócio do time Pre-Sales têm os maiores gaps de cobertura

## Objetivo da História

---
Exibir o segundo gráfico (Items) da aba Business do Dashboard Pre-Sales: análogo ao gráfico Tech de itens, porém considerando itens de categorias Business, avaliações Business dos usuários tipo Business do time Pre-Sales e o threshold Business.

## Contexto

---
O gráfico de itens Business permite à liderança identificar com precisão quais competências comerciais específicas têm lacunas no time Pre-Sales — por exemplo, "apenas 15% do time sabe apresentar o produto para C-level" — orientando ações pontuais de desenvolvimento.

## Visão de Negócio

---
A análise granular por item Business é especialmente valiosa para times de Pre-Sales, onde competências como "competitive differentiation" ou "ROI calculation" podem ser determinantes para o sucesso em vendas. Identificar gaps nesses itens específicos permite ações direcionadas e mensuráveis.

## Métricas de Sucesso

---
- Gráfico carregado em < 3 segundos
- Dados refletindo as últimas avaliações Business dos usuários Pre-Sales tipo Business

## Dependências

---
- Feature: Mapping Configuration — itens Business em categorias com team "Pre-Sales"
- Feature: Rules Configuration — threshold Business e health ranges configurados
- Feature: Knowledge Self-Assessment — avaliações Business dos usuários Pre-Sales tipo Business

## Design

---
- Mesma estrutura visual do gráfico Tech Items, na aba Business
- Eixo Y: 0% a 100%, intervalos de 10
- Eixo X: nomes dos itens Business das categorias Pre-Sales
- Cor das barras: `#34A853` (On Track), `#FBBC04` (Warning), `#EA4335` (Critical) — baseada no peso Pre-Sales do item
- Tooltip: nome do item, % de cobertura Business, nível de saúde
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
**Cálculo do valor da barra (% de cobertura do item Business):**
1. Para o item em questão:
   - Contar usuários com `team = Pre-Sales` e `type = Business` cujo nível de conhecimento Business para o item tem ID >= threshold Business configurado.
   - Dividir pelo total de usuários com `team = Pre-Sales` e `type = Business`.
2. O valor da barra = taxa de cobertura Business do item (0% a 100%).

**Cálculo da cor:**
1. Obter o peso Pre-Sales do item na relação categoria-item.
2. Consultar os health ranges para esse peso.
3. `#34A853` (On Track), `#FBBC04` (Warning), `#EA4335` (Critical).

## Critérios de Aceite

---
- [ ] O gráfico exibe uma barra por item Business das categorias Pre-Sales.
- [ ] O valor de cada barra corresponde ao cálculo de cobertura Business individual do item.
- [ ] A cor reflete o nível de saúde baseado no peso Pre-Sales do item.
- [ ] Tooltip exibe: nome do item, % de cobertura Business e nível de saúde.
- [ ] Considera apenas usuários `team = Pre-Sales` e `type = Business`.
- [ ] Filtro por categoria limita os itens exibidos.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Relações categoria-item com pesos Pre-Sales e categorias Business configurados.
- [ ] Threshold Business e health ranges configurados.
- [ ] Avaliações Business disponíveis no ambiente de teste.

## Definição de Finalizado (DoD)

---
- [ ] Gráfico "Items" Business Pre-Sales implementado com cálculo correto.
- [ ] Coloração por nível de saúde implementada.
- [ ] Testes unitários e de integração.

## Nota Técnica (se aplicável):

---
- Reutilizar a lógica do gráfico Tech Items parametrizada por `assessment_type = 'business'` e `threshold = business_coverage_threshold_id`.

## Sugestão de BDD para Testes

---
**Cenário 1 — Exibição do gráfico Business Items:**
- **Dado que** existem itens Business em categorias Pre-Sales com avaliações Business de usuários Pre-Sales tipo Business
- **Quando** o usuário acessa a aba Business do Dashboard Pre-Sales
- **Então** o gráfico "Items" exibe barras com valores Business corretos

**Cenário 2 — Cor Critical Business:**
- **Dado que** o item "Competitive Analysis" tem peso Pre-Sales = 3 (Mandatory) e 20% de cobertura Business
- **E** o range Critical para peso 3 é 0%-49%
- **Quando** o gráfico é renderizado
- **Então** a barra exibe a cor `#EA4335`

**Cenário 3 — Filtro por categoria:**
- **Dado que** o filtro está em "Sales Methodology"
- **Quando** o gráfico é renderizado
- **Então** apenas os itens da categoria "Sales Methodology" são exibidos
