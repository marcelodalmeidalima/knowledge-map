# Feature Title

Knowledge Self-Assessment

---

# Story Title

View my Business knowledge items for self-assessment according to my team

---

## Visão do Usuário

---
- **COMO** usuário autenticado com time e tipo Business atribuídos
- **DESEJO** visualizar a lista de itens de conhecimento Business associados ao meu time, organizados por categoria
- **PARA QUE** eu possa identificar todos os itens que preciso avaliar na dimensão de negócio

## Objetivo da História

---
Exibir ao usuário, na aba Business da tela de self-assessment do seu time, todos os itens de conhecimento Business organizados por categoria, com o estado atual de suas respostas exibido quando já houver avaliação prévia.

## Contexto

---
O self-assessment Business segue a mesma estrutura do Tech, porém exibe itens de categorias do tipo Business e utiliza as opções de nível de conhecimento Business configuradas na tela Rules Configuration. Usuários podem ter ambos os tipos atribuídos (Tech e Business) e precisam avaliar as duas dimensões de forma independente.

## Visão de Negócio

---
A avaliação Business permite que a liderança mapeie a capacidade comercial e de negócio do time, identificando gaps em competências como apresentação de soluções, conhecimento do mercado e habilidades de negociação, complementando a visão técnica do dashboard.

## Métricas de Sucesso

---
- 100% dos itens Business associados ao time do usuário exibidos na lista
- Nível de conhecimento Business já salvo exibido corretamente ao recarregar a tela

## Dependências

---
- Feature: Mapping Configuration — categorias e itens Business com team scope configurado precisam existir
- US-03 (Feature: Authentication) — acesso à aba filtrado por team e type do usuário
- Feature: Rules Configuration — opções de nível de conhecimento Business configuradas

## Design

---
- Aba Business na mesma tela de Self-Assessment, paralela à aba Tech
- Mesma estrutura visual da aba Tech: categorias como seções, itens como linhas dentro de cada seção
- Selector de nível de conhecimento populado com as opções Business configuradas na tela Rules Configuration
- Seguindo Design System: mesma estrutura visual da aba Tech; separação visual clara entre as duas abas via tabs component
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. Somente itens pertencentes a categorias com tipo "Business" e team incluindo o time do usuário são exibidos.
2. Os itens são agrupados por categoria, com o nome da categoria como título de seção.
3. As opções de nível de conhecimento exibidas são as da lista Business (configuradas separadamente da lista Tech).
4. Para cada item, o nível de conhecimento Business já salvo pelo usuário é exibido como valor pré-selecionado.
5. O usuário vê apenas os itens do seu time.
6. Usuário sem `type` Business atribuído não tem acesso à aba Business.
7. As avaliações Business são armazenadas de forma independente das avaliações Tech.

## Critérios de Aceite

---
- [ ] A aba Business exibe todos os itens Business do time do usuário, agrupados por categoria.
- [ ] O selector de cada item é populado com as opções da lista Business (não da lista Tech).
- [ ] O nível de conhecimento Business já salvo é exibido como pré-seleção para cada item avaliado.
- [ ] Apenas itens das categorias com tipo "Business" e team compatível são exibidos.
- [ ] Usuário sem `type` Business não vê a aba Business ou ela está desabilitada.
- [ ] Avaliações Business não sobrescrevem avaliações Tech e vice-versa.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Categorias e itens Business com team scope configurados no banco.
- [ ] Opções de conhecimento Business configuradas (seed padrão aplicado).
- [ ] Estrutura da tabela de avaliações suportando distinção por tipo (tech/business): `user_id`, `item_id`, `assessment_type` (tech/business), `knowledge_level_id`.
- [ ] Layout das abas Tech e Business aprovado.

## Definição de Finalizado (DoD)

---
- [ ] Itens Business do time do usuário exibidos corretamente agrupados por categoria.
- [ ] Selector populado com opções Business.
- [ ] Avaliações Business existentes exibidas como pré-seleção.
- [ ] Acesso filtrado por team e type do usuário.
- [ ] Testes cobrindo: exibição de itens Business, uso de opções Business no selector, pré-seleção e isolamento de avaliações Tech vs Business.

## Nota Técnica (se aplicável):

---
- A query de busca dos itens deve filtrar por: `category.type = 'business'` AND `category.team CONTAINS user.team`.
- A tabela de avaliações deve incluir um campo `assessment_type` ('tech' | 'business') para distinguir as avaliações das duas dimensões para o mesmo item.
- As opções de nível de conhecimento Business devem ser carregadas da lista Business da tabela `knowledge_level_options`.

## Sugestão de BDD para Testes

---
**Cenário 1 — Exibição dos itens Business:**
- **Dado que** o usuário tem team="Post-Sales" e type="Business"
- **Quando** acessa a aba Business do self-assessment Post-Sales
- **Então** vê todos os itens das categorias Business com team="Post-Sales", agrupados por categoria

**Cenário 2 — Opções Business no selector:**
- **Dado que** o usuário acessa a aba Business
- **Quando** abre o selector de um item
- **Então** as opções exibidas são as da lista Business (ex.: "0-No knowledge", "1-Limited knowledge", etc.) e não as da lista Tech

**Cenário 3 — Independência entre avaliações Tech e Business:**
- **Dado que** o usuário avaliou um item com nível Tech "3" e nível Business "1"
- **Quando** acessa as abas Tech e Business separadamente
- **Então** cada aba exibe o valor correto para aquele item sem interferência
