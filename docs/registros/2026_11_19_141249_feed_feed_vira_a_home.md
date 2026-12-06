---
area: feed
tipo: Funcionalidade
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: e1f22b0
---

# O Feed vira a home do Hub

## O que mudou

- O Feed passa a ser `/app`: prévia do perfil à esquerda, o diário no meio e a trajetória com os blocos do momento à direita. `/app/feed` redireciona para a home, e o dashboard antigo sai.
- Quatro reações de aprendizado, com um controle por publicação de quem vê as contagens.
- Trilhas agrupam as publicações do membro por tema e filtram a trajetória no perfil público.
- O membro salva publicações de outros e as lê em "Salvos".

## Por quê

O commit não registra o motivo.

## Specs atualizadas

Registro reconstruído do commit `e1f22b0` ("feat: make the feed the home of the hub"), na rodada de migração para o modelo de registros. A spec só passou a existir em 04/12; o estado que este commit produziu está refletido em `docs/feed.md` até onde continua valendo.
