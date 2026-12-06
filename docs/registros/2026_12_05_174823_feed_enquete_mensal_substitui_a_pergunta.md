---
area: feed
tipo: Decisão
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: 3f904e3
---

# A enquete mensal substitui a pergunta do objetivo

## O que mudou

- A pergunta obrigatória "Quanto isso aproximou você do objetivo" sai do formulário e da validação; publicações novas gravam `objectiveProgress` nulo. As antigas mantêm o valor, que só o autor vê.
- O Feed ganha o card da enquete mensal (parcial) e a denúncia de publicação e de comentário (parcial).
- A spec passa a dizer que o GitHub não é exigido para entrar no Hub nem usar o diário.

## Por quê

Decisão do time de 04/12 (consenso), registrada no PRODUCT.md e em `docs/feed.md`.

## Specs atualizadas

Registro reconstruído do commit `3f904e3` ("Consolidar decisões e trabalho parcial do MVP"), na rodada de migração para o modelo de registros. A spec só passou a existir em 04/12; o estado que este commit produziu está refletido em `docs/feed.md` até onde continua valendo.
