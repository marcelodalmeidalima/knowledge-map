
# MODELO DE DOCUMENTAÇÃO — REFINAMENTO TÉCNICO

---

## 0. Metadados

> Preencha sempre no início. Define informações administrativas do documento.
> Deve conter **autor, data, versão e branch alvo**.

| Campo           | Instrução                                                                |
| --------------- | ------------------------------------------------------------------------ |
| Projeto         | Nome do projeto/sistema.                                                 |
| Autor           | Responsável pelo documento.                                              |
| Data            | Data no formato `AAAA-MM-DD`.                                            |
| Versão do doc   | Versão no formato `vMAJOR.MINOR`.                                        |
| Branch alvo     | Branch de destino (`main`, `develop`, hotfix etc.).                      |


---

## 1. Identificação de Modificações

> Liste o que será criado, modificado ou não se aplica.
> Use caixas de seleção e descreva qual artefato é impactado.

* **Strategy:** \[ ] Nova \[ ] Modificar \[ ] N/S — <<\<Descrição>>>
* **Use Case:** \[ ] Nova \[ ] Modificar \[ ] N/S — <<\<Descrição>>>
* **Endpoint:** \[ ] Nova \[ ] Modificar \[ ] N/S — <<\<Descrição>>>
* **Step:** \[ ] Nova \[ ] Modificar \[ ] N/S — <<\<Descrição>>>
* **core/dataprovider:** \[ ] Nova \[ ] Modificar \[ ] N/S — <<\<Descrição>>>
* **core/database:** \[ ] Nova \[ ] Modificar \[ ] N/S — <<\<Descrição>>>

---

## 2. Definição de Escopo

### 2.1 Inclui

> Liste apenas o que será entregue nesta feature.
> Cada item deve ser claro e verificável.

1. <<\<Item incluído>>>
2. <<\<Item incluído>>>

### 2.2 Não inclui

> Liste explicitamente o que ficará fora do escopo.

1. <<<Fora de escopo>>>
2. <<<Fora de escopo>>>

---

## 3. Requisitos Não Funcionais (técnicos)

> Liste todos os requisitos técnicos obrigatórios.
> Cada requisito deve ter **ID único**, **categoria** e **meta mensurável**.

| ID     | Categoria       | Meta (descrição clara e verificável) |
| ------ | --------------- | ------------------------------------ |
| RNF-T1 | <<<Categoria>>> | <<<Meta do requisito>>>              |
| RNF-T2 | <<<Categoria>>> | <<<Meta do requisito>>>              |

---

## 4. Contratos (Interfaces)

> Descreva as **interfaces novas ou modificadas**.
> Indique assinatura, parâmetros, retornos e erros esperados.

Formato:

```java
public interface NomeInterface {
    TipoRetorno nomeMetodo(Parametros);
}
```

---

## 5. Banco de Dados / Migrações (se aplicável)

### 5.1 Objetos de Banco

> Liste tabelas, colunas, constraints ou índices que devem ser criados/alterados.

```sql
-- <<<Nome do script de migração>>>
ALTER TABLE <<<tabela>>> ADD COLUMN <<<coluna>>> <<<tipo>>>;
```

### 5.2 Plano de Rollback

> Explique como desfazer a mudança.
> Inclua scripts `down` se necessário.

---

## 6. Consultas SQL Implementadas (se aplicável)

| Nome da consulta | Objetivo   | SQL                |
| ---------------- | ---------- | ------------------ |
| <<<Nome>>>       | <<<Meta>>> | `sql\n<<<SQL>>>\n` |

---

## 7. Exemplos de Entrada / Saída

> Sempre forneça exemplos representativos (JSON, objetos ou tabelas).

### 7.1 Entrada

```json
{
  "<<<param>>>": "<<<valor>>>"
}
```

### 7.2 Saída

```json
{
  "<<<campo>>>": "<<<resultado>>>"
}
```

---

## 8. Passos de Implementação

> Escreva como um checklist ordenado.
> Detalhe os diretórios/pacotes onde o código deve ir.
> Explique resumidamente o que será feito em cada passo.

1. Criar/alterar entidade em `core/entity`.
2. Criar Strategy em `core/usecase/strategies`.
3. Alterar repositórios em `dataproviders/database/repository`.
4. Criar/ajustar migração SQL.
5. Criar testes unitários e de integração.

---

## 9. Informações Úteis

### 9.1 Novas Entidades

> Documente apenas os campos essenciais e suas regras de negócio.

```java
public record Entity(long id, String name) {
}
```

### 9.2 Constantes Necessárias

```java
public static final String MY_PARAM = "Valor esperado";
```

### 9.3 Observações Técnicas

> Inclua regras especiais, pontos de atenção e decisões de arquitetura.

### 9.4 Referências de Código

> Liste arquivos usados como base ou inspiração.

---

## 10. Testes Automatizados

### 10.1 Gherkin

```gherkin
Scenario: <<<Cenário>>>
  Given <<<pré-condição>>>
  When <<<ação>>>
  Then <<<resultado esperado>>>
```

---


## 11. Changelog

| Versão | Data       | Autor  | Alteração resumida |
| ------ | ---------- | ------ | ------------------ |
| v1.0   | <<<Data>>> | <<<>>> | Criação inicial    |

---
