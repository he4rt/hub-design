---
area: feed
tipo: Funcionalidade
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: b5032da
---

# A staff desfaz a remoção; o autor edita o próprio comentário

## O que mudou

- Moderação > Removidos ganha "Desfazer remoção" (`restorePost`, `restoreComment`): devolve a publicação ou o comentário, avisa o autor no sino (aviso obrigatório) e registra no log de atividade. Não volta o que o autor excluiu, o texto de conta excluída nem comentário de publicação fora do Feed; a tela mostra o motivo no lugar do botão.
- O autor edita o próprio comentário (`updateComment`), com o limite de 300, a moderação automática e a marca "editado".
- Remover do Feed também entra no log de atividade.

## Por quê

O commit não registra o motivo.

## Specs atualizadas

Registro reconstruído do commit `b5032da` ("Feed: a staff desfaz a remoção, e o autor edita o próprio comentário"), na rodada de migração para o modelo de registros. A spec só passou a existir em 04/12; o estado que este commit produziu está refletido em `docs/feed.md` até onde continua valendo.
