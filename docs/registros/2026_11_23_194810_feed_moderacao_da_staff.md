---
area: feed
tipo: Funcionalidade
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: 19edd7b
---

# Moderação manual da staff no Feed

## O que mudou

- A staff remove uma publicação ou um comentário em `/admin/community/moderation`, sempre com motivo.
- O autor vê o motivo no lugar do texto; os outros membros só deixam de ver; quem removeu fica só para a administração.
- Gravado nas colunas `removal_*`, criadas no boot em bancos existentes.

## Por quê

O commit não registra o motivo.

## Specs atualizadas

Registro reconstruído do commit `19edd7b` ("feat: staff moderation of Feed publications and comments"), na rodada de migração para o modelo de registros. A spec só passou a existir em 04/12; o estado que este commit produziu está refletido em `docs/feed.md` até onde continua valendo.
