---
area: feed
tipo: Criação
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: 96c0931
---

# Diário de aprendizado no Feed

## O que mudou

- Feed em `/app/feed` com o diário da comunidade e as publicações do próprio membro, dez por vez.
- "Nova publicação" em `/app/feed/new`: o que aprendeu, como aplicou e quanto isso aproximou do objetivo.
- A moderação automática barra texto ofensivo. Compartilhar no Feed vem ligado; mostrar no perfil público, desligado.
- O autor muda onde a publicação aparece ou a exclui; a excluída fica guardada para moderação.
- Toda publicação é um registro da trajetória.

## Por quê

O commit não registra o motivo.

## Specs atualizadas

Registro reconstruído do commit `96c0931` ("feat: add the learning diary feed"), na rodada de migração para o modelo de registros. A spec só passou a existir em 04/12; o estado que este commit produziu está refletido em `docs/feed.md` até onde continua valendo.
