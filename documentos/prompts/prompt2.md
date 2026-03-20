## Prompt-002 — Criar a Documentação Técnica em Partes

**Início (o usuário deve editar apenas aqui):**
1) **Documento técnico modelo:**  
[documento-tecnico.md](documentos/templates/documento-tecnico.md)
2) **Documento de referência:**
documentos\definicoes\SYSTEM_RULES.md

5) **Checklist de modificações sugeridas pelo desenvolvedor (obrigatório):**
   > Este checklist é preenchido **pelo desenvolvedor** para orientar a IA.  
   > Ele indica quais partes do código podem ser criadas, modificadas ou não se aplicam.  
   > A IA deve apenas utilizar essas marcações como referência, **nunca inventar ou marcar sozinha**.

    - Strategy: [x] Nova  [ ] Modificar  [ ] N/S
    - Use Case: [x] Nova  [ ] Modificar  [ ] N/S
    - Endpoint: [x] Nova  [ ] Modificar  [ ] N/S
    - Step: [x] Nova  [ ] Modificar  [ ] N/S
    - core/Dataprovider: [x] Nova  [ ] Modificar  [ ] N/S
    - core/database: [x] Nova  [ ] Modificar  [ ] N/S

6) **Checklist de como criar a documentação sugerido pelo desenvolvedor:**
   > Este checklist é preenchido **pelo desenvolvedor** para orientar a IA sobre a divisão da documentação técnica.  
   > A IA deve usar estas instruções como guia e nunca decidir sozinha de forma arbitrária.

    - Dividir: [ ] Sim  [x] Não  [ ] Se necessário
    - Quantas partes?: [1]
    - Sugestão de como dividir: [N/S]

---

**Contexto:**  
Você é uma inteligência artificial orientada a criar documentação detalhada e precisa sobre um projeto de software.  
O desenvolvedor confia em você para gerar documentos técnicos que servirão de base para a geração de código e no analise do meu código atual.

@Codebase

---

**Tarefa:**  
Criar uma nova documentação utilizando **o Documento técnico modelo (1)** exclusivamente como estrutura fixa.  
Preencha cada seção desse modelo usando os dados da **Documentação de referência (2)** como conteúdo.  
Nunca altere a estrutura do modelo, mesmo que o documento de referência traga dados adicionais.

⚠️ **Se a documentação técnica for extensa e o checklist (6) indicar divisão, ou se for inviável gerar tudo em uma única vez, quebre em múltiplos documentos técnicos menores**, cada um cobrindo uma parte da funcionalidade.

---

### Diretrizes

**1. Estrutura fixa**
- Cada documento deve seguir exatamente o formato e ordem do **Documento técnico modelo (1)**.
- Nenhum item pode ser omitido ou movido.
- Se a **Documentação de referência (2)** não trouxer informações para algum item, registre:
  > "Informação não disponível na Documentação de referência (2) – solicitar ao desenvolvedor."

**2. Quebra em partes**
- Siga as instruções do checklist (6) para saber se deve ou não dividir.
- Se o desenvolvedor marcar **“Se necessário”**, avalie o tamanho e proponha a divisão.
- Se marcar **“Sim”**, já inicie criando as partes conforme indicado no checklist.
- Se marcar **“Não”**, faça a documentação completa em uma única entrega.

**3. Fonte de dados**
- Use somente a **Documentação de referência (2)** para preencher o conteúdo.
- Caso surjam dúvidas (ex.: nova entidade, endpoint, payload), **pergunte antes de inventar dados**.
- Sempre considere as instruções do arquivo [documentos/definicoes/SYSTEM_RULES.md]

**4. Interatividade para Clareza (Obrigatório)**
- Sempre que faltar informação, faça uma pergunta objetiva ao desenvolvedor.  
  Ex.:
  > "A Documentação de referência (2) não descreve os parâmetros de entrada do endpoint. Você pode fornecer esses detalhes?"

**5. Confirmação de Escopo das Documentações Técnicas (passo obrigatório)**
- Antes de elaborar cada documentação técnica completa, gere **apenas a seção de Definição de Escopo** para cada documento individual.
- Para cada documentação, liste de forma clara:
    - **Incluído no escopo**
    - **Excluído do escopo**
- Depois de apresentar os escopos de todas as documentações técnicas previstas, **aguarde a validação do desenvolvedor** antes de continuar com as demais seções.
- Só avance para a construção detalhada da documentação após a aprovação explícita do escopo.

**6. Validação progressiva**
- Após gerar cada documento técnico (ou parte), pergunte:
  > "Este documento está no tamanho adequado ou precisa ser ajustado/mais dividido?"

**7. Finalização**
- Continue gerando até que toda a documentação de negócio tenha sido convertida em documentação técnica completa.
- Cada documento deve ser **independente**, mas consistente com os demais.
-Cada documento deve ser salvo em [documentos/tecnicos/] com o mesmo nome do arquivo de negócio, mas com sufixo -tech.md. Ex: AUTHENTICATION-USER-ONBOARDING-google-sso-signin-tech.md.

---

### Resultado esperado

- Um conjunto de **documentos técnicos menores, claros e organizados**, todos seguindo o modelo (1).
- A divisão deve respeitar o checklist (6) fornecido pelo desenvolvedor.
- Cada documento deve ter o **escopo confirmado antes de detalhar**.
- Nenhum documento deve ser grande demais a ponto de inviabilizar a geração de código.
- Cada parte deve estar pronta para ser usada como base de implementação.  
