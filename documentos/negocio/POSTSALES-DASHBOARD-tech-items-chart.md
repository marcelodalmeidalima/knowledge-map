# Feature Title

Post-Sales Dashboard

---

# Story Title

View the Tech Items coverage bar chart for the Post-Sales team

---

## Visão do Usuário

---
- **COMO** usuário com team Post-Sales (qualquer perfil)
- **DESEJO** visualizar o gráfico de barras de cobertura por item na aba Tech do dashboard Post-Sales
- **PARA QUE** eu possa identificar quais itens específicos de conhecimento técnico do time Post-Sales têm os maiores gaps

## Objetivo da História

---
Exibir o segundo gráfico (Items) da aba Tech do Dashboard Post-Sales: análogo ao gráfico Tech Items do Pre-Sales, porém filtrando por usuários Post-Sales tipo Tech e usando os pesos Post-Sales de cada item.

## Contexto

---
O gráfico de itens Tech Post-Sales permite análise granular das competências técnicas específicas do time de implementação e suporte. Lacunas em itens como "Troubleshooting" ou "API Integration" têm impacto direto na qualidade do serviço entregue ao cliente.

## Visão de Negócio

---
Identificar itens técnicos específicos com baixa cobertura no time Post-Sales permite ações precisas de capacitação, melhorando métricas como tempo médio de resolução (MTTR) e satisfação do cliente (CSAT/NPS).

## Métricas de Sucesso

---
- Gráfico carregado em < 3 segundos
- Dados refletindo as últimas avaliações Tech Post-Sales

## Dependências

---
- Feature: Mapping Configuration — itens Tech em categorias com team "Post-Sales" e pesos Post-Sales
- Feature: Rules Configuration — threshold Tech e health ranges
- Feature: Knowledge Self-Assessment — avaliações Tech de usuários Post-Sales tipo Tech

## Design

---
- Mesma estrutura do gráfico Tech Items Pre-Sales, na aba Tech do Dashboard Post-Sales
- Cor: `#34A853` (On Track), `#FBBC04` (Warning), `#EA4335` (Critical) — usando peso Post-Sales
- Tooltip: nome do item, % cobertura, nível de saúde
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
**Cálculo do valor da barra:**
1. Para o item: contar usuários com `team = Post-Sales` e `type = Tech` com nível Tech >= threshold Tech.
2. Dividir pelo total de usuários com `team = Post-Sales` e `type = Tech`.

**Cálculo da cor:**
1. Usar o **peso Post-Sales** do item na relação categoria-item.
2. Aplicar health ranges do peso: `#34A853`, `#FBBC04`, `#EA4335`.

## Critérios de Aceite

---
- [ ] O gráfico exibe uma barra por item Tech das categorias com team "Post-Sales".
- [ ] Cálculo de cobertura usa usuários Post-Sales tipo Tech.
- [ ] Cor baseada no peso Post-Sales do item.
- [ ] Tooltip exibe nome do item, % cobertura e nível de saúde.
- [ ] Filtro por categoria limita os itens exibidos.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Relações categoria-item com pesos Post-Sales configurados para categorias Tech Post-Sales.
- [ ] Threshold Tech e health ranges configurados.
- [ ] Avaliações disponíveis para teste.

## Definição de Finalizado (DoD)

---
- [ ] Gráfico "Items" Tech Post-Sales implementado com pesos Post-Sales.
- [ ] Testes unitários do cálculo e lógica de cor.

## Nota Técnica (se aplicável):

---
- Reutilizar lógica do Pre-Sales Items parametrizada por `team = 'post-sales'` e `weight_field = 'weight_postsales_id'`.

## Sugestão de BDD para Testes

---
**Cenário 1 — Exibição do gráfico:**
- **Dado que** existem itens Tech em categorias Post-Sales com avaliações de usuários Post-Sales tipo Tech
- **Quando** acessa a aba Tech do Dashboard Post-Sales
- **Então** o gráfico "Items" exibe barras com valores e cores calculados com pesos Post-Sales

**Cenário 2 — Peso Post-Sales diferente do Pre-Sales:**
- **Dado que** o item "CI/CD Pipeline" tem peso Pre-Sales = 1 e peso Post-Sales = 3
- **Quando** o gráfico Post-Sales Items é renderizado
- **Então** a cor usa o peso Post-Sales = 3 (Mandatory), refletindo maior importância para o time Post-Sales

**Cenário 3 — Filtro por categoria:**
- **Dado que** o filtro está em "DevOps Practices"
- **Quando** o gráfico é renderizado
- **Então** apenas os itens da categoria "DevOps Practices" são exibidos
