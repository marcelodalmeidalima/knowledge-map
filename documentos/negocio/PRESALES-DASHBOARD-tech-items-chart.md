# Feature Title

Pre-Sales Dashboard

---

# Story Title

View the Tech Items coverage bar chart for the Pre-Sales team

---

## Visão do Usuário

---
- **COMO** usuário com team Pre-Sales (qualquer perfil)
- **DESEJO** visualizar o gráfico de barras de cobertura por item na aba Tech do dashboard Pre-Sales
- **PARA QUE** eu possa identificar quais itens específicos de conhecimento técnico do time Pre-Sales têm os maiores gaps de cobertura

## Objetivo da História

---
Exibir o segundo gráfico (Items) da aba Tech do Dashboard Pre-Sales: um gráfico de barras onde cada barra representa um item Tech das categorias do time Pre-Sales, com altura proporcional ao percentual de cobertura individual do item e cor determinada pelo peso do item.

## Contexto

---
Enquanto o gráfico de categorias oferece visão macro, o gráfico de itens permite uma análise granular, identificando quais competências específicas têm os maiores gaps. Isso orienta ações mais precisas como escolha de tópicos de treinamento ou identificação de especialistas internos.

## Visão de Negócio

---
A granularidade do gráfico de itens permite que a liderança e o time identifiquem oportunidades específicas de desenvolvimento, como "apenas 20% do time Pre-Sales domina Kubernetes", orientando decisões de treinamento e alocação com precisão.

## Métricas de Sucesso

---
- Gráfico carregado em < 3 segundos
- Dados refletindo as últimas avaliações disponíveis

## Dependências

---
- Feature: Mapping Configuration — itens Tech associados a categorias com team "Pre-Sales" configurados
- Feature: Rules Configuration — threshold Tech de cobertura e health ranges por peso configurados
- Feature: Knowledge Self-Assessment — avaliações dos usuários Pre-Sales tipo Tech salvas
- US: View Tech Categories coverage chart Pre-Sales — mesmo contexto de dados, granularidade diferente

## Design

---
- Gráfico de barras verticais (Recharts)
- Eixo Y: percentual de 0% a 100%, intervalos de 10 em 10
- Eixo X: nomes dos itens Tech das categorias do time Pre-Sales
- Cor das barras: `#34A853` (On Track), `#FBBC04` (Warning), `#EA4335` (Critical) — baseada no peso do item na categoria Pre-Sales
- Tooltip ao hover: nome do item, categoria(s), % de cobertura, peso Pre-Sales, nível de saúde
- Mesmo padrão visual do gráfico de categorias (grid, eixos, tooltip)
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
**Cálculo do valor da barra (% de cobertura do item):**
1. Para o item em questão:
   - Contar quantos usuários com `team = Pre-Sales` e `type = Tech` selecionaram um nível de conhecimento Tech com ID >= threshold Tech configurado.
   - Dividir pelo total de usuários com `team = Pre-Sales` e `type = Tech`.
2. O valor da barra = taxa de cobertura do item (0% a 100%).

**Cálculo da cor da barra (nível de saúde):**
1. Obter o peso Pre-Sales do item na relação categoria-item.
2. Consultar os health ranges configurados para esse peso.
3. Comparar o valor da barra com os ranges:
   - `#34A853` se o valor está no range On Track do peso do item.
   - `#FBBC04` se o valor está no range Warning.
   - `#EA4335` se o valor está no range Critical.
4. Se um item aparece em múltiplas categorias com pesos diferentes, usar o peso da relação com a categoria que tem team "Pre-Sales" (se houver ambiguidade com múltiplas categorias Pre-Sales, discutir com PO).

## Critérios de Aceite

---
- [ ] O gráfico exibe uma barra para cada item Tech das categorias associadas ao time Pre-Sales.
- [ ] O valor de cada barra corresponde ao cálculo de cobertura individual do item.
- [ ] A cor de cada barra reflete o nível de saúde baseado no peso Pre-Sales do item e nos health ranges configurados.
- [ ] Tooltip ao hover exibe: nome do item, % de cobertura e nível de saúde.
- [ ] O gráfico considera apenas usuários com `team = Pre-Sales` e `type = Tech`.
- [ ] Filtro por categoria limita os itens exibidos às categorias selecionadas (ver US de filtro).

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Relações categoria-item com pesos Pre-Sales configurados.
- [ ] Health ranges e threshold Tech configurados.
- [ ] Avaliações de usuários Pre-Sales tipo Tech disponíveis (ambiente de teste).
- [ ] Lógica de cálculo e regra de desambiguação de peso validadas pelo PO.

## Definição de Finalizado (DoD)

---
- [ ] Gráfico "Items" Tech Pre-Sales implementado com cálculo correto.
- [ ] Coloração por nível de saúde baseada no peso do item implementada.
- [ ] Tooltip implementado.
- [ ] Testes unitários do cálculo de cobertura por item e da lógica de cor.

## Nota Técnica (se aplicável):

---
- O backend deve retornar: `{ item_name, category_name, coverage_percent, weight_presales, health_level, color }`.
- Para itens em múltiplas categorias Pre-Sales, avaliar se devem aparecer múltiplas vezes (uma por categoria) ou uma vez com peso consolidado.
- O filtro de categoria deve ser aplicado na query para limitar os itens retornados.

## Sugestão de BDD para Testes

---
**Cenário 1 — Exibição do gráfico de itens:**
- **Dado que** existem itens Tech em categorias Pre-Sales e avaliações de usuários Pre-Sales tipo Tech
- **Quando** o usuário acessa a aba Tech do Dashboard Pre-Sales
- **Então** o gráfico "Items" exibe uma barra por item com valor e cor corretos

**Cenário 2 — Cor Warning por peso:**
- **Dado que** o item "Terraform" tem peso Pre-Sales = 2 (Important) e 50% de cobertura
- **E** o range Warning para peso 2 é 40%-59%
- **Quando** o gráfico é renderizado
- **Então** a barra do item "Terraform" exibe a cor `#FBBC04`

**Cenário 3 — Filtro por categoria afeta itens exibidos:**
- **Dado que** o filtro de categoria está selecionado como "Cloud Fundamentals"
- **Quando** o gráfico é renderizado
- **Então** apenas os itens da categoria "Cloud Fundamentals" são exibidos
