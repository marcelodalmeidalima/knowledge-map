# Feature Title

Rules Configuration

---

# Story Title

Configure health level percentage ranges per weight option

---

## Visão do Usuário

---
- **COMO** Admin
- **DESEJO** configurar os ranges percentuais de cada nível de saúde (On Track, Warning, Critical) para cada peso do sistema
- **PARA QUE** os gráficos do dashboard exibam as cores de saúde corretas com base nos critérios definidos pelo time de liderança

## Objetivo da História

---
Permitir que o Admin defina, para cada peso (0, 1, 2, 3), os intervalos percentuais que determinam se uma categoria ou item está em estado On Track (verde), Warning (amarelo) ou Critical (vermelho), alimentando a lógica de coloração dos gráficos do dashboard.

## Contexto

---
Os gráficos de cobertura no dashboard precisam de referências numéricas para categorizar cada barra com uma cor de saúde. Esses critérios variam conforme o nível de importância (peso) do item: um item Mandatory (peso 3) exige cobertura maior para estar "On Track" do que um item Good to have (peso 1). O sistema deve ser inicializado com ranges padrão.

## Visão de Negócio

---
Ranges de saúde bem configurados permitem que a liderança identifique rapidamente quais categorias e itens do mapeamento precisam de atenção, tornando o dashboard um instrumento efetivo para priorização de desenvolvimento do time.

## Métricas de Sucesso

---
- 100% dos pesos com ranges configurados (sem gap ou sobreposição)
- Cores dos gráficos no dashboard refletindo corretamente os ranges configurados após qualquer atualização

## Dependências

---
- US: Configure weight label texts (Feature: Rules Configuration) — os pesos referenciados aqui são os mesmos configurados nessa US
- Feature: Pre-Sales Dashboard / Post-Sales Dashboard — os ranges configurados aqui determinam a cor de cada barra nos gráficos

## Design

---
- Tela acessível apenas com `profile = Admin`
- Para cada peso (0, 1, 2, 3), exibir três linhas de configuração: On Track, Warning, Critical
- Cada linha com campos de entrada para % mínima e % máxima (ou campo de range visual)
- Campos nulos permitidos para Critical quando não aplicável (ex.: peso 1 padrão não tem Critical)
- Seguindo Design System: inputs com `--color-bg-input`, `radius-sm`; indicadores visuais de cor usando `--color-success` (On Track), `--color-warning` (Warning), `--color-danger` (Critical)
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. Para cada peso (0, 1, 2, 3), devem ser configurados ranges para os níveis: On Track, Warning e Critical.
2. O nível Critical pode ser nulo quando não aplicável para um dado peso.
3. Os ranges de um mesmo peso não podem se sobrepor.
4. Os ranges devem cobrir de 0% a 100% sem lacunas (exceto quando Critical é nulo, neste caso Warning cobre de 0% ao limite de On Track).
5. Os valores padrão do sistema ao ser inicializado são:
   - **Peso 1:** On Track: 40%-100% | Warning: 0%-39% | Critical: nulo
   - **Peso 2:** On Track: 60%-100% | Warning: 40%-59% | Critical: 0%-39%
   - **Peso 3:** On Track: 80%-100% | Warning: 50%-79% | Critical: 0%-49%
   - **Peso 0 (Not applicable):** não participar dos cálculos de saúde — tratamento especial.
6. Somente o Admin pode alterar os ranges.
7. As alterações são aplicadas imediatamente nos próximos cálculos do dashboard.

## Critérios de Aceite

---
- [ ] A tela exibe os campos de range para On Track, Warning e Critical para cada peso (1, 2 e 3).
- [ ] Os ranges padrão são carregados corretamente na inicialização do sistema.
- [ ] O Admin consegue editar os ranges de cada nível para cada peso.
- [ ] O sistema valida que os ranges não se sobrepõem e não deixam lacunas (0%-100%).
- [ ] O campo Critical pode ser configurado como nulo/vazio.
- [ ] Após salvar, os dashboards passam a utilizar os novos ranges para coloração das barras.
- [ ] Somente o Admin pode acessar e alterar essa tela.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Estrutura da tabela de health ranges definida no banco (weight_id, level, min_percent, max_percent).
- [ ] Seed de dados padrão definido conforme valores acima.
- [ ] Regras de validação (sem sobreposição, sem lacuna) documentadas.

## Definição de Finalizado (DoD)

---
- [ ] Configuração de ranges por peso implementada e salvando corretamente no banco.
- [ ] Validação de sobreposição e lacuna implementada.
- [ ] Seed de dados padrão aplicado na inicialização.
- [ ] Dashboard utilizando os ranges configurados para coloração das barras.
- [ ] Testes cobrindo: edição bem-sucedida, validação de sobreposição, Critical nulo e carga dos valores padrão.

## Nota Técnica (se aplicável):

---
- Armazenar em tabela (ex.: `health_ranges`) com campos: `weight_id` (FK), `level` (enum: 'on_track', 'warning', 'critical'), `min_percent` (int, nullable), `max_percent` (int, nullable).
- O peso 0 (Not applicable) deve ser ignorado nos cálculos de saúde — itens com peso 0 não entram no cálculo de cor das categorias.
- A validação de ranges deve ocorrer no backend antes da persistência.

## Sugestão de BDD para Testes

---
**Cenário 1 — Edição bem-sucedida:**
- **Dado que** o Admin está na tela Rules Configuration, seção de health ranges
- **Quando** altera o On Track do peso 2 para 70%-100% e Warning para 40%-69% e salva
- **Então** os novos ranges são persistidos e os gráficos do dashboard passam a usar os novos valores

**Cenário 2 — Validação de sobreposição:**
- **Dado que** o Admin configura On Track: 60%-100% e Warning: 50%-80% para o peso 2
- **Quando** tenta salvar
- **Então** uma mensagem de erro indica que os ranges se sobrepõem

**Cenário 3 — Valores padrão na inicialização:**
- **Dado que** o sistema foi inicializado
- **Quando** o Admin acessa a seção de health ranges
- **Então** os valores padrão estão configurados conforme especificado
