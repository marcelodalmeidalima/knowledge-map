# Feature Title

Rules Configuration

---

# Story Title

Configure the minimum knowledge threshold for Business coverage calculation

---

## Visão do Usuário

---
- **COMO** Admin
- **DESEJO** configurar qual nível mínimo de conhecimento Business representa cobertura suficiente para um item
- **PARA QUE** o cálculo de cobertura nos gráficos do dashboard Business reflita o critério de proficiência mínima definido pelo time de liderança

## Objetivo da História

---
Permitir que o Admin selecione, dentre as opções de nível de conhecimento Business cadastradas, aquela que representa o mínimo aceitável para que um usuário seja considerado "coberto" em um determinado item Business, alimentando o numerador dos cálculos de cobertura dos gráficos Business.

## Contexto

---
Assim como no Tech, os gráficos Business do dashboard calculam a porcentagem de usuários que atingiram um nível mínimo de conhecimento em cada item. O threshold Business é independente do threshold Tech e reflete o critério de proficiência mínima específico para a dimensão de negócio.

## Visão de Negócio

---
Um threshold Business bem calibrado garante que as métricas de cobertura de conhecimento de negócio sejam representativas da realidade do time comercial, permitindo à liderança identificar gaps e priorizar desenvolvimento nas áreas de maior impacto para o negócio.

## Métricas de Sucesso

---
- Threshold Business sempre configurado (nunca nulo) em produção
- Alterações no threshold refletidas imediatamente nos próximos cálculos do dashboard Business

## Dependências

---
- US: Configure Business knowledge level options (Feature: Rules Configuration) — o threshold é selecionado a partir da lista de opções Business cadastradas
- Feature: Pre-Sales Dashboard / Post-Sales Dashboard — o valor configurado aqui é utilizado como limiar nos cálculos de cobertura dos gráficos Business

## Design

---
- Tela acessível apenas com `profile = Admin`
- Componente de seleção única (dropdown/combobox) com as opções da lista de conhecimento Business, exibido na mesma tela Rules Configuration em seção separada do threshold Tech
- Exibe ID + texto de cada opção (ex.: "2 — Good knowledge")
- Seguindo Design System: select com `--color-bg-input`, `radius-sm`, borda `--color-border`; separação visual entre seções Tech e Business via divider `--color-border`
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. O threshold Business é um único valor selecionado dentre os IDs da lista de conhecimento Business configurada.
2. Um usuário é considerado "coberto" em um item Business quando o ID do nível de conhecimento selecionado por ele é >= ao ID do threshold Business configurado.
3. O campo não pode ficar sem seleção (obrigatório).
4. O threshold Business é completamente independente do threshold Tech — alterações em um não afetam o outro.
5. Quando a lista de opções Business é editada e o threshold referenciado é removido, o sistema deve invalidar o threshold e exigir nova configuração.
6. Somente o Admin pode configurar o threshold.
7. A alteração é aplicada imediatamente nos próximos cálculos do dashboard.

## Critérios de Aceite

---
- [ ] A tela exibe um seletor de opções Business para o threshold, com todas as opções da lista Business configurada.
- [ ] O Admin consegue selecionar qualquer opção da lista como threshold Business.
- [ ] A seleção é persistida ao salvar.
- [ ] Os gráficos Business do dashboard passam a usar o novo threshold nos cálculos após o salvamento.
- [ ] Não é possível salvar sem selecionar um threshold (campo obrigatório).
- [ ] Alterações no threshold Business não afetam o threshold Tech.
- [ ] Somente o Admin pode acessar e alterar essa configuração.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Lista de opções de conhecimento Business implementada e persistida no banco.
- [ ] Estrutura de configuração de threshold definida no banco (tipo: 'business', knowledge_level_id).
- [ ] Lógica de cálculo de cobertura Business documentada.

## Definição de Finalizado (DoD)

---
- [ ] Seleção e persistência do threshold Business implementada, independente do threshold Tech.
- [ ] Dashboard Business utilizando o threshold configurado nos cálculos de cobertura.
- [ ] Testes cobrindo: seleção do threshold, tentativa de salvar sem seleção, isolamento do threshold Tech e atualização dos cálculos após mudança.

## Nota Técnica (se aplicável):

---
- Armazenar em tabela de configurações gerais (ex.: `system_settings`) com chave `business_coverage_threshold_id`, independente da chave `tech_coverage_threshold_id`.
- O cálculo de cobertura Business: `COUNT(users where business_knowledge_level_id >= threshold_id) / COUNT(total users of team + type Business)`.
- Mesma regra de invalidação do threshold Tech aplicada aqui: se a opção referenciada for removida da lista Business, exigir nova configuração.

## Sugestão de BDD para Testes

---
**Cenário 1 — Configuração do threshold Business:**
- **Dado que** a lista Business tem as opções 0-4
- **Quando** o Admin seleciona o nível "2 — Good knowledge" como threshold Business e salva
- **Então** apenas usuários com nível de conhecimento Business >= 2 são contabilizados como cobertos nos gráficos Business

**Cenário 2 — Isolamento entre thresholds:**
- **Dado que** o Admin altera o threshold Business para "3 — Able to present/teach"
- **Quando** salva
- **Então** o threshold Tech permanece inalterado

**Cenário 3 — Campo obrigatório:**
- **Dado que** o Admin abre a configuração sem selecionar threshold Business
- **Quando** tenta salvar
- **Então** uma mensagem de erro é exibida indicando que o campo é obrigatório
