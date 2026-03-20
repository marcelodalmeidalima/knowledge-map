# Feature Title

Post-Sales Dashboard

---

# Story Title

View the Business Items coverage bar chart for the Post-Sales team

---

## Visão do Usuário

---
- **COMO** usuário com team Post-Sales (qualquer perfil)
- **DESEJO** visualizar o gráfico de barras de cobertura por item na aba Business do dashboard Post-Sales
- **PARA QUE** eu possa identificar quais itens específicos de conhecimento de negócio do time Post-Sales têm os maiores gaps

## Objetivo da História

---
Exibir o segundo gráfico (Items) da aba Business do Dashboard Post-Sales: análogo ao gráfico Business Items do Pre-Sales, com dados de usuários Post-Sales tipo Business, pesos Post-Sales e threshold Business.

## Contexto

---
A análise granular dos itens Business Post-Sales permite identificar competências específicas de sucesso do cliente com baixa cobertura, como "Executive Business Review", "Renewal Negotiation" ou "Health Score Management". Essas informações orientam ações de capacitação focadas.

## Visão de Negócio

---
Identificar gaps em itens Business específicos do time Post-Sales permite que a liderança priorize treinamentos com impacto direto em métricas de retenção e expansão de clientes, maximizando o retorno sobre o investimento em capacitação.

## Métricas de Sucesso

---
- Gráfico carregado em < 3 segundos
- Dados refletindo as últimas avaliações Business Post-Sales

## Dependências

---
- Feature: Mapping Configuration — itens Business em categorias Post-Sales com pesos Post-Sales
- Feature: Rules Configuration — threshold Business e health ranges
- Feature: Knowledge Self-Assessment — avaliações Business de usuários Post-Sales tipo Business

## Design

---
- Mesma estrutura do gráfico Business Items Pre-Sales, na aba Business do Dashboard Post-Sales
- Cor: `#34A853` (On Track), `#FBBC04` (Warning), `#EA4335` (Critical) — usando peso Post-Sales
- Tooltip: nome do item, % cobertura Business, nível de saúde
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
**Cálculo do valor da barra:**
1. Para o item: contar usuários com `team = Post-Sales` e `type = Business` com nível Business >= threshold Business.
2. Dividir pelo total de usuários `team = Post-Sales` e `type = Business`.

**Cálculo da cor:**
1. Usar o **peso Post-Sales** do item na relação categoria-item.
2. Aplicar health ranges: `#34A853`, `#FBBC04`, `#EA4335`.

## Critérios de Aceite

---
- [ ] O gráfico exibe uma barra por item Business das categorias com team "Post-Sales".
- [ ] Cálculo de cobertura usa usuários Post-Sales tipo Business e threshold Business.
- [ ] Cor baseada no peso Post-Sales do item.
- [ ] Tooltip exibe nome do item, % cobertura Business e nível de saúde.
- [ ] Filtro por categoria limita os itens exibidos.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Itens Business em categorias Post-Sales com pesos Post-Sales configurados.
- [ ] Threshold Business e health ranges configurados.
- [ ] Avaliações Business Post-Sales disponíveis para teste.

## Definição de Finalizado (DoD)

---
- [ ] Gráfico "Items" Business Post-Sales implementado com pesos Post-Sales.
- [ ] Testes unitários e de integração.

## Nota Técnica (se aplicável):

---
- Parametrizar `team = 'post-sales'`, `assessment_type = 'business'`, `threshold = business_coverage_threshold_id`, `weight_field = 'weight_postsales_id'`.

## Sugestão de BDD para Testes

---
**Cenário 1 — Exibição do gráfico:**
- **Dado que** existem itens Business em categorias Post-Sales com avaliações Business de usuários Post-Sales tipo Business
- **Quando** acessa a aba Business do Dashboard Post-Sales
- **Então** o gráfico "Items" exibe barras com valores e cores calculados com dados Business Post-Sales

**Cenário 2 — Peso Post-Sales na cor:**
- **Dado que** o item "Renewal Process" tem peso Post-Sales = 3 e 25% de cobertura Business
- **E** o range Critical para peso 3 é 0%-49%
- **Quando** o gráfico é renderizado
- **Então** a barra exibe `#EA4335`

**Cenário 3 — Filtro por categoria:**
- **Dado que** o filtro está em "Customer Success"
- **Quando** o gráfico é renderizado
- **Então** apenas os itens da categoria "Customer Success" são exibidos
