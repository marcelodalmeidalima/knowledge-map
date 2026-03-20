# Feature Title

Rules Configuration

---

# Story Title

Configure the minimum knowledge threshold for Tech coverage calculation

---

## Visão do Usuário

---
- **COMO** Admin
- **DESEJO** configurar qual nível mínimo de conhecimento Tech representa cobertura suficiente para um item
- **PARA QUE** o cálculo de cobertura nos gráficos do dashboard Tech reflita o critério de proficiência mínima definido pelo time de liderança

## Objetivo da História

---
Permitir que o Admin selecione, dentre as opções de nível de conhecimento Tech cadastradas, aquela que representa o mínimo aceitável para que um usuário seja considerado "coberto" em um determinado item, alimentando o numerador dos cálculos de cobertura dos gráficos Tech.

## Contexto

---
Os gráficos de cobertura Tech no dashboard calculam a porcentagem de usuários que atingiram um nível mínimo de conhecimento em cada item. O limiar (threshold) que define "mínimo aceitável" é uma decisão de negócio que pode mudar com o tempo e precisa ser configurável pelo Admin, sem necessidade de alteração técnica.

## Visão de Negócio

---
Um threshold bem calibrado torna o dashboard um reflexo fiel do estado real de preparação do time, evitando tanto falsos positivos (threshold muito baixo) quanto falsos negativos (threshold muito alto) nas métricas de cobertura utilizadas pela liderança para tomada de decisão.

## Métricas de Sucesso

---
- Threshold Tech sempre configurado (nunca nulo) em produção
- Alterações no threshold refletidas imediatamente nos próximos cálculos do dashboard

## Dependências

---
- US: Configure Tech knowledge level options (Feature: Rules Configuration) — o threshold é selecionado a partir da lista de opções Tech cadastradas
- Feature: Pre-Sales Dashboard / Post-Sales Dashboard — o valor configurado aqui é utilizado como limiar nos cálculos de cobertura dos gráficos Tech

## Design

---
- Tela acessível apenas com `profile = Admin`
- Componente de seleção única (dropdown/combobox) com as opções da lista de conhecimento Tech
- Exibe ID + texto de cada opção (ex.: "3 — Extensive practice")
- Seguindo Design System: select com `--color-bg-input`, `radius-sm`, borda `--color-border`
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. O threshold Tech é um único valor selecionado dentre os IDs da lista de conhecimento Tech configurada.
2. Um usuário é considerado "coberto" em um item Tech quando o ID do nível de conhecimento selecionado por ele é >= ao ID do threshold configurado.
3. O campo não pode ficar sem seleção (obrigatório).
4. Quando a lista de opções Tech é editada (adição ou remoção de opções), verificar se o threshold ainda referencia um ID válido; caso contrário, resetar e exigir nova seleção.
5. Somente o Admin pode configurar o threshold.
6. A alteração é aplicada imediatamente nos próximos cálculos do dashboard.

## Critérios de Aceite

---
- [ ] A tela exibe um seletor de opções Tech para o threshold, com todas as opções da lista Tech configurada.
- [ ] O Admin consegue selecionar qualquer opção da lista como threshold.
- [ ] A seleção é persistida ao salvar.
- [ ] Os gráficos Tech do dashboard passam a usar o novo threshold nos cálculos após o salvamento.
- [ ] Não é possível salvar sem selecionar um threshold (campo obrigatório).
- [ ] Somente o Admin pode acessar e alterar essa configuração.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Lista de opções de conhecimento Tech implementada e persistida no banco.
- [ ] Estrutura de configuração de threshold definida no banco (tipo: 'tech', knowledge_level_id).
- [ ] Lógica de cálculo de cobertura documentada (usuários com nível >= threshold / total de usuários).

## Definição de Finalizado (DoD)

---
- [ ] Seleção e persistência do threshold Tech implementada.
- [ ] Dashboard Tech utilizando o threshold configurado nos cálculos de cobertura.
- [ ] Testes cobrindo: seleção do threshold, tentativa de salvar sem seleção e atualização dos cálculos após mudança.

## Nota Técnica (se aplicável):

---
- Armazenar em tabela de configurações gerais (ex.: `system_settings`) com chave `tech_coverage_threshold_id` referenciando o ID da opção de conhecimento Tech.
- O cálculo de cobertura: `COUNT(users where knowledge_level_id >= threshold_id) / COUNT(total users of team+type)`.
- Se uma opção referenciada como threshold for removida da lista Tech, o sistema deve invalidar o threshold e exigir nova configuração antes de exibir os dashboards.

## Sugestão de BDD para Testes

---
**Cenário 1 — Configuração do threshold:**
- **Dado que** a lista Tech tem as opções 0-4
- **Quando** o Admin seleciona o nível "3 — Extensive practice" como threshold e salva
- **Então** apenas usuários com nível de conhecimento >= 3 são contabilizados como cobertos nos gráficos Tech

**Cenário 2 — Campo obrigatório:**
- **Dado que** o Admin abre a configuração de threshold Tech sem selecionar nenhum valor
- **Quando** tenta salvar
- **Então** uma mensagem de erro é exibida indicando que o campo é obrigatório

**Cenário 3 — Impacto no dashboard:**
- **Dado que** o threshold Tech estava configurado como "2 — Limited practice"
- **Quando** o Admin altera para "3 — Extensive practice" e salva
- **Então** os valores das barras nos gráficos Tech do dashboard são recalculados com o novo threshold
