# DESIGN SYSTEM — Regras de Ouro de Interface

> Este documento é a fonte de verdade para toda decisão visual do sistema.
> Nenhum componente, tela ou estilo deve ser criado sem estar em conformidade com estas diretrizes.

---

## Seção 1 — Identidade Visual

| Atributo         | Valor                                      |
|------------------|--------------------------------------------|
| Estilo           | Moderno / SaaS — clean, data-focused       |
| Modo padrão      | Light mode                                 |
| Dark mode        | Suportado (tokens preparados)              |
| Biblioteca base  | shadcn/ui + Radix UI + Tailwind CSS        |
| Tipografia       | Inter (Google Fonts)                       |

---

## Seção 2 — Paleta de Cores

### Cores Primárias

| Token                  | Light mode  | Dark mode   | Uso                                      |
|------------------------|-------------|-------------|------------------------------------------|
| `--color-primary`      | `#1E2A4A`   | `#4A7FD4`   | Botões primários, sidebar ativa, CTA     |
| `--color-primary-hover`| `#16213A`   | `#5A8FE4`   | Hover de botões primários                |
| `--color-primary-fg`   | `#FFFFFF`   | `#FFFFFF`   | Texto sobre fundo primário               |

### Cores de Background

| Token                    | Light mode  | Dark mode   | Uso                                      |
|--------------------------|-------------|-------------|------------------------------------------|
| `--color-bg-page`        | `#F0F2F5`   | `#0F1117`   | Fundo geral da página                    |
| `--color-bg-card`        | `#FFFFFF`   | `#1A1F2E`   | Cards, painéis, modais                   |
| `--color-bg-sidebar`     | `#FFFFFF`   | `#141824`   | Sidebar de navegação                     |
| `--color-bg-sidebar-active`| `#1E2A4A` | `#1E2A4A`   | Item ativo na sidebar                    |
| `--color-bg-input`       | `#FFFFFF`   | `#1E2535`   | Inputs, selects, date pickers            |

### Cores de Texto

| Token                  | Light mode  | Dark mode   | Uso                                      |
|------------------------|-------------|-------------|------------------------------------------|
| `--color-text-primary` | `#1A1F36`   | `#E8EAF0`   | Títulos, labels, texto principal         |
| `--color-text-secondary`| `#6B7280`  | `#9CA3AF`   | Subtítulos, descrições, placeholders     |
| `--color-text-disabled`| `#D1D5DB`   | `#374151`   | Elementos desabilitados                  |

### Cores de Borda

| Token                  | Light mode  | Dark mode   | Uso                                      |
|------------------------|-------------|-------------|------------------------------------------|
| `--color-border`       | `#E5E7EB`   | `#2D3748`   | Bordas de cards, inputs, dividers        |
| `--color-border-focus` | `#1E2A4A`   | `#4A7FD4`   | Borda de input em foco                   |

### Cores Semânticas

| Token                  | Hex         | Uso                                      |
|------------------------|-------------|------------------------------------------|
| `--color-success`      | `#10B981`   | Sucesso, confirmações, status positivo   |
| `--color-warning`      | `#F59E0B`   | Alertas, atenção                         |
| `--color-danger`       | `#EF4444`   | Erros, exclusões, ações destrutivas      |
| `--color-info`         | `#4A90D9`   | Banners informativos, tooltips           |

### Cores de Gráficos (Chart Palette)

| Token                  | Hex         | Uso                                      |
|------------------------|-------------|------------------------------------------|
| `--color-chart-1`      | `#E879A0`   | Barras — Potential Points (rosa/magenta) |
| `--color-chart-2`      | `#5B8DEF`   | Barras — Activated Points (azul médio)  |
| `--color-chart-3`      | `#F87171`   | Barras — Team Size (vermelho/coral)      |
| `--color-chart-4`      | `#8B5CF6`   | Linhas cumulativas (roxo)                |
| `--color-chart-5`      | `#6366F1`   | Linhas secundárias (índigo)              |

### Cores de Acento / Badge

| Token                  | Hex         | Uso                                      |
|------------------------|-------------|------------------------------------------|
| `--color-badge-new`    | `#EF4444`   | Badge "NEW", novidades                   |
| `--color-badge-info`   | `#3B82F6`   | Badge informativo                        |

---

## Seção 3 — Tipografia

**Fonte:** `Inter` — importar via Google Fonts ou `next/font/google`

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
```

### Escala Tipográfica

| Token              | Tamanho | Peso  | Line Height | Uso                              |
|--------------------|---------|-------|-------------|----------------------------------|
| `text-xs`          | 11px    | 400   | 16px        | Labels de gráfico, captions      |
| `text-sm`          | 12px    | 400   | 18px        | Texto secundário, descrições     |
| `text-base`        | 14px    | 400   | 20px        | Corpo de texto padrão            |
| `text-md`          | 14px    | 500   | 20px        | Labels de formulário, nav items  |
| `text-lg`          | 16px    | 600   | 24px        | Subtítulos de seção              |
| `text-xl`          | 20px    | 600   | 28px        | Títulos de página                |
| `text-metric-sm`   | 20px    | 700   | 28px        | Número de métrica secundário     |
| `text-metric-lg`   | 32px    | 700   | 40px        | Número de métrica principal      |

> **Padrão de métricas:** o número inteiro usa `text-metric-lg` e o decimal usa `text-lg` como sobrescrito — igual ao padrão `13.⁶¹` observado no print.

---

## Seção 4 — Espaçamento

Sistema baseado em múltiplos de **4px** (padrão Tailwind).

| Token     | Valor | Uso típico                          |
|-----------|-------|-------------------------------------|
| `space-1` | 4px   | Gap mínimo entre ícone e label      |
| `space-2` | 8px   | Padding interno de badges, chips    |
| `space-3` | 12px  | Padding de itens de lista           |
| `space-4` | 16px  | Padding interno de cards (padrão)   |
| `space-5` | 20px  | Gap entre cards                     |
| `space-6` | 24px  | Padding de seções                   |
| `space-8` | 32px  | Espaçamento entre blocos maiores    |

---

## Seção 5 — Bordas e Sombras

### Border Radius

| Token          | Valor  | Uso                                        |
|----------------|--------|--------------------------------------------|
| `radius-sm`    | 4px    | Inputs, selects, badges pequenos           |
| `radius-md`    | 8px    | Cards, dropdowns, tooltips                 |
| `radius-lg`    | 12px   | Modais, painéis laterais                   |
| `radius-full`  | 9999px | Toggle buttons pill, avatares, badges pill |

### Sombras

| Token          | Valor CSS                               | Uso                          |
|----------------|-----------------------------------------|------------------------------|
| `shadow-sm`    | `0 1px 3px rgba(0,0,0,0.06)`           | Cards em repouso             |
| `shadow-md`    | `0 4px 12px rgba(0,0,0,0.08)`          | Cards em hover, dropdowns    |
| `shadow-lg`    | `0 8px 24px rgba(0,0,0,0.12)`          | Modais, popovers             |

---

## Seção 6 — Layout

### Grid e Estrutura de Página

```
┌──────────────────────────────────────────────────────┐
│  Topbar (altura: 56px, fixo)                         │
├───────────────┬──────────────────────────┬───────────┤
│               │                          │           │
│  Sidebar      │  Conteúdo principal      │  Painel   │
│  (200px fixo) │  (flex, cresce)          │  lateral  │
│               │                          │  (280px,  │
│               │                          │  opcional)│
│               │                          │           │
└───────────────┴──────────────────────────┴───────────┘
```

| Elemento          | Largura    | Comportamento                     |
|-------------------|------------|-----------------------------------|
| Sidebar           | 200px      | Fixa, colapsável para ícones      |
| Painel de filtros | 280px      | Colapsável, toggle pelo header    |
| Topbar            | 100%       | Fixa no topo, z-index elevado     |
| Conteúdo          | flex: 1    | Ocupa o espaço restante           |
| Card grid         | 12 colunas | Responsivo (gap: 20px)            |

---

## Seção 7 — Componentes

### 7.1 Sidebar

- Fundo: `--color-bg-sidebar`
- Item ativo: fundo `--color-bg-sidebar-active`, texto branco, ícone branco
- Item hover: fundo levemente cinza (`hover:bg-gray-100`)
- Estrutura: ícone (20px) + label, espaçamento `space-3` vertical
- Rodapé: avatar + nome do usuário + organização
- Badge "NEW": pill vermelho `--color-badge-new`, texto branco, `text-xs`

### 7.2 Cards de Métricas

```
┌────────────────────────────────┐
│  Label da métrica              │
│                                │
│  32⁰⁷                          │
│  unidade/contexto              │
└────────────────────────────────┘
```

- Fundo: `--color-bg-card`, sombra `shadow-sm`
- Padding: `space-6`
- Radius: `radius-md`
- Número principal: `text-metric-lg`
- Decimal em sobrescrito: `text-lg`, alinhado ao topo do número
- Label: `text-sm`, `--color-text-secondary`
- Unidade: `text-xs`, `--color-text-secondary`

### 7.3 Botões

| Variante     | Background           | Texto    | Border            | Uso                     |
|--------------|----------------------|----------|-------------------|-------------------------|
| Primary      | `--color-primary`    | branco   | nenhuma           | CTA principal (Apply)   |
| Secondary    | transparente         | primário | `--color-border`  | Ações secundárias       |
| Ghost        | transparente         | primário | nenhuma           | Ações terciárias, nav   |
| Destructive  | `--color-danger`     | branco   | nenhuma           | Deletar, ações críticas |
| Outline      | transparente         | primário | `--color-primary` | Toggle selecionado      |

- Altura padrão: 36px
- Padding horizontal: 16px
- Radius: `radius-sm` (padrão), `radius-full` (pill/toggle)
- Sempre com estado `disabled`, `hover`, `focus` definidos

### 7.4 Toggle de Opções (Pill)

- Par de botões pill com borda
- Selecionado: fundo `--color-primary`, texto branco
- Não selecionado: fundo transparente, texto `--color-text-primary`, borda
- Radius: `radius-full`
- Referência: toggles "Development Team Size / All Team Size" do print

### 7.5 Inputs e Selects

- Altura: 36px
- Padding: `space-3` horizontal
- Radius: `radius-sm`
- Borda: `--color-border`
- Foco: borda `--color-border-focus`, outline none
- Placeholder: `--color-text-secondary`
- Ícone de calendário/chevron: `--color-text-secondary`, 16px

### 7.5.1 Dropdown / Popover de Opções

Container flutuante que aparece ao abrir um Select, MultiSelect ou Combobox:

- **Fundo: `--color-bg-card` com opacidade 100%** — nunca usar `bg-popover` (token Radix) diretamente, pois pode resultar em fundo transparente dependendo da configuração do tema; isso se aplica tanto ao `SelectContent` (`ui/select.tsx`) quanto a qualquer popover/dropdown customizado
- Borda: `--color-border`
- Sombra: `shadow-md`
- Radius: `radius-md`
- z-index: `z-50` (Tailwind) para sobrepor qualquer conteúdo abaixo
- Posicionamento: `absolute`, `mt-1` abaixo do trigger

### 7.6 Banner de Alerta / Info

```
┌─────────────────────────────────────────── [x] ──┐
│  ⓘ  Título em negrito                             │
│     Mensagem descritiva do alerta                 │
└───────────────────────────────────────────────────┘
```

- Fundo: `--color-info` com opacidade 15% (`bg-blue-50` no Tailwind)
- Borda esquerda: 4px sólida `--color-info`
- Ícone: azul, 20px
- Título: `text-md`, cor `--color-info`
- Texto: `text-sm`, `--color-text-primary`
- Botão de fechar: canto superior direito, ícone X

### 7.7 Cabeçalho de Seção

- Título da seção: `text-xl`, `--color-text-primary`
- Ícone ao lado do título: 20px, `--color-text-secondary`
- Ações alinhadas à direita (botões, toggles)
- Separador abaixo: `--color-border`, 1px

### 7.8 Topbar

- Altura: 56px, fundo `--color-bg-card`, borda inferior `--color-border`
- Lado esquerdo: logo + nome da seção atual
- Lado direito: ícone de notificação + avatar do usuário + menu de apps (grid)
- Subtexto abaixo: "Last updated at..." em `text-xs`, `--color-text-secondary`

---

## Seção 8 — Ícones

- Biblioteca: **Lucide React** (padrão shadcn/ui)
- Tamanho padrão: **20px** (stroke 1.5px)
- Tamanho pequeno: **16px** (inline com texto)
- Tamanho grande: **24px** (destaques, estados vazios)
- Cor: herda de `currentColor` — nunca hardcoded

---

## Seção 9 — Gráficos

- Biblioteca: **Recharts** (padrão shadcn/ui charts)
- Paleta de cores: usar tokens `--color-chart-1` a `--color-chart-5` (Seção 2)
- Grid de fundo: linhas horizontais suaves, cor `--color-border`
- Tooltip: fundo `--color-bg-card`, sombra `shadow-md`, radius `radius-md`
- Legenda: abaixo ou acima do gráfico, `text-xs`, ícone quadrado 10px
- Eixos: `text-xs`, `--color-text-secondary`
- Dual axis: eixo Y esquerdo (pontos) + eixo Y direito (tamanho de time)

---

## Seção 10 — Responsividade

| Breakpoint | Largura   | Comportamento                                   |
|------------|-----------|-------------------------------------------------|
| `sm`       | 640px     | Stack de cards em 1 coluna                      |
| `md`       | 768px     | Sidebar colapsa para ícones                     |
| `lg`       | 1024px    | Layout completo de 3 colunas                    |
| `xl`       | 1280px    | Conteúdo com largura máxima de `1200px`         |

> Para a fase inicial (< 1.000 usuários), o foco é **desktop first**. Mobile é secundário.

---

## Seção 11 — Dark Mode

- Implementado via **Tailwind `dark:` classes** + `class` strategy no `tailwind.config`
- Token de ativação: classe `.dark` no elemento `<html>`
- Todos os tokens de cor têm equivalente dark (ver Seção 2)
- Nunca usar cores hardcoded — sempre via variáveis CSS ou tokens Tailwind

```js
// tailwind.config.ts
export default {
  darkMode: 'class',
  // ...
}
```

---

## Seção 12 — Acessibilidade

- Contraste mínimo: **4.5:1** para texto normal, **3:1** para texto grande (WCAG AA)
- Todo elemento interativo deve ter estado `:focus-visible` visível
- Ícones decorativos: `aria-hidden="true"`
- Ícones funcionais: `aria-label` obrigatório
- Inputs sempre associados a `<label>` ou `aria-label`
- Modais com `role="dialog"` e foco trapeado

---

*Última atualização: 2026-03-19*
*Referência visual: print CI&T Flow — Productivity Dashboard*
