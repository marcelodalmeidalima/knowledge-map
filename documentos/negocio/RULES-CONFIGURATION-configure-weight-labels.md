# Feature Title

Rules Configuration

---

# Story Title

Configure the label text for each weight option

---

## Visão do Usuário

---
- **COMO** Admin
- **DESEJO** configurar os textos descritivos dos 4 pesos do sistema (IDs 0, 1, 2 e 3)
- **PARA QUE** os rótulos de peso reflitam a terminologia e o contexto do time ao serem exibidos nas telas de Mapping Configuration e Self-Assessment

## Objetivo da História

---
Permitir que o Admin personalize os textos associados a cada peso fixo do sistema (0, 1, 2, 3), mantendo os IDs imutáveis e apenas tornando os labels configuráveis para adequação ao vocabulário do time.

## Contexto

---
Os pesos são utilizados na configuração do mapeamento (para definir a importância de cada item por time) e nos cálculos de saúde do dashboard. Os IDs são fixos e utilizados como referência em toda a lógica do sistema, mas os textos podem variar conforme a necessidade do time. O sistema já deve ser inicializado com os textos padrão.

## Visão de Negócio

---
Textos configuráveis tornam o sistema adaptável a diferentes contextos e terminologias sem necessidade de alterações técnicas. Os pesos impactam diretamente os cálculos de saúde do dashboard, por isso a clareza dos rótulos é essencial para que Leadership e Frontline compreendam o critério de importância de cada item.

## Métricas de Sucesso

---
- 100% dos 4 pesos com textos preenchidos (nunca vazio) em produção
- Textos atualizados refletidos imediatamente nas telas de Mapping Configuration e Self-Assessment após salvamento

## Dependências

---
- Feature: Mapping Configuration — os pesos configurados aqui são as opções selecionáveis ao associar itens a categorias
- Feature: Pre-Sales Dashboard / Post-Sales Dashboard — os ranges de saúde são configurados por peso (ver US de health ranges)

## Design

---
- Tela acessível apenas com `profile = Admin`
- Quatro campos de texto (um por peso), identificados pelo ID fixo: 0, 1, 2, 3
- IDs exibidos como label não editável ao lado de cada campo de texto
- Botão de salvamento seguindo padrão Primary Button do Design System (`--color-primary`, 36px, `radius-sm`)
- Seguindo Design System: inputs com `--color-bg-input`, `radius-sm`, borda `--color-border`, borda em foco `--color-border-focus`
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. Existem exatamente 4 pesos, com IDs fixos: 0, 1, 2 e 3. Os IDs não podem ser alterados, adicionados ou removidos.
2. Cada peso possui um texto editável pelo Admin.
3. Os textos padrão do sistema ao ser inicializado são:
   - 0 — Not applicable
   - 1 — Good to have
   - 2 — Important
   - 3 — Mandatory
4. Nenhum campo de texto pode ser salvo vazio.
5. As alterações são persistidas ao clicar em salvar e refletidas imediatamente em todas as telas que exibem as opções de peso.

## Critérios de Aceite

---
- [ ] A tela exibe os 4 pesos com seus IDs (0, 1, 2, 3) e campos de texto editáveis.
- [ ] Os IDs são somente leitura — não podem ser editados.
- [ ] Os textos padrão são carregados corretamente na inicialização do sistema.
- [ ] Não é possível salvar com qualquer campo de texto vazio — mensagem de erro deve ser exibida.
- [ ] Após salvar, os textos atualizados são exibidos nas telas de Mapping Configuration e Self-Assessment.
- [ ] Somente o Admin consegue acessar e editar essa tela.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Estrutura da tabela de configuração de pesos definida no banco (id, label_text).
- [ ] Seed de dados padrão definido (0-Not applicable, 1-Good to have, 2-Important, 3-Mandatory).
- [ ] Layout da tela Rules Configuration aprovado.

## Definição de Finalizado (DoD)

---
- [ ] Campos de texto dos 4 pesos editáveis e salvando corretamente no banco.
- [ ] Validação de campo vazio implementada.
- [ ] Seed de dados padrão aplicado na inicialização.
- [ ] Testes unitários e de integração cobrindo: edição bem-sucedida, tentativa de salvar vazio e carga dos valores padrão.

## Nota Técnica (se aplicável):

---
- Armazenar os pesos em tabela dedicada (ex.: `weight_options`) com campos `id` (int, fixo) e `label` (varchar).
- Aplicar seed de dados na inicialização do banco para garantir os 4 registros padrão.
- Os IDs dos pesos são referenciados pela tabela de relação categoria-item e pela tabela de health ranges — não permitir deleção.

## Sugestão de BDD para Testes

---
**Cenário 1 — Edição bem-sucedida:**
- **Dado que** o Admin está na tela Rules Configuration
- **Quando** altera o texto do peso 1 para "Nice to have" e salva
- **Então** o texto "Nice to have" é exibido como opção de peso nas telas de Mapping Configuration

**Cenário 2 — Tentativa de salvar com campo vazio:**
- **Dado que** o Admin apaga o texto do peso 2
- **Quando** tenta salvar
- **Então** uma mensagem de erro é exibida e o salvamento não ocorre

**Cenário 3 — Valores padrão na inicialização:**
- **Dado que** o sistema foi inicializado sem nenhuma configuração prévia
- **Quando** o Admin acessa a tela Rules Configuration
- **Então** os 4 pesos exibem os textos padrão: 0-Not applicable, 1-Good to have, 2-Important, 3-Mandatory
