# Feature Title

Post-Sales Dashboard

---

# Story Title

View the Tech Categories coverage bar chart for the Post-Sales team

---

## Visão do Usuário

---
- **COMO** usuário com team Post-Sales (qualquer perfil)
- **DESEJO** visualizar o gráfico de barras de cobertura por categoria na aba Tech do dashboard Post-Sales
- **PARA QUE** eu possa entender quais categorias de conhecimento técnico do time Post-Sales estão On Track, em Warning ou Critical

## Objetivo da História

---
Exibir o primeiro gráfico (Categories) da aba Tech do Dashboard Post-Sales: mesma estrutura do gráfico equivalente no Pre-Sales Dashboard, porém filtrando por time Post-Sales, usando os pesos Post-Sales das relações categoria-item e contabilizando usuários com `team = Post-Sales` e `type = Tech`.

## Contexto

---
O time Post-Sales tem necessidades de conhecimento técnico distintas do Pre-Sales — enquanto o Pre-Sales foca em demonstrações e provas de conceito, o Post-Sales foca em implementação, suporte e sucesso do cliente. O dashboard separado garante que a liderança analise a maturidade de cada time com os critérios corretos para cada contexto.

## Visão de Negócio

---
A visibilidade do estado de conhecimento técnico do time Post-Sales permite à liderança identificar lacunas que podem impactar a qualidade das implementações, o tempo de resolução de suporte e a satisfação do cliente, orientando ações de capacitação específicas.

## Métricas de Sucesso

---
- Gráfico carregado em < 3 segundos
- Dados refletindo as últimas avaliações Tech dos usuários Post-Sales tipo Tech

## Dependências

---
- Feature: Mapping Configuration — categorias Tech com team "Post-Sales" configuradas
- Feature: Rules Configuration — threshold Tech e health ranges configurados
- Feature: Knowledge Self-Assessment — avaliações Tech dos usuários Post-Sales tipo Tech salvas
- Feature: User Configuration — usuários com `team = Post-Sales` e `type = Tech` configurados

## Design

---
- Mesma estrutura visual do gráfico Tech Categories do Pre-Sales Dashboard
- Eixo Y: 0% a 100%, intervalos de 10
- Eixo X: categorias Tech com team "Post-Sales"
- Cor das barras: `#34A853` (On Track), `#FBBC04` (Warning), `#EA4335` (Critical)
- Tooltip: nome da categoria, % de cobertura, nível de saúde
- Seguindo as mesmas diretrizes do Design System
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
**Cálculo do valor da barra (% de cobertura da categoria):**
1. Para cada item da categoria:
   - Contar usuários com `team = Post-Sales` e `type = Tech` com nível Tech >= threshold Tech.
   - Dividir pelo total de usuários com `team = Post-Sales` e `type = Tech`.
2. Calcular a média das taxas de cobertura dos itens da categoria.

**Cálculo da cor:**
1. Para cada item, obter o **peso Post-Sales** da relação categoria-item (não o Pre-Sales).
2. Calcular a média dos pesos Post-Sales, arredondar para cima (ceiling).
3. Aplicar health ranges do peso médio: `#34A853`, `#FBBC04`, `#EA4335`.

## Critérios de Aceite

---
- [ ] O gráfico exibe uma barra por categoria Tech do time Post-Sales.
- [ ] Cálculo de cobertura usa usuários `team = Post-Sales`, `type = Tech` e threshold Tech.
- [ ] Cor baseada no peso **Post-Sales** dos itens (não Pre-Sales).
- [ ] Tooltip exibe: nome da categoria, % cobertura, nível de saúde.
- [ ] Somente usuários com team Post-Sales são contabilizados.
- [ ] Filtro por categoria afeta o gráfico.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Categorias Tech com team "Post-Sales" e pesos Post-Sales configurados.
- [ ] Threshold Tech e health ranges configurados.
- [ ] Avaliações Tech de usuários Post-Sales tipo Tech disponíveis.

## Definição de Finalizado (DoD)

---
- [ ] Gráfico "Categories" Tech Post-Sales implementado com pesos Post-Sales corretos.
- [ ] Testes unitários do cálculo e da lógica de cor com pesos Post-Sales.

## Nota Técnica (se aplicável):

---
- Reutilizar a lógica do Pre-Sales Dashboard, parametrizada por `team = 'post-sales'` e `weight_field = 'weight_postsales_id'`.
- O mesmo componente de gráfico pode ser usado para ambos os dashboards com as props corretas.

## Sugestão de BDD para Testes

---
**Cenário 1 — Exibição do gráfico Post-Sales Tech:**
- **Dado que** existem categorias Tech com team "Post-Sales" e avaliações Tech de usuários Post-Sales tipo Tech
- **Quando** o usuário acessa a aba Tech do Dashboard Post-Sales
- **Então** o gráfico "Categories" exibe barras calculadas com os dados Post-Sales

**Cenário 2 — Uso do peso Post-Sales:**
- **Dado que** um item tem peso Pre-Sales = 1 e peso Post-Sales = 3
- **Quando** o gráfico Post-Sales é calculado
- **Então** a cor da barra da categoria usa o peso Post-Sales = 3 (Mandatory), não o Pre-Sales = 1

**Cenário 3 — Isolamento do time:**
- **Dado que** o usuário tem `team = Post-Sales`
- **Quando** acessa o Dashboard Post-Sales
- **Então** os dados calculados refletem apenas as avaliações de usuários Post-Sales tipo Tech
