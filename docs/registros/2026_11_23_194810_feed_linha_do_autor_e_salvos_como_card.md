---
area: feed
tipo: Funcionalidade
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: 0d7de6a
---

# Linha do autor, marca de validador e Salvos com o card do Feed

## O que mudou

- Sob o nome, o card mostra a função atual do autor, ou as áreas dele, em vez da bio inteira.
- Validador ganha uma marca discreta depois do nome, na cor do texto.
- Salvos lista cada publicação salva com o card do Feed e a data em que foi salva; tirar dos salvos não puxa o card de baixo do ponteiro.

## Por quê

O commit não registra o motivo.

## Specs atualizadas

Registro reconstruído do commit `0d7de6a` ("feat: author's role and validator mark on Feed cards, Salvos as Feed cards"), na rodada de migração para o modelo de registros. A spec só passou a existir em 04/12; o estado que este commit produziu está refletido em `docs/feed.md` até onde continua valendo.
