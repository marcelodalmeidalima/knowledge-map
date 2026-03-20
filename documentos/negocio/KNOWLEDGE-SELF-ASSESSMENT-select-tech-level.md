# Feature Title

Knowledge Self-Assessment

---

# Story Title

Select a knowledge level for a Tech item

---

## Visão do Usuário

---
- **COMO** usuário autenticado com tipo Tech atribuído
- **DESEJO** selecionar meu nível de conhecimento para cada item Tech da minha avaliação
- **PARA QUE** minha autoavaliação técnica seja registrada no sistema e contribua para as métricas de cobertura do dashboard

## Objetivo da História

---
Permitir que o usuário escolha, para cada item Tech da sua lista de avaliação, uma das opções de nível de conhecimento Tech configuradas pelo Admin, registrando sua autoavaliação individual para uso nos cálculos do dashboard.

## Contexto

---
A seleção do nível de conhecimento é a ação central do self-assessment. O usuário precisa de uma interface simples e direta para realizar sua avaliação item a item, sem ambiguidade sobre as opções disponíveis. A seleção deve ser o mais imediata possível, sem fluxos de confirmação que causem atrito.

## Visão de Negócio

---
A qualidade e completude das autoavaliações Tech são diretamente responsáveis pela representatividade dos dashboards de cobertura técnica. Quanto mais simples e eficiente for a interface de seleção, maior será a adesão do time ao processo de autoavaliação.

## Métricas de Sucesso

---
- Taxa de completude da avaliação Tech (% de itens avaliados por usuário) > 90%
- Seleção registrada no banco em < 500ms após a ação do usuário

## Dependências

---
- US: View Tech knowledge items for self-assessment (Feature: Knowledge Self-Assessment) — os itens precisam estar visíveis para serem avaliados
- Feature: Rules Configuration — as opções de nível Tech disponíveis para seleção
- US: Auto-save knowledge level selection (Feature: Knowledge Self-Assessment) — o registro automático após a seleção

## Design

---
- Selector de nível de conhecimento por item: dropdown, radio buttons ou segmented control com as opções Tech
- Cada opção exibe: ID + texto (ex.: "3 — Extensive practice")
- Feedback visual imediato ao selecionar (item destacado ou indicador de salvo)
- Seguindo Design System: selector seguindo padrão de inputs/selects (`--color-bg-input`, `radius-sm`); feedback de salvo usando `--color-success`; seleção ativa com `--color-primary`
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. As opções disponíveis para seleção são as opções de nível de conhecimento Tech configuradas na tela Rules Configuration.
2. Cada usuário pode selecionar apenas um nível de conhecimento por item Tech.
3. Um item pode ter sua seleção alterada pelo usuário a qualquer momento — a nova seleção sobrescreve a anterior.
4. Um item pode ser deixado sem seleção (avaliação incompleta permitida).
5. A seleção é salva automaticamente no banco sem necessidade de clique em "salvar" (ver US de auto-save).
6. O usuário não tem acesso às seleções de outros usuários.

## Critérios de Aceite

---
- [ ] Para cada item Tech visível, o usuário consegue selecionar uma das opções de nível de conhecimento Tech.
- [ ] As opções disponíveis são exatamente as configuradas na tela Rules Configuration para a lista Tech.
- [ ] Ao selecionar uma opção, o sistema exibe feedback visual de que a seleção foi registrada.
- [ ] É possível alterar a seleção de um item — a nova opção substitui a anterior.
- [ ] É possível deixar um item sem seleção.
- [ ] A seleção de um usuário não é visível para outros usuários.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Tela de self-assessment Tech com itens listados implementada.
- [ ] Opções de nível de conhecimento Tech disponíveis no banco.
- [ ] Estrutura da tabela de avaliações definida.
- [ ] Comportamento de auto-save especificado (ver US de auto-save).

## Definição de Finalizado (DoD)

---
- [ ] Selector de nível de conhecimento Tech implementado por item.
- [ ] Feedback visual de seleção implementado.
- [ ] Alteração de seleção existente funcionando corretamente.
- [ ] Testes cobrindo: primeira seleção, alteração de seleção e persistência da seleção após recarregar a tela.

## Nota Técnica (se aplicável):

---
- A seleção deve disparar uma chamada de API (PATCH ou POST com upsert) para persistir o registro `{ user_id, item_id, assessment_type: 'tech', knowledge_level_id }`.
- Usar debounce ou chamada imediata conforme definido na US de auto-save.
- O feedback visual ("salvo") pode ser implementado com um estado transitório de loading + check mark.

## Sugestão de BDD para Testes

---
**Cenário 1 — Primeira seleção:**
- **Dado que** o usuário acessa a aba Tech e o item "Kubernetes" não tem avaliação
- **Quando** seleciona "3 — Extensive practice"
- **Então** o selector exibe "3 — Extensive practice" e um feedback visual de registro confirmado é exibido

**Cenário 2 — Alteração de seleção:**
- **Dado que** o item "Kubernetes" tem avaliação "3 — Extensive practice"
- **Quando** o usuário seleciona "2 — Limited practice"
- **Então** a seleção é atualizada para "2 — Limited practice" e o banco é atualizado

**Cenário 3 — Persistência após reload:**
- **Dado que** o usuário selecionou "4 — Mastered the subject" para o item "Docker"
- **Quando** recarrega a tela
- **Então** o item "Docker" exibe "4 — Mastered the subject" como valor pré-selecionado
