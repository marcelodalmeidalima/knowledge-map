# Feature Title

Post-Sales Dashboard

---

# Story Title

View the Business Categories coverage bar chart for the Post-Sales team

---

## Visão do Usuário

---
- **COMO** usuário com team Post-Sales (qualquer perfil)
- **DESEJO** visualizar o gráfico de barras de cobertura por categoria na aba Business do dashboard Post-Sales
- **PARA QUE** eu possa entender quais categorias de conhecimento de negócio do time Post-Sales estão On Track, em Warning ou Critical

## Objetivo da História

---
Exibir o primeiro gráfico (Categories) da aba Business do Dashboard Post-Sales: análogo ao gráfico Business Categories do Pre-Sales, porém filtrando por usuários Post-Sales tipo Business, usando pesos Post-Sales e threshold Business.

## Contexto

---
O time Post-Sales tem necessidades de conhecimento de negócio focadas em retenção, expansão e sucesso do cliente. Categorias como "Customer Success Management", "Upsell/Cross-sell" e "Escalation Handling" são prioritárias para esse time. O dashboard Business Post-Sales permite avaliar a maturidade nessas áreas.

## Visão de Negócio

---
A cobertura de conhecimento Business do time Post-Sales impacta diretamente métricas como churn rate, NRR (Net Revenue Retention) e NPS. Identificar lacunas em categorias Business críticas permite que a liderança tome ações preventivas antes que esses gaps impactem os resultados de negócio.

## Métricas de Sucesso

---
- Gráfico carregado em < 3 segundos
- Dados refletindo as últimas avaliações Business dos usuários Post-Sales tipo Business

## Dependências

---
- Feature: Mapping Configuration — categorias Business com team "Post-Sales" configuradas
- Feature: Rules Configuration — threshold Business e health ranges configurados
- Feature: Knowledge Self-Assessment — avaliações Business de usuários Post-Sales tipo Business

## Design

---
- Mesma estrutura do gráfico Business Categories Pre-Sales, na aba Business do Dashboard Post-Sales
- Eixo Y: 0% a 100%, intervalos de 10
- Eixo X: categorias Business com team "Post-Sales"
- Cor: `#34A853` (On Track), `#FBBC04` (Warning), `#EA4335` (Critical) — usando pesos Post-Sales
- Tooltip: nome da categoria, % cobertura Business, nível de saúde
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
**Cálculo do valor da barra:**
1. Para cada item da categoria: contar usuários com `team = Post-Sales` e `type = Business` com nível Business >= threshold Business; dividir pelo total Post-Sales tipo Business.
2. Média das taxas de cobertura dos itens = valor da barra.

**Cálculo da cor:**
1. Média dos pesos **Post-Sales** dos itens da categoria, arredondar para cima.
2. Aplicar health ranges: `#34A853`, `#FBBC04`, `#EA4335`.

## Critérios de Aceite

---
- [ ] O gráfico exibe uma barra por categoria Business do time Post-Sales.
- [ ] Cálculo usa usuários `team = Post-Sales`, `type = Business` e threshold Business.
- [ ] Cor usa peso Post-Sales dos itens.
- [ ] Tooltip exibe nome, % cobertura Business e nível de saúde.
- [ ] Filtro por categoria afeta o gráfico.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Categorias Business com team "Post-Sales" e pesos Post-Sales configurados.
- [ ] Threshold Business e health ranges configurados.
- [ ] Avaliações Business de usuários Post-Sales disponíveis para teste.

## Definição de Finalizado (DoD)

---
- [ ] Gráfico "Categories" Business Post-Sales implementado.
- [ ] Testes unitários do cálculo Business com pesos Post-Sales.

## Nota Técnica (se aplicável):

---
- Parametrizar `team = 'post-sales'`, `assessment_type = 'business'`, `threshold = business_coverage_threshold_id`, `weight_field = 'weight_postsales_id'`.

## Sugestão de BDD para Testes

---
**Cenário 1 — Exibição do gráfico Business Post-Sales:**
- **Dado que** existem categorias Business com team "Post-Sales" e avaliações Business de usuários Post-Sales tipo Business
- **Quando** o usuário acessa a aba Business do Dashboard Post-Sales
- **Então** o gráfico "Categories" exibe barras calculadas com dados Business Post-Sales

**Cenário 2 — Independência de dados Pre-Sales:**
- **Dado que** um usuário Pre-Sales avaliou uma categoria Business
- **Quando** o Dashboard Post-Sales é calculado
- **Então** as avaliações do usuário Pre-Sales não são incluídas nos cálculos

**Cenário 3 — Cor On Track Business Post-Sales:**
- **Dado que** uma categoria Business tem peso médio Post-Sales = 2 e 65% de cobertura Business
- **E** o range On Track para peso 2 é 60%-100%
- **Quando** o gráfico é renderizado
- **Então** a barra exibe `#34A853`
