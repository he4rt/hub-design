# D10 · Entregas

| Campo | Valor |
| --- | --- |
| Onda | 2 · Prática em squad |
| Etapa do `PRODUCT.md` | 2 |
| Corte proposto | Núcleo |
| Depende de | D09 |
| Perguntas | Q-SQ-09 (super admin aceita entrega sem capitão) |
| Estado no protótipo | Feito; real quando o GitHub App está configurado |

## Objetivo

A entrega aceita é a evidência técnica: alimenta a trajetória ("competência demonstrada") e é o
requisito para pedir validação (D13). Sem ela, a onda 3 não começa.

## Escopo

**Núcleo**
- PR merged ligado a um card do board cria uma entrega `pending` com os créditos (autor e coautores).
- Cada pessoa creditada declara a sua parte.
- Merge do capitão com todas as partes declaradas aceita a entrega sozinho; no PR do próprio capitão,
  aceita quem aprovou o PR.
- Capitão aceita ou devolve uma entrega pendente; devolvida volta a pendente quando o card muda.
- Entrega aceita aparece na trajetória de cada creditado (privada até ele publicar).
- Crédito no README do repositório para todos que contribuíram.

**Fora**
- Trabalho sem PR (design, facilitação) (`proximos-passos.md`).

## Regras

| Regra | Fonte |
| --- | --- |
| Só trabalho com PR conta como entrega | `squads.md:287-303` |
| O merge do capitão é o aceite | idem |
| Mérito de quem fez: crédito no README, nos arquivos e em toda divulgação | `PRODUCT.md:83` |
| O histórico distingue o que foi do membro e o que foi do time | `PRODUCT.md:75` |

## Medição

`delivery_accepted`, `delivery_returned`.

## Referência no protótipo

- `/app/squads/:squad/deliveries`, `/app/squads/:squad/deliveries/:delivery`.
- Webhook: `server/github-sync.ts:217-289`; aceite: `src/mocks/github.ts:155-263`; README:
  `server/github-effects.ts:180-208`.
- Ações: `panel-app/features/squads/squads/deliveries/actions.ts`.
- Testes: `server/github-deliveries.test.ts`, `tests/squad-deliveries.test.ts`.

## Não portar

- K-04: bloqueio de entrega sem capitão contra `squads.md:612`, até Q-SQ-09.
- Campo `context` obrigatório no aceite descrito em `squads.md:955`, que contradiz `squads.md:36`.

## Critérios de aceite

```gherkin
Feature: Entregas

  Scenario: Merge da capitã aceita a entrega
    Given Ana e Bruno creditados no PR #42 ligado ao card "Login com GitHub"
    And os dois declararam a própria parte
    When a capitã Carla faz o merge do PR #42
    Then a entrega fica aceita
    And a entrega aparece na trajetória de Ana e de Bruno, privada
    And o evento delivery_accepted é registrado

  Scenario: Merge sem parte declarada fica pendente
    Given Bruno não declarou a parte dele no PR #43
    When Carla faz o merge
    Then a entrega fica pendente
    And Carla pode aceitar ou devolver

  Scenario: Devolução volta a pendente quando o card muda
    Given a entrega do PR #44 foi devolvida
    When o card ligado é atualizado
    Then a entrega volta a pendente

  Scenario: PR da própria capitã
    Given Carla é a única creditada no PR #45 e Ana aprovou o PR
    When o PR é merged
    Then a entrega é aceita em nome de Ana, que aprovou

  Scenario: Crédito no README
    When uma entrega de Ana é aceita
    Then o README do repositório lista Ana entre quem contribuiu
```
