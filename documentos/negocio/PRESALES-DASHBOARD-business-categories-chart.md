# Feature Title

Pre-Sales Dashboard

---

# Story Title

View the Business Categories coverage bar chart for the Pre-Sales team

---

## Visão do Usuário

---
- **COMO** usuário com team Pre-Sales (qualquer perfil)
- **DESEJO** visualizar o gráfico de barras de cobertura por categoria na aba Business do dashboard Pre-Sales
- **PARA QUE** eu possa entender rapidamente quais categorias de conhecimento de negócio do time Pre-Sales estão On Track, em Warning ou Critical

## Objetivo da História

---
Exibir o primeiro gráfico (Categories) da aba Business do Dashboard Pre-Sales: análogo ao gráfico Tech de categorias, porém considerando categorias do tipo Business, usuários tipo Business do time Pre-Sales, e o threshold de cobertura Business configurado nas regras.

## Contexto

---
O dashboard Business oferece uma perspectiva complementar ao dashboard Tech, focada nas competências comerciais e de negócio do time Pre-Sales. A liderança precisa de visibilidade sobre ambas as dimensões para ter uma visão completa da maturidade do time.

## Visão de Negócio

---
A cobertura de conhecimento Business é especialmente crítica para o time Pre-Sales, cujo sucesso depende da capacidade de compreender e articular o valor do produto para diferentes perfis de clientes. O gráfico por categorias Business permite identificar lacunas em áreas como "Customer Discovery", "Competitive Intelligence" ou "Value Selling".

## Métricas de Sucesso

---
- Gráfico carregado em < 3 segundos
- Dados refletindo as últimas avaliações Business disponíveis dos usuários Pre-Sales tipo Business

## Dependências

---
- Feature: Mapping Configuration — categorias Business com team "Pre-Sales" configuradas
- Feature: Rules Configuration — threshold Business de cobertura e health ranges por peso configurados
- Feature: Knowledge Self-Assessment — avaliações Business dos usuários Pre-Sales tipo Business salvas

## Design

---
- Mesma estrutura visual do gráfico Tech Categories, posicionado na aba Business
- Eixo Y: 0% a 100%, intervalos de 10
- Eixo X: nomes das categorias Business associadas ao time Pre-Sales
- Cor das barras: `#34A853` (On Track), `#FBBC04` (Warning), `#EA4335` (Critical)
- Tooltip ao hover: nome da categoria, % de cobertura, nível de saúde
- Seguindo as mesmas diretrizes do Design System aplicadas ao gráfico Tech
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
**Cálculo do valor da barra (% de cobertura da categoria Business):**
1. Para cada item da categoria:
   - Contar usuários com `team = Pre-Sales` e `type = Business` cujo nível de conhecimento Business para o item tem ID >= threshold Business configurado.
   - Dividir pelo total de usuários com `team = Pre-Sales` e `type = Business`.
   - Resultado: taxa de cobertura Business do item.
2. Calcular a média das taxas de cobertura Business de todos os itens da categoria.
3. O valor da barra = média das taxas.

**Cálculo da cor da barra:**
1. Para cada item da categoria, obter o peso Pre-Sales da relação categoria-item.
2. Calcular a média dos pesos dos itens da categoria, arredondar para cima (ceiling).
3. Aplicar os health ranges configurados para o peso médio:
   - `#34A853` para On Track, `#FBBC04` para Warning, `#EA4335` para Critical.

## Critérios de Aceite

---
- [ ] A aba Business exibe o gráfico "Categories" com uma barra por categoria Business do time Pre-Sales.
- [ ] Os valores e cores das barras são calculados corretamente com base nos dados Business (threshold Business, usuários tipo Business, avaliações Business).
- [ ] Tooltip exibe: nome da categoria, % de cobertura e nível de saúde.
- [ ] O gráfico considera apenas usuários `team = Pre-Sales` e `type = Business`.
- [ ] Filtro por categoria afeta o gráfico.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Categorias Business com team "Pre-Sales" configuradas.
- [ ] Threshold Business e health ranges configurados.
- [ ] Avaliações Business de usuários Pre-Sales tipo Business disponíveis.

## Definição de Finalizado (DoD)

---
- [ ] Gráfico "Categories" Business Pre-Sales implementado com cálculos corretos.
- [ ] Coloração por nível de saúde implementada.
- [ ] Testes unitários do cálculo Business e da lógica de cor.

## Nota Técnica (se aplicável):

---
- Reutilizar a mesma lógica de cálculo do gráfico Tech Categories, parametrizada por `assessment_type` ('tech' | 'business') e `threshold_id` (tech ou business conforme o tipo).
- O backend deve aceitar parâmetros `{ team, assessment_type }` para retornar os dados corretos para cada combinação de aba e dashboard.

## Sugestão de BDD para Testes

---
**Cenário 1 — Exibição do gráfico Business:**
- **Dado que** existem categorias Business com team "Pre-Sales" e avaliações Business de usuários Pre-Sales tipo Business
- **Quando** o usuário acessa a aba Business do Dashboard Pre-Sales
- **Então** o gráfico "Categories" exibe barras com valores e cores corretos para as categorias Business

**Cenário 2 — Independência de dados Tech e Business:**
- **Dado que** um usuário tem avaliação Tech alta e avaliação Business baixa para o mesmo item
- **Quando** os gráficos Tech e Business são renderizados
- **Então** os valores das barras refletem corretamente cada dimensão de forma independente

**Cenário 3 — Cor Warning Business:**
- **Dado que** uma categoria Business tem peso médio 2 e 45% de cobertura Business
- **E** o range Warning para peso 2 é 40%-59%
- **Quando** o gráfico é renderizado
- **Então** a barra exibe a cor `#FBBC04`
