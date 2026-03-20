# Feature Title

Pre-Sales Dashboard

---

# Story Title

View the Tech Categories coverage bar chart for the Pre-Sales team

---

## Visão do Usuário

---
- **COMO** usuário com team Pre-Sales (qualquer perfil)
- **DESEJO** visualizar o gráfico de barras de cobertura por categoria na aba Tech do dashboard Pre-Sales
- **PARA QUE** eu possa entender rapidamente quais categorias de conhecimento técnico do time Pre-Sales estão On Track, em Warning ou Critical

## Objetivo da História

---
Exibir o primeiro gráfico (Categories) da aba Tech do Dashboard Pre-Sales: um gráfico de barras onde cada barra representa uma categoria Tech do time Pre-Sales, com altura proporcional ao percentual de cobertura e cor determinada pelo nível de saúde (On Track, Warning, Critical) calculado com base no peso médio da categoria.

## Contexto

---
O dashboard é o instrumento de análise da liderança e do time para entender o estado de maturidade de conhecimento da equipe. O gráfico de categorias oferece uma visão macro, permitindo identificar rapidamente quais áreas de competência têm lacunas críticas sem precisar analisar item a item.

## Visão de Negócio

---
A visão por categorias permite à liderança priorizar ações de desenvolvimento de competências de forma estratégica, direcionando treinamentos e alocações para as áreas com maior impacto no gap de cobertura do time Pre-Sales.

## Métricas de Sucesso

---
- Gráfico carregado em < 3 segundos
- Dados do gráfico sempre atualizados em relação às últimas avaliações dos usuários

## Dependências

---
- Feature: Mapping Configuration — categorias Tech com team "Pre-Sales" configuradas
- Feature: Rules Configuration — threshold Tech de cobertura e health ranges por peso configurados
- Feature: Knowledge Self-Assessment — avaliações dos usuários Pre-Sales tipo Tech salvas
- Feature: User Configuration — usuários com team "Pre-Sales" e type "Tech" configurados

## Design

---
- Gráfico de barras verticais (Recharts, padrão shadcn/ui charts)
- Eixo Y: percentual de 0% a 100%, intervalos de 10 em 10
- Eixo X: nomes das categorias Tech associadas ao time Pre-Sales
- Cor das barras conforme nível de saúde: `#34A853` (On Track), `#FBBC04` (Warning), `#EA4335` (Critical)
- Tooltip ao hover exibindo: nome da categoria, % de cobertura e nível de saúde
- Grid horizontal suave com cor `--color-border`
- Eixos em `text-xs`, `--color-text-secondary`
- Tooltip com fundo `--color-bg-card`, `shadow-md`, `radius-md`
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
**Cálculo do valor da barra (% de cobertura da categoria):**
1. Para cada item associado à categoria:
   - Contar quantos usuários com `team = Pre-Sales` e `type = Tech` selecionaram um nível de conhecimento Tech com ID >= threshold Tech configurado (numerador).
   - Dividir pelo total de usuários com `team = Pre-Sales` e `type = Tech` (denominador).
   - Resultado: taxa de cobertura do item (0% a 100%).
2. Calcular a média das taxas de cobertura de todos os itens da categoria.
3. O valor da barra = média das taxas de cobertura dos itens da categoria.

**Cálculo da cor da barra (nível de saúde):**
1. Para cada item da categoria, obter o peso Pre-Sales da relação categoria-item.
2. Calcular a média dos pesos dos itens da categoria (IDs numéricos: 0, 1, 2, 3).
3. Arredondar para cima (ceiling).
4. Consultar os health ranges configurados para o peso médio obtido.
5. Comparar o valor da barra com os ranges:
   - `#34A853` se o valor está no range On Track do peso médio.
   - `#FBBC04` se o valor está no range Warning do peso médio.
   - `#EA4335` se o valor está no range Critical do peso médio.
6. Itens com peso 0 (Not applicable) são excluídos do cálculo de média de pesos.

## Critérios de Aceite

---
- [ ] O gráfico exibe uma barra para cada categoria Tech associada ao time Pre-Sales.
- [ ] O valor de cada barra corresponde ao cálculo especificado (média de cobertura dos itens da categoria).
- [ ] A cor de cada barra reflete corretamente o nível de saúde baseado no peso médio da categoria e nos health ranges configurados.
- [ ] Tooltip ao hover exibe: nome da categoria, % de cobertura e nível de saúde.
- [ ] O gráfico considera apenas usuários com `team = Pre-Sales` e `type = Tech` nos cálculos.
- [ ] Filtro por categoria afeta o gráfico (ver US de filtro).

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Categorias e itens Tech com team "Pre-Sales" configurados.
- [ ] Health ranges e threshold Tech configurados com seeds padrão.
- [ ] Usuários Pre-Sales tipo Tech com avaliações salvas (ambiente de teste).
- [ ] Lógica de cálculo documentada e validada pelo PO.

## Definição de Finalizado (DoD)

---
- [ ] Gráfico de barras "Categories" Tech Pre-Sales implementado com cálculo correto.
- [ ] Coloração por nível de saúde implementada.
- [ ] Tooltip implementado.
- [ ] Testes unitários do cálculo de cobertura e da lógica de cor.
- [ ] Testes de integração com dados reais do banco.

## Nota Técnica (se aplicável):

---
- Implementar o cálculo no backend via query otimizada, retornando ao frontend o array de `{ category_name, coverage_percent, health_level, color }`.
- O ceiling da média de pesos deve ser tratado com atenção: média 1.0 → peso 1, média 1.1 → peso 2.
- Itens com peso 0 (Not applicable) não entram no cálculo de média de pesos para a cor, mas entram no cálculo de cobertura com seu próprio peso → confirmar com PO se peso 0 também deve ser excluído do cálculo de cobertura.

## Sugestão de BDD para Testes

---
**Cenário 1 — Exibição do gráfico:**
- **Dado que** existem categorias Tech com team "Pre-Sales" e avaliações de usuários Pre-Sales tipo Tech
- **Quando** o usuário acessa a aba Tech do Dashboard Pre-Sales
- **Então** o gráfico "Categories" exibe uma barra por categoria com valor e cor corretos

**Cenário 2 — Cor On Track:**
- **Dado que** uma categoria tem peso médio 2 (Important) e 70% de cobertura
- **E** o range On Track para peso 2 é 60%-100%
- **Quando** o gráfico é renderizado
- **Então** a barra dessa categoria exibe a cor `#34A853`

**Cenário 3 — Cor Critical:**
- **Dado que** uma categoria tem peso médio 3 (Mandatory) e 30% de cobertura
- **E** o range Critical para peso 3 é 0%-49%
- **Quando** o gráfico é renderizado
- **Então** a barra dessa categoria exibe a cor `#EA4335`
