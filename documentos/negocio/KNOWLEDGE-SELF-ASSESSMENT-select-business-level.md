# Feature Title

Knowledge Self-Assessment

---

# Story Title

Select a knowledge level for a Business item

---

## Visão do Usuário

---
- **COMO** usuário autenticado com tipo Business atribuído
- **DESEJO** selecionar meu nível de conhecimento para cada item Business da minha avaliação
- **PARA QUE** minha autoavaliação de negócio seja registrada no sistema e contribua para as métricas de cobertura do dashboard Business

## Objetivo da História

---
Permitir que o usuário escolha, para cada item Business da sua lista de avaliação, uma das opções de nível de conhecimento Business configuradas pelo Admin, registrando sua autoavaliação individual de forma independente das avaliações Tech.

## Contexto

---
A seleção de nível de conhecimento Business segue a mesma mecânica da seleção Tech, porém utilizando as opções da lista Business (configuradas separadamente). A independência entre as duas avaliações é essencial para que usuários com ambos os tipos (Tech e Business) possam avaliar cada dimensão com a escala correta.

## Visão de Negócio

---
As autoavaliações Business alimentam os dashboards de cobertura de conhecimento comercial, permitindo que a liderança identifique gaps em competências de negócio e tome decisões sobre treinamentos, alocações ou contratações na equipe.

## Métricas de Sucesso

---
- Taxa de completude da avaliação Business (% de itens avaliados por usuário) > 90%
- Seleção registrada no banco em < 500ms após a ação do usuário

## Dependências

---
- US: View Business knowledge items for self-assessment (Feature: Knowledge Self-Assessment) — os itens Business precisam estar visíveis
- Feature: Rules Configuration — as opções de nível Business disponíveis para seleção
- US: Auto-save knowledge level selection (Feature: Knowledge Self-Assessment) — o registro automático após a seleção

## Design

---
- Mesma estrutura de selector da aba Tech, porém populado com as opções da lista Business
- Cada opção exibe: ID + texto da lista Business (ex.: "3 — Able to present/teach")
- Feedback visual imediato ao selecionar
- Seguindo Design System: mesma linguagem visual da aba Tech para consistência; selector com `--color-bg-input`, `radius-sm`; feedback de salvo com `--color-success`
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. As opções disponíveis para seleção são as opções de nível de conhecimento Business configuradas na tela Rules Configuration.
2. As opções Business são exibidas na aba Business — as opções Tech são exibidas na aba Tech; nunca misturadas.
3. Cada usuário pode selecionar apenas um nível de conhecimento Business por item.
4. A seleção Business é completamente independente da seleção Tech para o mesmo item.
5. Um item pode ter sua seleção Business alterada a qualquer momento — a nova seleção sobrescreve a anterior.
6. A seleção é salva automaticamente sem necessidade de clique em "salvar" (ver US de auto-save).

## Critérios de Aceite

---
- [ ] Para cada item Business visível, o usuário consegue selecionar uma das opções de nível de conhecimento Business.
- [ ] As opções disponíveis são exatamente as configuradas na lista Business da tela Rules Configuration.
- [ ] Ao selecionar uma opção, feedback visual de registro é exibido.
- [ ] É possível alterar a seleção de um item Business — a nova opção substitui a anterior.
- [ ] A seleção Business não interfere na seleção Tech do mesmo item e vice-versa.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Aba Business da tela de self-assessment com itens listados implementada.
- [ ] Opções de nível de conhecimento Business disponíveis no banco.
- [ ] Campo `assessment_type` na tabela de avaliações distinguindo tech de business.

## Definição de Finalizado (DoD)

---
- [ ] Selector de nível de conhecimento Business implementado por item, com opções da lista Business.
- [ ] Independência entre avaliações Tech e Business do mesmo item garantida.
- [ ] Persistência e pré-seleção funcionando corretamente.
- [ ] Testes cobrindo: primeira seleção Business, alteração, persistência e isolamento de avaliações Tech vs Business.

## Nota Técnica (se aplicável):

---
- O upsert deve usar a chave `{ user_id, item_id, assessment_type: 'business' }` para garantir independência da avaliação Tech `{ user_id, item_id, assessment_type: 'tech' }`.
- As opções exibidas devem ser carregadas filtradas por `type = 'business'` da tabela `knowledge_level_options`.

## Sugestão de BDD para Testes

---
**Cenário 1 — Seleção Business independente da Tech:**
- **Dado que** o usuário selecionou "3 — Extensive practice" (Tech) para o item "Sales Methodology"
- **Quando** seleciona "2 — Good knowledge" (Business) para o mesmo item
- **Então** a avaliação Tech permanece "3" e a Business é registrada como "2"

**Cenário 2 — Opções corretas na aba Business:**
- **Dado que** o usuário acessa a aba Business
- **Quando** abre o selector de um item
- **Então** as opções exibidas são as da lista Business e não as da lista Tech

**Cenário 3 — Persistência após reload:**
- **Dado que** o usuário selecionou "4 — Have presented/taught" para um item Business
- **Quando** recarrega a tela
- **Então** o item exibe "4 — Have presented/taught" como valor pré-selecionado
