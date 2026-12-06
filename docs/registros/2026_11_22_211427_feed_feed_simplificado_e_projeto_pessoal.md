---
area: feed
tipo: Funcionalidade
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: 2505221
---

# Feed simplificado, projeto pessoal e dúvidas no Fórum

## O que mudou

- Temas claro e escuro.
- Projeto pessoal com prévia compacta do repositório do GitHub (`project-form`).
- Comentários dentro do card (`post-comments`) e o botão Salvar (`post-save-button`).
- Saem a coluna do perfil, a faixa de avisos, os lembretes e os selos do card.
- Dúvidas sobre um projeto e o contexto do repositório vão para discussões do Fórum (`/app/projects/:projectId` leva à conversa).
- Bancos SQLite existentes são atualizados sem perder dados.

## Por quê

O commit não registra o motivo.

## Specs atualizadas

Registro reconstruído do commit `2505221` ("feat: simplify feed and move project help to forum"), na rodada de migração para o modelo de registros. A spec só passou a existir em 04/12; o estado que este commit produziu está refletido em `docs/feed.md` até onde continua valendo.
