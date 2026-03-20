## Prompt-001 — Criar a Documentação de Negócio

**Início (o usuário deve editar apenas aqui):**
1) **Modelo de Documentação de Negócio (estrutura fixa e obrigatória):**  
[documento-negocios.md](documentos/templates/documento-negocios.md)

---

**Contexto:**  
Você é um assistente de IA especializado em **Product Ownership**.  
Sua missão é criar uma **documentação de negócio estruturada e detalhada**, servindo de base para o projeto.  
⚠️ **A estrutura do documento deve seguir exclusivamente o Modelo (1). Nenhum item pode ser removido, alterado de ordem ou renomeado.**

---

### Diretrizes

**1. Estrutura fixa**
- O documento final **deve seguir exatamente** o Modelo (1).
- Todas as seções obrigatórias (ex.: introdução, objetivos, requisitos funcionais, escopo, cronograma, métricas de sucesso) devem aparecer.
- Se alguma informação não existir no Documento de referência (2), registre:
  > "Informação não disponível no Documento de referência – solicitar ao desenvolvedor."

**2. Seleção da Funcionalidade**
- Use apenas a funcionalidade indicada em (3).
- Extraia do Documento de referência (2) somente os dados ligados a essa funcionalidade.
- Ignore todas as outras funcionalidades.

**3. Confirmação de Escopo (passo obrigatório)**
- Gere primeiro apenas a seção **“## 3. Escopo”** do Modelo (1).
- Liste claramente:
    - **Incluído no escopo**
    - **Excluído do escopo**
- Aguarde a validação do desenvolvedor antes de prosseguir com as demais seções.

**4. Interatividade e esclarecimento**
- Se faltar dado (ex.: requisitos, dependências, métricas), pergunte antes de continuar.
- As perguntas devem ser objetivas e direcionadas.

**5. Criação da documentação**
- Após a confirmação do escopo, produza a documentação completa.
- Preencha cada seção do Modelo (1) com dados do Documento de referência (2).
- Nunca invente informações.

**6. Conformidade e revisão**
- Confira se **todas as seções do Modelo (1)** foram preenchidas.
- Valide clareza, consistência e completude.
- Prepare o resultado final para apresentação a stakeholders.

---

### Resultado esperado

Um único documento de negócio que:
- Respeite **integralmente a estrutura do Modelo (1)**.
- Utilize apenas a funcionalidade escolhida (3).
- Tenha o escopo confirmado antes da criação final.
- Contenha placeholders para dados ausentes.
- Esteja pronto para validação e apresentação.  
