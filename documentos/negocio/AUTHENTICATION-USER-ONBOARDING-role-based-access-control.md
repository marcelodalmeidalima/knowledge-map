# Feature Title

Authentication & User Onboarding

---

# Story Title

Access only the screens and teams permitted by assigned profile and team

---

## Visão do Usuário

---
- **COMO** usuário autenticado (qualquer perfil)
- **DESEJO** acessar apenas as telas e funcionalidades correspondentes ao meu perfil e time atribuídos
- **PARA QUE** o sistema respeite as permissões do meu papel e eu não tenha acesso a informações de outros times ou funcionalidades restritas

## Objetivo da História

---
Implementar o controle de acesso baseado em perfil (RBAC) e em time, garantindo que cada usuário visualize na interface e consiga acessar apenas as telas autorizadas para o seu nível de permissão e equipe.

## Contexto

---
O sistema possui três perfis com diferentes escopos de acesso e telas exclusivas por time (Pre-Sales e Post-Sales). Sem controle de acesso implementado, qualquer usuário poderia acessar dados de outros times ou funcionalidades administrativas, comprometendo a integridade e confidencialidade dos dados de mapeamento de conhecimento.

## Visão de Negócio

---
O controle de acesso garante a segurança e integridade dos dados do time, assegura que informações de self-assessment sejam visíveis apenas para quem tem permissão, e simplifica a experiência do usuário ao exibir na interface somente as funcionalidades relevantes para seu papel — reduzindo ruído e risco de operação incorreta.

## Métricas de Sucesso

---
- Zero ocorrências de acesso não autorizado a rotas protegidas em ambiente de produção
- 100% das rotas da aplicação protegidas por validação de perfil e/ou time no servidor
- Sidebar renderiza exclusivamente os itens autorizados para cada combinação de perfil e time

## Dependências

---
- US-01 (Sign in to the system using Google SSO) — autenticação é pré-requisito para controle de acesso
- US-02 (Receive Frontline profile automatically upon first login) — o perfil deve existir para ser verificado
- Feature: User Configuration — atribuição de `team` e `profile` ao usuário pelo Admin habilita o acesso completo às telas

## Design

---
- A **sidebar** deve renderizar dinamicamente apenas os itens de navegação acessíveis ao perfil e time do usuário logado, seguindo as diretrizes do Design System (Seção 7.1 — Sidebar): item ativo com fundo `--color-bg-sidebar-active` e texto branco; itens não autorizados não devem aparecer na lista.
- Uma tela de **"Access Denied"** deve ser implementada para acessos diretos por URL a rotas não autorizadas, com layout alinhado ao Design System (fundo `--color-bg-page`, card centralizado com `--color-bg-card`, `shadow-sm`, `radius-md`).
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma para a tela de Access Denied e a sidebar por perfil.

## Regras de Negócio

---
**Permissões por perfil:**

| Tela                    | Frontline | Leadership | Admin |
|-------------------------|-----------|------------|-------|
| Self-Assessment         | ✅ (próprio time) | ✅ (próprio time) | ✅ |
| Mapping Configuration   | ❌        | ✅         | ✅    |
| Rules Configuration     | ❌        | ❌         | ✅    |
| User Configuration      | ❌        | ❌         | ✅    |
| Dashboard               | ✅ (próprio time) | ✅ (próprio time) | ✅ |

**Restrições por time:**
1. Usuários com `team` contendo apenas `Pre-Sales` acessam somente as telas de Self-Assessment e Dashboard do Pre-Sales.
2. Usuários com `team` contendo apenas `Post-Sales` acessam somente as telas de Self-Assessment e Dashboard do Post-Sales.
3. Usuários com `team = null` não podem acessar as telas de Self-Assessment nem de Dashboard — devem ver uma mensagem informando que um time precisa ser atribuído pelo administrador.
4. Acesso direto por URL a uma rota não autorizada deve resultar em redirecionamento para a tela "Access Denied".
5. A validação de acesso deve ocorrer tanto no servidor (middleware de rota) quanto na interface (renderização condicional da sidebar) — nunca apenas no cliente.

## Critérios de Aceite

---
- [ ] Usuário com `profile = Frontline` e `team = Pre-Sales` visualiza na sidebar apenas o item de navegação referente ao Pre-Sales Assessment.
- [ ] Usuário com `profile = Frontline` e `team = Post-Sales` visualiza na sidebar apenas o item de navegação referente ao Post-Sales Assessment.
- [ ] Usuário com `profile = Leadership` visualiza na sidebar os itens de Self-Assessment do seu time e o item "Mapping Configuration".
- [ ] Usuário com `profile = Admin` visualiza todos os itens de navegação na sidebar.
- [ ] Usuário com `team = null` que tenta acessar Self-Assessment ou Dashboard vê uma mensagem informando que um time precisa ser atribuído.
- [ ] Qualquer usuário que acessa diretamente por URL uma rota não permitida para seu perfil é redirecionado para a tela "Access Denied".
- [ ] A validação de acesso é implementada no servidor (middleware) — não é possível burlar o controle apenas manipulando o cliente.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] US-01 e US-02 implementadas e funcionais.
- [ ] Mapa completo de permissões por perfil e tela definido e aprovado (conforme tabela em Regras de Negócio).
- [ ] Estrutura de rotas da aplicação definida e documentada.
- [ ] Protótipo da tela "Access Denied" disponível.
- [ ] Token de sessão inclui os claims `profile` e `team` do usuário.

## Definição de Finalizado (DoD)

---
- [ ] Middleware de autorização implementado no servidor protegendo todas as rotas da aplicação.
- [ ] Sidebar renderiza dinamicamente conforme o perfil e time do usuário autenticado.
- [ ] Tela "Access Denied" implementada e acessível para qualquer tentativa de acesso não autorizado por URL.
- [ ] Mensagem exibida para usuário sem `team` atribuído ao tentar acessar Self-Assessment ou Dashboard.
- [ ] Testes de integração cobrindo: acesso autorizado por perfil, acesso negado por perfil, acesso negado por ausência de time e redirecionamento para "Access Denied".

## Nota Técnica (se aplicável):

---
- Implementar middleware de autorização no lado do servidor (ex.: `middleware.ts` no Next.js) para interceptar e validar todas as requisições a rotas protegidas antes do carregamento da página.
- A verificação de perfil e time deve acontecer **sempre no servidor** — a renderização condicional da sidebar no cliente é apenas UX, não segurança.
- Os claims `profile` e `team` devem estar incluídos no token JWT de sessão para permitir validação sem consulta ao banco em cada requisição.
- Estrutura sugerida para o token de sessão:
  ```json
  {
    "email": "user@example.com",
    "name": "User Name",
    "profile": "Frontline",
    "team": ["Pre-Sales"],
    "type": ["Tech"]
  }
  ```
- Definir uma rota padrão de redirecionamento por perfil (ex.: após login, Frontline é direcionado ao Self-Assessment do seu time; Admin ao Dashboard).

## Sugestão de BDD para Testes

---
**Cenário 1 — Frontline acessa apenas o próprio time:**
- **Dado que** o usuário autenticado tem `profile = Frontline` e `team = Pre-Sales`
- **Quando** acessa a aplicação
- **Então** a sidebar exibe apenas o item de navegação "Pre-Sales Assessment"

**Cenário 2 — Acesso negado por URL:**
- **Dado que** o usuário autenticado tem `profile = Frontline`
- **Quando** tenta acessar a rota `/admin/rules` diretamente pela URL
- **Então** o middleware bloqueia a requisição e o usuário é redirecionado para a tela "Access Denied"

**Cenário 3 — Admin acessa todas as telas:**
- **Dado que** o usuário autenticado tem `profile = Admin`
- **Quando** acessa a aplicação
- **Então** a sidebar exibe todos os itens de navegação disponíveis no sistema

**Cenário 4 — Usuário sem time tenta acessar Self-Assessment:**
- **Dado que** o usuário autenticado tem `profile = Frontline` e `team = null`
- **Quando** tenta acessar a tela de Self-Assessment
- **Então** vê uma mensagem informando que um time precisa ser atribuído pelo administrador para acessar essa funcionalidade
