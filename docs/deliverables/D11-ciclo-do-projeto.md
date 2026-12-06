# D11 · Ciclo de vida do projeto

| Campo | Valor |
| --- | --- |
| Onda | 2 · Prática em squad |
| Etapa do `PRODUCT.md` | 2 |
| Corte proposto | Núcleo (encerrar com critérios, saída do membro) + complemento (rascunho do capitão, extensões, continuidade) |
| Depende de | D07, D10 |
| Perguntas | Q-SQ-01 (recusa do rascunho), Q-SQ-08 (staff confere critérios), Q-SQ-13 (data final), Q-MVP-03 |
| Estado no protótipo | Feito, exceto recusa e edição do rascunho |

## Objetivo

Um projeto precisa terminar do jeito certo para que o log e as entregas valham como currículo: só
cumprido, conferido pela staff, nunca descartado. E o membro precisa poder sair sem punição. O
rascunho do capitão tira da staff o trabalho de criar todos os projetos.

## Escopo

**Núcleo**
- Capitão pede o encerramento (motivo); staff confere os critérios de aceite e aprova ou devolve
  dizendo o que falta; sem espera para pedir de novo.
- Encerramento: fecha as participações, candidaturas abertas viram "Projeto encerrado", squad fica
  inativo, log preservado.
- Saída do membro: confirmação e 24 h para desfazer.

**Complemento**
- Rascunho do capitão com público, escopo e definição de pronto; staff aprova com checklist de 5 itens
  em até 3 dias; sem resposta, o pedido fica em destaque; nada é aprovado sozinho. Recusa ou devolução
  e edição do rascunho: Q-SQ-01.
- Extensão do prazo: 2 vezes sem staff, 1 a 4 semanas, com motivo; a terceira vira pedido.
- Projeto novo com quem segue: o capitão escolhe pessoa por pessoa; quem foi levada pode dizer "Não
  vou continuar" em 3 dias; quem não foi recebe retorno privado (≥ 30) e pode se candidatar ao próximo.
- Tela "Pedidos" da staff com rascunhos, encerramentos e extensões.

**Fora**
- Encerramento por desistência ou estado "descartado": não existe (`PRODUCT.md:96-97`).

## Regras

| Regra | Fonte |
| --- | --- |
| Projeto só encerra cumprido: capitão pede, staff confere ou devolve com o que falta | `PRODUCT.md:96` |
| Projeto do capitão é rascunho; staff aprova com checklist em até 3 dias; nada se aprova sozinho | `PRODUCT.md:51` |
| Saída do membro: confirmação e 24 h para desfazer | `PRODUCT.md:99` |
| Quem segue no projeto novo é escolha do capitão; 3 dias para "Não vou continuar" | `PRODUCT.md:100` |
| Staff também confere os critérios ao encerrar direto | `squads.md:339` (Q-SQ-08) |

## Medição

`squad_project_end_requested`, `squad_project_end_approved`, `squad_project_end_refused`,
`squad_project_closed`, `squad_leave_announced`, `squad_left`, `squad_project_review_requested`,
`squad_project_review_approved`, `squad_project_extended`, `squad_project_extension_decided`,
`squad_project_members_carried`, `squad_continuation_declined`.

## Referência no protótipo

- Capitão: `/app/squads/:squad/projects/create`, `/app/squads/:squad/projects/:project/edit`,
  `/app/squads/:squad`.
- Staff: `/admin/squads/requests`, `/admin/squads/:squad`.
- Lógica: `src/mocks/squads.ts:792-857, 892-945, 1808-1866`.
- Testes: `tests/squad-project-review.test.ts`, `server/squad-lifecycle.test.ts`.
- Doc: `docs/squads.md` § Projeto, Encerramento, Continuidade.

## Não portar

- R-12: encerramento direto pela staff sem conferir critérios.
- `endProject` no `/app` duplicando `closeProject` do admin com o mesmo nome de ação
  (`projects/actions.ts:150, 199`).

## Critérios de aceite

```gherkin
Feature: Ciclo de vida do projeto

  Scenario: Staff devolve encerramento incompleto
    Given o projeto "Agenda aberta" com o critério "Deploy em produção" não cumprido
    When a capitã Carla pede o encerramento
    And a staff devolve dizendo "Falta o deploy em produção"
    Then o projeto continua ativo
    And Carla pode pedir de novo sem esperar

  Scenario: Encerramento conferido
    Given todos os critérios de "Agenda aberta" cumpridos
    When a staff aprova o pedido de encerramento
    Then o projeto encerra
    And as participações são fechadas com o log preservado
    And o squad fica inativo

  Scenario: Membro desfaz a saída
    Given Bruno confirmou que quer sair do squad
    When Bruno desfaz em menos de 24 horas
    Then Bruno continua no squad

  Scenario: Saída se efetiva depois de 24 horas
    Given Bruno confirmou a saída há 24 horas
    When o scheduler roda
    Then Bruno sai do squad
    And o evento squad_left é registrado

  Scenario: Rascunho da capitã espera a staff
    Given Carla criou o rascunho "Painel de eventos" há 4 dias
    And a staff não respondeu
    Then o rascunho aparece em destaque nos Pedidos
    And continua em rascunho
```
