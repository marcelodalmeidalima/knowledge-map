# SYSTEM RULES — Regras de Ouro do Ambiente

> Estas instruções funcionam como **restrições invioláveis**.
> Toda geração de código, decisão arquitetural e fluxo de desenvolvimento deve estar em conformidade com este documento.
> Em caso de conflito entre uma solicitação pontual e estas regras, **as regras prevalecem**.

---

## Seção 1 — Perfil do Sistema

| Atributo         | Valor                              |
|------------------|------------------------------------|
| Tipo             | SaaS / Plataforma Web              |
| Escala esperada  | Pequena (< 1.000 usuários)         |
| Stack principal  | Node.js + TypeScript               |
| Banco de dados   | PostgreSQL                         |
| Domínios         | Múltiplos, baixa complexidade      |

---

## Seção 2 — Padrão Arquitetural

### Decisão: **MVC em Camadas (Layered MVC)**

Para um SaaS de pequeno porte com múltiplos domínios simples e stack Node.js/TypeScript, o padrão mais adequado é o **MVC estruturado em camadas**, sem o overhead da Clean Architecture completa, mas com separação clara de responsabilidades que permite crescimento futuro.

### Estrutura de Pastas Obrigatória

```
src/
├── config/           # Variáveis de ambiente, conexão com banco, etc.
├── modules/          # Um diretório por domínio de negócio
│   └── [dominio]/
│       ├── controller.ts     # Recebe a requisição HTTP, delega para o service
│       ├── service.ts        # Regras de negócio
│       ├── repository.ts     # Acesso ao banco de dados
│       ├── dto.ts            # Tipos de entrada/saída (Data Transfer Objects)
│       └── [dominio].test.ts # Testes unitários e de integração
├── shared/           # Utilitários, middlewares, erros customizados
│   ├── errors/
│   ├── middlewares/
│   └── utils/
├── routes/           # Definição central de rotas (agrupa os controllers)
├── database/
│   ├── migrations/   # Migrações de banco de dados
│   └── seeds/        # Dados iniciais para desenvolvimento
└── app.ts            # Bootstrap da aplicação
```

### Regras de Camadas

- **Controller** → só lida com HTTP (request/response). Nunca contém lógica de negócio.
- **Service** → toda regra de negócio fica aqui. Nunca acessa o banco diretamente.
- **Repository** → única camada que fala com o banco. Nunca contém regras de negócio.
- **DTO** → define contratos de entrada e saída. Usado em controllers e services.

---

## Seção 3 — Protocolo de Commits

Todo commit **inicial** de uma feature realizado pela IA deve seguir obrigatoriamente o padrão:

```
feat: #<ID> first commit by flow
```

### Padrão geral de commits (Conventional Commits)

```
<tipo>(<escopo>): <descrição curta>

feat:     nova funcionalidade
fix:      correção de bug
refactor: refatoração sem mudança de comportamento
test:     adição ou ajuste de testes
docs:     alterações em documentação
chore:    configurações, build, dependências
```

**Exemplos:**
```
feat: #42 first commit by flow
feat(auth): adiciona endpoint de login com JWT
fix(users): corrige validação de e-mail duplicado
test(payments): adiciona testes de integração para checkout
```

---

## Seção 4 — Validação por Testes

A geração de código é considerada **incompleta** sem os testes correspondentes.

### Critérios de conclusão (Definition of Done)

- [ ] Código implementado conforme a arquitetura definida
- [ ] Testes unitários escritos para o `service.ts` do módulo
- [ ] Testes de integração escritos para os endpoints do `controller.ts`
- [ ] Build limpo (`tsc` sem erros)
- [ ] 100% de cobertura nos cenários descritos no requisito

### Ferramentas obrigatórias de teste

| Ferramenta   | Uso                                        |
|--------------|--------------------------------------------|
| **Vitest**   | Framework de testes unitários e integração |
| **Supertest**| Testes HTTP dos controllers                |
| **faker-js** | Geração de dados de teste                  |

### Comando de execução

```bash
npm run test          # Executa todos os testes
npm run test:coverage # Executa com relatório de cobertura
```

---

## Seção 5 — Contratos de API

Toda API HTTP deve seguir o padrão **REST** com as seguintes convenções:

### Estrutura de resposta padrão

```typescript
// Sucesso
{
  "data": <payload>,
  "message": "string opcional"
}

// Erro
{
  "error": {
    "code": "SNAKE_CASE_CODE",
    "message": "Mensagem legível para o usuário"
  }
}
```

### Códigos HTTP obrigatórios

| Situação                    | Código |
|-----------------------------|--------|
| Leitura bem-sucedida        | 200    |
| Criação bem-sucedida        | 201    |
| Sem conteúdo (delete)       | 204    |
| Dados inválidos             | 400    |
| Não autenticado             | 401    |
| Sem permissão               | 403    |
| Recurso não encontrado      | 404    |
| Erro interno do servidor    | 500    |

---

## Seção 6 — Banco de Dados

- ORM obrigatório: **Prisma**
- Toda mudança de schema deve gerar uma **migration** (nunca alterar o banco diretamente)
- Nomear tabelas no **plural e snake_case**: `users`, `payment_plans`, `audit_logs`
- Toda tabela deve ter os campos: `id`, `created_at`, `updated_at`
- Nunca deletar registros fisicamente sem justificativa — usar **soft delete** (`deleted_at`)

---

## Seção 7 — Segurança

- Nunca expor stack trace em respostas de produção
- Variáveis sensíveis **sempre** em `.env` (nunca hardcoded)
- Autenticação via **JWT** com refresh token
- Senhas sempre com hash **bcrypt** (rounds ≥ 12)
- Validação de inputs obrigatória em todos os endpoints (usar **Zod**)
- Rate limiting ativo nas rotas públicas

---

## Seção 8 — Documento Técnico de Referência

> Esta seção deve ser preenchida com o documento de especificação do sistema quando disponível.
> Toda geração de código deve consultar este documento como fonte de verdade de negócio.

- [ ] Especificação funcional (histórias de usuário / requisitos)
- [ ] Diagrama de entidades (ERD)
- [ ] Diagrama de fluxo das features principais
- [ ] Definição dos perfis de usuário e permissões
- [ ] Regras de negócio por módulo

---

## Seção 9 — Convenções de Código

- Linguagem: **TypeScript estrito** (`"strict": true` no tsconfig)
- Formatação: **Prettier** com configuração no repositório
- Linting: **ESLint** com regras para TypeScript
- Imports: sempre absolutos via paths configurados no tsconfig (`@/modules/...`)
- Nunca usar `any` — usar `unknown` quando o tipo é incerto
- Funções assíncronas sempre com `async/await` (nunca `.then().catch()` encadeado)

---

## Seção 10 — Fluxo de Trabalho com a IA

1. Toda nova feature começa com a descrição do **requisito de negócio**
2. A IA propõe a estrutura de arquivos antes de escrever código
3. O código é gerado **módulo por módulo**, seguindo a estrutura da Seção 2
4. Os testes são gerados **junto com o código**, nunca depois
5. A IA executa os testes e reporta o resultado antes de considerar a tarefa concluída
6. O commit segue o padrão da Seção 3

---

## Seção 11 - Design System

O design system da aplicação deve sempre considerar os direcionamentos do arquivo [documentos\definicoes\DESIGN_SYSTEM.md]

---

*Última atualização: 2026-03-18*
