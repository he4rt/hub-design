---
area: feed
tipo: Funcionalidade
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: 5ca5cef
---

# Publicação editável, com a versão anterior guardada

## O que mudou

- Publicações do Feed podem ser editadas. O texto anterior fica guardado para a moderação e o card mostra "editado em".
- O formulário vira o componente `post-form`, usado na criação e na nova página de edição (`feed/pages/edit.tsx`).
- No mesmo commit, o perfil público ganhou conquistas e a marca de validador (área de identidade).

## Por quê

O commit não registra o motivo.

## Specs atualizadas

Registro reconstruído do commit `5ca5cef` ("feat: rework the public profile with achievements and a validator mark"), na rodada de migração para o modelo de registros. A spec só passou a existir em 04/12; o estado que este commit produziu está refletido em `docs/feed.md` até onde continua valendo.
