---
area: validacao
tipo: Correção da spec
orb: 7K - Validadores
specs: [docs/validation.md]
commit_conferido: a89bf4f
---

# Estado answered da contestação

## O que mudou

O tipo `Contestation` do Modelo de dados ganha o estado `answered`, que `recordValidation` (`src/modules/panel-app/features/validation/queue/actions.ts`) grava quando um validador registra a nova validação da primeira rodada.

## Por quê

Apontado pela orb do backend (T-01a1ff08-a927-7730-a259-79c68319ad8c) na conferência com a main `a89bf4f`. O código (`src/mocks/db.ts`) já tinha o estado desde `160ee3a`.

## Specs atualizadas

- docs/validation.md: Modelo de dados
