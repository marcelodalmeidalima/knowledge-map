# Feature Title

Knowledge Self-Assessment

---

# Story Title

Have my knowledge level selection saved automatically upon selection

---

## Visão do Usuário

---
- **COMO** usuário realizando minha autoavaliação
- **DESEJO** que minha seleção de nível de conhecimento seja salva automaticamente no momento em que a faço
- **PARA QUE** eu não precise clicar em um botão de salvar e não corra risco de perder minhas respostas ao sair da tela ou atualizar a página

## Objetivo da História

---
Implementar o mecanismo de auto-save que persiste no banco de dados cada seleção de nível de conhecimento imediatamente após ser feita pelo usuário, sem necessidade de ação adicional de confirmação.

## Contexto

---
Em formulários longos de avaliação, a necessidade de clicar em "salvar" ao final é uma fonte comum de perda de dados e atrito com o usuário. O auto-save elimina esse risco e torna a experiência mais fluida, permitindo que o usuário interrompa e retome a avaliação a qualquer momento sem perder o progresso.

## Visão de Negócio

---
O auto-save aumenta a taxa de completude das avaliações ao eliminar o atrito de confirmação e reduzir o risco de perda de dados. Avaliações mais completas geram dados mais representativos para os dashboards, melhorando a qualidade das decisões da liderança.

## Métricas de Sucesso

---
- 100% das seleções persistidas no banco sem necessidade de ação manual de salvamento
- Latência de persistência < 500ms após a seleção
- Taxa de erro na persistência < 0,1%

## Dependências

---
- US: Select a knowledge level for a Tech item (Feature: Knowledge Self-Assessment)
- US: Select a knowledge level for a Business item (Feature: Knowledge Self-Assessment)
- Conexão de rede e disponibilidade da API de avaliações

## Design

---
- Feedback visual imediato ao salvar: indicador sutil de "salvando..." seguido de "salvo" (check mark ou ícone de confirmação) ao lado do item ou no topo da tela
- Em caso de falha na persistência: exibir indicador de erro discreto com opção de retry
- Seguindo Design System: ícone de check com `--color-success` (16px); ícone de erro com `--color-danger`; indicador de loading usando `--color-text-secondary`; animações sutis para não distrair o usuário
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. Cada vez que o usuário seleciona uma opção para um item, o sistema deve persistir a seleção no banco imediatamente, sem necessidade de qualquer ação adicional.
2. A persistência é feita via upsert: se já existe uma avaliação para o par `(user_id, item_id, assessment_type)`, ela é atualizada; caso contrário, é criada.
3. Um feedback visual deve ser exibido ao usuário confirmando que a seleção foi salva.
4. Em caso de falha na persistência, o usuário deve ser informado com uma mensagem de erro discreta e deve ser possível tentar novamente.
5. O usuário não precisa estar no final da lista para salvar — cada item é salvo independentemente dos demais.

## Critérios de Aceite

---
- [ ] Ao selecionar uma opção para qualquer item, a seleção é persistida no banco sem necessidade de clique em "salvar".
- [ ] Um feedback visual de confirmação ("salvo") é exibido após a persistência bem-sucedida.
- [ ] Em caso de falha na persistência, um indicador de erro é exibido com opção de retry.
- [ ] Ao recarregar a tela, todas as seleções feitas anteriormente são exibidas como pré-selecionadas.
- [ ] O auto-save funciona tanto para novas seleções quanto para alterações de seleções existentes.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Endpoint de API para upsert de avaliação definido e documentado.
- [ ] Estrutura da tabela de avaliações definida: `user_id`, `item_id`, `assessment_type`, `knowledge_level_id`, `updated_at`.
- [ ] Comportamento de feedback visual especificado no design.

## Definição de Finalizado (DoD)

---
- [ ] Auto-save implementado: cada seleção dispara persistência imediata no banco.
- [ ] Feedback visual de sucesso e erro implementado.
- [ ] Upsert funcionando corretamente (criação na primeira seleção, atualização nas subsequentes).
- [ ] Testes cobrindo: save bem-sucedido, falha de rede com mensagem de erro, atualização de seleção existente e persistência verificada após reload.

## Nota Técnica (se aplicável):

---
- Implementar o auto-save como chamada PATCH/POST ao endpoint de avaliações imediatamente após cada mudança no selector (sem debounce — a seleção é pontual, não contínua como um campo de texto).
- Usar otimistic UI: atualizar o estado do frontend imediatamente e, em caso de erro da API, reverter o valor e exibir mensagem.
- Endpoint sugerido: `PATCH /api/assessments` com body `{ item_id, assessment_type, knowledge_level_id }`.

## Sugestão de BDD para Testes

---
**Cenário 1 — Auto-save bem-sucedido:**
- **Dado que** o usuário acessa a aba Tech
- **Quando** seleciona "3 — Extensive practice" para o item "Kubernetes"
- **Então** a seleção é persistida no banco e um indicador de "salvo" é exibido ao lado do item

**Cenário 2 — Falha de rede:**
- **Dado que** a conexão de rede está indisponível
- **Quando** o usuário seleciona um nível de conhecimento
- **Então** um indicador de erro é exibido e o usuário pode tentar novamente

**Cenário 3 — Persistência após reload:**
- **Dado que** o usuário avaliou 10 itens
- **Quando** atualiza a página (F5)
- **Então** todos os 10 itens exibem as seleções anteriores sem necessidade de reavaliar
