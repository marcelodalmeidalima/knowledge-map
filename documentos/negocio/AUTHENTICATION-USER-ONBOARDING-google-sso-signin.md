# Feature Title

Authentication & User Onboarding

---

# Story Title

Sign in to the system using Google SSO

---

## Visão do Usuário

---
- **COMO** usuário da plataforma (qualquer perfil)
- **DESEJO** fazer login utilizando minha conta Google via SSO
- **PARA QUE** eu possa acessar o sistema de forma segura sem precisar criar ou gerenciar credenciais separadas

## Objetivo da História

---
Permitir que qualquer pessoa com uma conta Google autorizada acesse a plataforma por meio de autenticação SSO, eliminando o gerenciamento manual de senhas e reduzindo o atrito no acesso.

## Contexto

---
O sistema exige autenticação segura e de baixo atrito para um time interno. Utilizar Google SSO aproveita a infraestrutura de identidade já existente na organização (Google Workspace), garantindo que apenas usuários com conta válida acessem a plataforma.

## Visão de Negócio

---
Ao delegar a autenticação ao Google, o sistema elimina riscos associados ao gerenciamento próprio de senhas (vazamentos, resets, políticas de expiração), melhora a experiência de onboarding e garante rastreabilidade de acesso via logs do provedor.

## Métricas de Sucesso

---
- 100% dos acessos realizados exclusivamente via Google SSO
- Taxa de falha no fluxo de autenticação < 1%
- Tempo médio do fluxo de login (do clique ao redirecionamento) < 3 segundos

## Dependências

---
- Configuração do projeto OAuth 2.0 no Google Cloud Console (Client ID e Client Secret)
- Definição dos domínios de e-mail autorizados para login (whitelist de domínio, se aplicável)
- Infraestrutura de banco de dados disponível para criação do registro de usuário no primeiro login

## Design

---
- A tela de login deve apresentar um único botão "Sign in with Google" seguindo o estilo **Primary Button** do Design System (`--color-primary`, altura 36px, `radius-sm`)
- Fundo da página: `--color-bg-page`
- Logo do sistema centralizado acima do botão
- Informação não disponível no Documento de referência — solicitar ao desenvolvedor o link do protótipo no Figma.

## Regras de Negócio

---
1. Somente contas Google são aceitas para autenticação — nenhum outro provedor de identidade deve ser disponibilizado.
2. No primeiro login bem-sucedido, o sistema deve criar automaticamente um registro de usuário no banco de dados (ver US-02).
3. Em logins subsequentes, o sistema deve recuperar o registro existente do usuário sem criar duplicatas.
4. Se o fluxo OAuth falhar (recusa de permissão, erro de rede, token inválido), o usuário deve permanecer na tela de login com mensagem de erro visível.
5. Usuários com sessão ativa que acessam a URL de login devem ser redirecionados automaticamente para a tela principal.

## Critérios de Aceite

---
- [ ] A tela de login exibe o botão "Sign in with Google" e nenhum outro método de autenticação.
- [ ] Ao clicar em "Sign in with Google" e autorizar com uma conta válida, o usuário é redirecionado para a tela principal da aplicação autenticado.
- [ ] Ao recusar a autorização ou ocorrer falha no fluxo OAuth, o usuário permanece na tela de login e vê uma mensagem de erro clara.
- [ ] Um usuário com sessão ativa que acessa a URL de login é redirecionado automaticamente para a tela principal.
- [ ] O fluxo de login funciona corretamente nos navegadores: Chrome, Firefox, Edge e Safari.
- [ ] Nenhuma senha é armazenada no sistema — toda autenticação é delegada ao Google.

## Definição de Pronto para Desenvolvimento (DoR)

---
- [ ] Client ID e Client Secret do Google OAuth 2.0 configurados e disponíveis via variáveis de ambiente.
- [ ] Domínios de e-mail autorizados para login definidos e documentados.
- [ ] Estrutura da tabela de usuários no banco de dados definida (mínimo: id, email, name, picture, profile, team, type, created_at).
- [ ] Protótipo da tela de login disponível e aprovado.
- [ ] US-02 definida e priorizada (dependência de criação do registro no primeiro login).

## Definição de Finalizado (DoD)

---
- [ ] Login via Google SSO funcional em ambiente de produção.
- [ ] Registro de usuário criado automaticamente no banco no primeiro login.
- [ ] Redirecionamento correto para a tela principal após autenticação.
- [ ] Mensagem de erro exibida corretamente em caso de falha no fluxo OAuth.
- [ ] Testes unitários e de integração cobrindo: login com sucesso, falha no OAuth e sessão já ativa.
- [ ] Nenhuma credencial sensível (Client Secret, tokens) exposta no frontend.

## Nota Técnica (se aplicável):

---
- Utilizar biblioteca de autenticação OAuth 2.0 compatível com o stack do projeto (ex.: NextAuth.js para Next.js).
- Armazenar apenas os dados mínimos necessários do perfil Google: `name`, `email` e `picture`.
- Implementar PKCE (Proof Key for Code Exchange) para segurança adicional no fluxo OAuth.
- Tokens de sessão devem incluir os claims `profile` e `team` para uso no controle de acesso (ver US-03), evitando consultas ao banco a cada requisição.
- Implementar proteção CSRF no callback de autenticação.

## Sugestão de BDD para Testes

---
**Cenário 1 — Login bem-sucedido:**
- **Dado que** o usuário não está autenticado e acessa a aplicação
- **Quando** ele clica em "Sign in with Google" e autoriza com uma conta Google válida
- **Então** o sistema cria (ou recupera) o registro do usuário, inicia a sessão e redireciona para a tela principal

**Cenário 2 — Login com sessão já ativa:**
- **Dado que** o usuário já está autenticado e possui sessão ativa
- **Quando** ele acessa a URL da tela de login diretamente
- **Então** o sistema redireciona automaticamente para a tela principal sem exibir o fluxo de login

**Cenário 3 — Falha no fluxo OAuth:**
- **Dado que** o usuário está na tela de login
- **Quando** ele recusa a autorização ou ocorre um erro no fluxo OAuth
- **Então** o usuário permanece na tela de login e uma mensagem de erro é exibida
