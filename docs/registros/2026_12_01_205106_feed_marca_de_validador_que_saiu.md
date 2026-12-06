---
area: feed
tipo: Funcionalidade
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: c1ac66c
---

# Marca de validador some para quem saiu

## O que mudou

- A marca de validador no card ignora quem saiu do programa (`exit.decidedAt`), além de quem está suspenso.
- O resto do commit é da validação.

## Por quê

O commit não registra o motivo.

## Specs atualizadas

Registro reconstruído do commit `c1ac66c` ("Aprimora especializações, pedidos e retornos de validação"), na rodada de migração para o modelo de registros. A spec só passou a existir em 04/12; o estado que este commit produziu está refletido em `docs/feed.md` até onde continua valendo.
