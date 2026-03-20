# Feature Title

Rules Configuration

---

# Story Title

Configure the knowledge level options for Business assessments

---

## Visão do Usuário

---
- **COMO** Admin
- **DESEJO** configurar as opções de nível de conhecimento utilizadas nas avaliações Business
- **PARA QUE** os rótulos de conhecimento de negócio reflitam adequadamente os graus de proficiência relevantes para o time

## Objetivo da História

---
Permitir que o Admin gerencie a lista ordenada de opções de nível de conhecimento Business (cada opção com ID sequencial e texto), independente da lista Tech, exibida aos usuários durante o self-assessment de negócio.

## Contexto

---
O self-assessment Business exige uma escala própria, diferente da escala Tech, pois os critérios de proficiência em conhecimento de negócio são distintos. O Admin precisa manter essas duas listas separadas e ajustáveis conforme o modelo de competências do time.

## Visão de Negócio

---
Opções de conhecimento Business bem definidas garantem consistência e comparabilidade nas autoavaliações de negócio, tornando os dashboards de cobertura Business representativos para a tomada de decisão da liderança sobre desenvolvimento do time comercial.

## Métricas de Sucesso

---
- Lista de opções Business sempre com ao menos 2 opções configuradas
- Opções atualizadas refletidas imediatamente no self-assessment Business após salvamento

## Dependências

---
- US: Configure the minimum knowledge threshold for Business coverage (Feature: Rules Configuration) — o threshold de cobertura referencia um dos IDs desta lista
- Feature: Knowledge Self-Assessment — a lista configurada aqui é exibida como opções de seleção na aba Business

## Design

---
- Tela acessível apenas com `profile = Admin`
- Lista editável de opções Business, exibida na mesma tela Rules Configuration em seção separada da lista Tech
- Cada opção com: ID (sequencial, somente leitura) e campo de texto editável
- Botões para adicionar nova opção e remover opção existente (mínimo 2)
- Seguindo Design System: inputs com `--color-bg-input`, `radius-sm`, borda `--color-border`; separação visual entre seções Tech e Business via `--color-border` divider
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. As opções Business têm IDs sequenciais próprios, independentes dos IDs da lista Tech, iniciando em 0.
2. Os IDs são gerados automaticamente e não são editáveis pelo Admin.
3. Os textos das opções são editáveis.
4. É possível adicionar novas opções ao final da lista.
5. É possível remover opções, desde que restem ao menos 2 opções na lista.
6. Nenhum campo de texto pode ser salvo vazio.
7. A ordem define a escala crescente de proficiência (ID 0 = menor nível, ID máximo = maior nível).
8. Os textos padrão do sistema ao ser inicializado são:
   - 0 — No knowledge
   - 1 — Limited knowledge
   - 2 — Good knowledge
   - 3 — Able to present/teach
   - 4 — Have presented/taught

## Critérios de Aceite

---
- [ ] A tela exibe a lista de opções Business com IDs (somente leitura) e campos de texto editáveis, em seção separada da lista Tech.
- [ ] Os textos padrão Business são carregados corretamente na inicialização do sistema.
- [ ] O Admin consegue adicionar uma nova opção ao final da lista Business (ID incrementado automaticamente).
- [ ] O Admin consegue remover uma opção Business, desde que restem ao menos 2.
- [ ] Não é possível salvar com qualquer campo de texto vazio.
- [ ] Após salvar, as opções atualizadas são exibidas na aba Business do self-assessment.
- [ ] Alterações na lista Business não afetam a lista Tech e vice-versa.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Estrutura da tabela de opções de conhecimento definida com discriminador de tipo (tech/business).
- [ ] Seed de dados padrão Business definido (0 a 4 conforme textos padrão).
- [ ] Regras de mínimo de opções e sequência de IDs documentadas.

## Definição de Finalizado (DoD)

---
- [ ] CRUD de opções Business implementado, independente do CRUD Tech.
- [ ] IDs gerados automaticamente de forma sequencial por lista (Tech e Business separados).
- [ ] Validação de campo vazio e mínimo de 2 opções implementada.
- [ ] Seed de dados padrão Business aplicado na inicialização.
- [ ] Testes cobrindo: adição, edição, remoção, isolamento entre listas Tech e Business.

## Nota Técnica (se aplicável):

---
- Utilizar a mesma tabela `knowledge_level_options` da lista Tech, distinguida pelo campo `type` ('tech' | 'business').
- Os IDs são sequenciais por tipo, portanto a sequência começa em 0 para Tech e independentemente 0 para Business.
- Mesma regra de negócio sobre avaliações existentes com IDs removidos (solicitar decisão ao PO).

## Sugestão de BDD para Testes

---
**Cenário 1 — Adição de nova opção Business:**
- **Dado que** a lista Business tem 5 opções (IDs 0-4)
- **Quando** o Admin adiciona uma nova opção Business com texto "Strategic advisor"
- **Então** a opção é adicionada com ID 5 ao final da lista Business

**Cenário 2 — Isolamento entre listas:**
- **Dado que** o Admin adiciona uma opção à lista Business
- **Quando** salva
- **Então** a lista Tech permanece inalterada

**Cenário 3 — Valores padrão Business na inicialização:**
- **Dado que** o sistema foi inicializado
- **Quando** o Admin acessa a seção Business da tela Rules Configuration
- **Então** as opções padrão são exibidas: 0-No knowledge, 1-Limited knowledge, 2-Good knowledge, 3-Able to present/teach, 4-Have presented/taught
