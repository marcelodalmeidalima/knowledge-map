# Feature Title

Rules Configuration

---

# Story Title

Configure the knowledge level options for Tech assessments

---

## Visão do Usuário

---
- **COMO** Admin
- **DESEJO** configurar as opções de nível de conhecimento utilizadas nas avaliações Tech
- **PARA QUE** os rótulos de conhecimento técnico reflitam adequadamente os graus de proficiência relevantes para o time

## Objetivo da História

---
Permitir que o Admin gerencie a lista ordenada de opções de nível de conhecimento Tech (cada opção com um ID sequencial e um texto), que será exibida aos usuários durante o self-assessment técnico.

## Contexto

---
O self-assessment Tech exige uma escala de conhecimento clara e padronizada. O sistema deve ser inicializado com opções padrão, mas o Admin precisa ter flexibilidade para ajustar os textos conforme a evolução do modelo de competências do time. Os IDs são sequenciais, começando em 0, e definem a ordem crescente de proficiência.

## Visão de Negócio

---
Opções de conhecimento Tech bem definidas garantem que as autoavaliações sejam consistentes e comparáveis entre membros do time, tornando os dashboards de cobertura representativos e confiáveis para tomada de decisão da liderança.

## Métricas de Sucesso

---
- Lista de opções Tech sempre com ao menos 2 opções configuradas
- Opções atualizadas refletidas imediatamente no self-assessment Tech após salvamento

## Dependências

---
- US: Configure the minimum knowledge threshold for Tech coverage (Feature: Rules Configuration) — o threshold de cobertura referencia um dos IDs desta lista
- Feature: Knowledge Self-Assessment — a lista configurada aqui é exibida como opções de seleção na aba Tech

## Design

---
- Tela acessível apenas com `profile = Admin`
- Lista editável de opções, cada uma com: ID (sequencial, somente leitura) e campo de texto editável
- Botões para adicionar nova opção ao final da lista e remover opção existente (desde que restem ao menos 2)
- Seguindo Design System: inputs com `--color-bg-input`, `radius-sm`, borda `--color-border`; botão de adicionar como Secondary Button; botão de remover como Ghost ou Destructive
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. As opções Tech têm IDs sequenciais iniciando em 0, incrementados a cada nova opção adicionada.
2. Os IDs são gerados automaticamente e não são editáveis pelo Admin.
3. Os textos das opções são editáveis.
4. É possível adicionar novas opções ao final da lista.
5. É possível remover opções, desde que restem ao menos 2 opções na lista.
6. Nenhum campo de texto pode ser salvo vazio.
7. A ordem da lista define a escala crescente de proficiência (ID 0 = menor nível, ID máximo = maior nível).
8. Os textos padrão do sistema ao ser inicializado são:
   - 0 — No knowledge
   - 1 — Know the theory
   - 2 — Limited practice
   - 3 — Extensive practice
   - 4 — Mastered the subject

## Critérios de Aceite

---
- [ ] A tela exibe a lista de opções Tech com IDs (somente leitura) e campos de texto editáveis.
- [ ] Os textos padrão são carregados corretamente na inicialização do sistema.
- [ ] O Admin consegue adicionar uma nova opção ao final da lista (ID incrementado automaticamente).
- [ ] O Admin consegue remover uma opção, desde que restem ao menos 2.
- [ ] Não é possível salvar com qualquer campo de texto vazio.
- [ ] Após salvar, as opções atualizadas são exibidas na aba Tech do self-assessment.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Estrutura da tabela de opções de conhecimento Tech definida no banco (id, type, label).
- [ ] Seed de dados padrão definido (0 a 4 conforme textos padrão).
- [ ] Regras de mínimo de opções (ao menos 2) e sequência de IDs documentadas.

## Definição de Finalizado (DoD)

---
- [ ] CRUD de opções Tech implementado e funcionando corretamente.
- [ ] IDs gerados automaticamente de forma sequencial.
- [ ] Validação de campo vazio e mínimo de 2 opções implementada.
- [ ] Seed de dados padrão aplicado na inicialização.
- [ ] Testes cobrindo: adição, edição, remoção e tentativa de remover abaixo do mínimo.

## Nota Técnica (se aplicável):

---
- Armazenar as opções em tabela (ex.: `knowledge_level_options`) com campos `id` (int, sequencial), `type` (enum: 'tech', 'business') e `label` (varchar).
- Ao remover uma opção com ID intermediário, avaliar se os IDs subsequentes devem ser resequenciados (recomendado manter IDs contínuos para consistência com a lógica de threshold de cobertura).
- Se um usuário já tem uma avaliação com um ID que foi removido, definir regra de negócio: manter o valor ou nullificar (solicitar decisão ao Product Owner).

## Sugestão de BDD para Testes

---
**Cenário 1 — Adição de nova opção:**
- **Dado que** a lista Tech tem 5 opções (IDs 0-4)
- **Quando** o Admin adiciona uma nova opção com texto "Expert level"
- **Então** a opção é adicionada com ID 5 ao final da lista

**Cenário 2 — Remoção de opção:**
- **Dado que** a lista Tech tem 5 opções
- **Quando** o Admin remove a opção de ID 4 e salva
- **Então** a lista passa a ter 4 opções e a opção removida não aparece mais no self-assessment

**Cenário 3 — Bloqueio de remoção com mínimo atingido:**
- **Dado que** a lista Tech tem exatamente 2 opções
- **Quando** o Admin tenta remover uma opção
- **Então** a ação é bloqueada com mensagem informando o mínimo requerido
