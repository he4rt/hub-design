# D06 · Catálogo de áreas

| Campo | Valor |
| --- | --- |
| Onda | 2 · Prática em squad |
| Etapa do `PRODUCT.md` | 2 |
| Corte proposto | Núcleo |
| Depende de | D01 |
| Perguntas | Q-VAL-10 (lista única de áreas), Q-VAL-11 (o que é competência) |
| Estado no protótipo | Parcial: cinco listas de áreas que não se falam |

## Objetivo

`PRODUCT.md:114`: "As áreas vêm da validação, e as demais telas as seguem." As funções dos projetos
(D07), as áreas do validador (D12), a área do pedido de validação (D13) e a Matriz (D20) leem a mesma
lista. Este entregável cria essa lista **antes** dos outros, para que nenhum deles nasça com a sua.

## Escopo

**Núcleo**
- Uma tabela de áreas (no protótipo: front-end, back-end, mobile), com focos por área (os tópicos de
  `FEEDBACK_TOPICS`).
- Tela da staff para ativar e desativar uma área e editar os focos.
- Regra: função nova num projeto só com área aberta na validação.
- Funções de projeto, áreas de validador e área do pedido referenciam essa tabela por chave
  estrangeira, sem `CHECK` fixo.

**Fora**
- Áreas fora de desenvolvimento (produto, design, QA, infra) nas versões seguintes (`PRODUCT.md:11`).
- PO, QA e outras habilitações independentes sugeridas e não decididas (`pendencias-mvp.md`).

## Regras

| Regra | Fonte |
| --- | --- |
| Áreas vêm da validação; as outras telas seguem | `PRODUCT.md:114` |
| Função nova só depois que a área abre na validação; catálogo ajustável pela staff | `PRODUCT.md:51` |
| Manter as áreas atuais da validação | `pendencias-mvp.md` § Pontos |
| v1 só desenvolvimento | `PRODUCT.md:11` |

## Medição

`squad_project_area_updated`.

## Referência no protótipo

- `/admin/squads/areas` (`panel-admin/features/squads/areas/`).
- Listas atuais: `src/mocks/validation.ts:8`, `src/lib/member-profile.ts:14-23`,
  `src/mocks/db.ts:278, 375`, `panel-app/features/matriz/matriz/lib/skills.ts:7-12`,
  `src/lib/feedback-topics.ts:7-11`.
- Tabela comparativa em `../context/domains/validation.md` § Áreas.

## Não portar

- R-11: `CHECK` de 3 funções no schema (`schema.sql:815, 867`).
- Validador, área nova e indicação lendo `VALIDATION_AREAS` direto, ignorando o catálogo.

## Critérios de aceite

```gherkin
Feature: Catálogo de áreas

  Scenario: Área desativada some das escolhas
    Given a área "Mobile" ativa no catálogo
    When a staff desativa "Mobile"
    Then o formulário de projeto não oferece a função "Mobile"
    And o pedido de habilitação de validador não oferece "Mobile"

  Scenario: Área desativada preserva o histórico
    Given um projeto encerrado com a função "Mobile"
    When a staff desativa "Mobile"
    Then o projeto encerrado continua mostrando a função "Mobile"

  Scenario: Uma fonte para todas as telas
    Given a área "Back-end" com o foco "APIs REST"
    Then o critério de função, o pedido de validação e o registro de validação oferecem o mesmo foco
```
