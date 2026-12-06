---
area: feed
tipo: Funcionalidade
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: 8af54a1
---

# Reações imediatas; Comentar na paleta das reações

## O que mudou

- A reação aparece no clique (`useOptimistic`) e só volta se a ação falhar; um segundo clique na mesma reação durante o envio é ignorado.
- O ícone de Comentar e o envio do comentário usam `--reaction-accent`, o roxo rosado dos ícones de reação.

## Por quê

O commit não registra o motivo.

## Specs atualizadas

Registro reconstruído do commit `8af54a1` ("Reações imediatas no Feed e no Mural; Comentar na paleta das reações"), na rodada de migração para o modelo de registros. A spec só passou a existir em 04/12; o estado que este commit produziu está refletido em `docs/feed.md` até onde continua valendo.
