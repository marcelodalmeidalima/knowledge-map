# Feature Title

Knowledge Self-Assessment

---

# Story Title

View only my own self-assessment data

---

## Visão do Usuário

---
- **COMO** usuário Frontline realizando minha autoavaliação
- **DESEJO** que apenas minhas próprias avaliações sejam visíveis para mim na tela de self-assessment
- **PARA QUE** os dados de avaliação de outros membros do time sejam mantidos privados e eu não seja influenciado pelas respostas dos colegas

## Objetivo da História

---
Garantir que cada usuário, na tela de self-assessment, visualize e interaja exclusivamente com suas próprias avaliações, sem acesso aos dados de autoavaliação de outros membros do time.

## Contexto

---
O processo de autoavaliação exige honestidade e independência. Se um usuário pudesse ver as avaliações de outros colegas, poderia ser influenciado a ajustar suas respostas com base no que vê, comprometendo a integridade dos dados coletados. Além disso, as avaliações individuais são informações sensíveis que não devem ser expostas entre pares.

## Visão de Negócio

---
A privacidade das autoavaliações individuais é essencial para a confiabilidade dos dados de cobertura no dashboard. Avaliações honestas e independentes produzem métricas mais representativas da realidade do time, tornando as decisões da liderança mais embasadas.

## Métricas de Sucesso

---
- Zero ocorrências de acesso a dados de avaliação de outro usuário através da interface de self-assessment
- 100% das queries de autoavaliação filtradas por `user_id` do usuário autenticado

## Dependências

---
- US-01 e US-02 (Feature: Authentication) — o usuário precisa estar autenticado e com `user_id` identificado
- US: Select a knowledge level for a Tech item / Business item (Feature: Knowledge Self-Assessment) — as avaliações são salvas com o `user_id` do usuário autenticado

## Design

---
- A tela de self-assessment não exibe nenhuma informação sobre avaliações de outros usuários
- Nenhum elemento de comparação, ranking ou média visível ao usuário Frontline
- Seguindo Design System: a tela exibe apenas os selectors do próprio usuário sem qualquer indicador de dados externos
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. A tela de self-assessment exibe exclusivamente as avaliações do usuário autenticado.
2. As queries de busca de avaliações devem obrigatoriamente incluir filtro por `user_id = current_user.id`.
3. O filtro por `user_id` deve ser aplicado no backend (servidor), nunca apenas no frontend.
4. Nenhuma API exposta na tela de self-assessment deve retornar avaliações de outros usuários.
5. Leadership e Admin, ao acessarem a tela de self-assessment para realizarem sua própria avaliação, também visualizam apenas seus próprios dados (os dados agregados do time estão disponíveis no dashboard, não no self-assessment).

## Critérios de Aceite

---
- [ ] A tela de self-assessment exibe apenas as avaliações do usuário logado.
- [ ] Nenhum dado de avaliação de outro usuário é retornado pelas APIs chamadas na tela de self-assessment.
- [ ] O filtro por `user_id` é aplicado no servidor, não apenas no cliente.
- [ ] Um usuário não consegue acessar as avaliações de outro usuário manipulando a URL ou parâmetros de requisição.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Autenticação e identificação do `user_id` no token de sessão implementadas.
- [ ] Endpoint de busca de avaliações definido com filtro por `user_id` obrigatório.

## Definição de Finalizado (DoD)

---
- [ ] Todas as queries de avaliação na tela de self-assessment filtradas por `user_id` no backend.
- [ ] Testes de segurança cobrindo: tentativa de acessar avaliações de outro `user_id` via manipulação de parâmetros e verificação de que somente dados do usuário autenticado são retornados.

## Nota Técnica (se aplicável):

---
- O `user_id` deve ser extraído exclusivamente do token JWT de sessão no backend — nunca aceito como parâmetro de request enviado pelo cliente.
- Implementar testes de autorização no endpoint de avaliações para garantir que requisições com `user_id` diferente do token sejam rejeitadas com HTTP 403.

## Sugestão de BDD para Testes

---
**Cenário 1 — Visualização restrita ao próprio usuário:**
- **Dado que** o usuário A tem avaliações e o usuário B também
- **Quando** o usuário A acessa a tela de self-assessment
- **Então** apenas as avaliações do usuário A são exibidas

**Cenário 2 — Proteção no backend:**
- **Dado que** um usuário mal-intencionado tenta acessar o endpoint de avaliações com o `user_id` de outro usuário
- **Quando** a requisição é processada no servidor
- **Então** o servidor retorna HTTP 403 Forbidden, independente do `user_id` informado no request

**Cenário 3 — Leadership avalia apenas seus próprios dados no self-assessment:**
- **Dado que** o usuário tem `profile = Leadership`
- **Quando** acessa a tela de self-assessment
- **Então** vê apenas suas próprias avaliações, sem acesso às avaliações individuais dos membros da equipe
