# D08 · Teste de entrada e preparação

| Campo | Valor |
| --- | --- |
| Onda | 2 · Prática em squad |
| Etapa do `PRODUCT.md` | 1 (preparação para o squad) e 2 (teste de entrada) |
| Corte proposto | Núcleo |
| Depende de | D07 (organização e repositórios), D03 (GitHub vinculado) |
| Perguntas | Q-SQ-14 (qual PR aprova o teste), Q-SQ-16 (conteúdo da preparação), Q-PLAT-01 |
| Estado no protótipo | Teste por PR feito; lista de issues só simulada; página de preparação ausente |

## Objetivo

A primeira camada da entrada em squad: um pull request merged num repositório da He4rt, revisado por
alguém da staff, que vale para sempre e para qualquer squad (`PRODUCT.md:51`). É metade da etapa
"Prática em squad" do funil. A preparação dá o material antes, para que a pessoa chegue pronta.

## Escopo

**Núcleo**
- Página de preparação com o conteúdo do teste publicado antes (Q-SQ-16).
- Página do teste: estado (sem teste, aberto, aprovado, fechado), repositório e issues elegíveis.
- Webhook de pull request: abrir marca `open`; merge por alguém da staff marca `approved`; fechar sem
  merge marca `closed`; PR novo reabre.
- Lista da staff com os testes abertos, do mais antigo para o mais novo.
- Aviso no sino quando o teste é aprovado.

**Complemento**
- Issues do teste pelo label "teste-de-entrada", posto só por staff ou capitão (exige tratar o
  webhook `issues`, ausente no protótipo).
- Membro sugere issue (até 3 pendentes); staff aprova ou recusa.

**Fora**
- Níveis de complexidade e "mudar a natureza" do teste (`proximos-passos.md`).

## Regras

| Regra | Fonte |
| --- | --- |
| PR merged num repositório da He4rt, revisado pela staff; vale para sempre e para qualquer squad | `PRODUCT.md:51` |
| Conteúdo do teste publicado antes | `PRODUCT.md:50-51` |
| GitHub vinculado é exigido | `PRODUCT.md:11` |
| Sem merge automático | `squads.md:244-257` |

## Medição

`squad_test_submitted`, `squad_test_approved`, `entry_test_issue_suggested`,
`entry_test_issue_suggestion_decided`.

## Referência no protótipo

- `/app/squads/entry-test` (`panel-app/features/squads/entry-test/`), `/admin/squads/entry-tests`.
- Webhook: `server/github-sync.ts:223-237`; efeito: `src/mocks/github.ts:19-69`.
- Teste: `server/squad-lifecycle.test.ts:47`.
- Doc: `docs/squads.md` § Teste de entrada.

## Não portar

- Qualquer PR merged pela staff em qualquer repositório aprovando o teste, até Q-SQ-14 responder.

## Critérios de aceite

```gherkin
Feature: Teste de entrada

  Scenario: Merge da staff aprova o teste
    Given a membro Ana com GitHub vinculado e sem teste aprovado
    And Ana abriu um PR no repositório do teste
    When alguém da staff faz o merge do PR
    Then o teste de Ana fica aprovado para sempre
    And Ana recebe um aviso no sino
    And o evento squad_test_approved é registrado

  Scenario: Merge por quem não é staff não aprova
    Given Ana abriu um PR no repositório do teste
    When um membro que não é staff faz o merge
    Then o teste de Ana continua aberto

  Scenario: PR fechado sem merge permite tentar de novo
    Given o PR de Ana foi fechado sem merge
    When Ana abre um PR novo
    Then o teste de Ana volta a ficar aberto

  Scenario: Sem GitHub, a página orienta a vincular
    Given a membro Bruno sem GitHub vinculado
    When Bruno abre a página do teste de entrada
    Then a página pede o vínculo do GitHub antes de começar

  Scenario: Staff vê os mais antigos primeiro
    Given testes abertos de Ana em 01/12 e de Bruno em 03/12
    When a staff abre a lista
    Then o teste de Ana aparece antes do de Bruno
```
