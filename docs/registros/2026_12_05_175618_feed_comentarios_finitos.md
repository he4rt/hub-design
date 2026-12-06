---
area: feed
tipo: Funcionalidade
orb: Feed da comunidade
specs: [docs/feed.md, docs/design-system/components/AvatarStack.md]
commit_conferido: 7ff1d2a
---

# Comentários finitos com prévia, pilha e página da publicação

## O que mudou

- O Comentar mostra o total num contador e abre a conversa sem mover o foco: a pilha dos comentários anteriores, os 2 mais recentes e o campo.
- A pilha leva à página da publicação (`/app/feed/:postId`), com a conversa inteira e "Fim da conversa".
- O item de comentário segue o tronco do Showcase, com a etiqueta "Quem publicou" e Responder como @menção.
- Novo `ui/AvatarStack`, usado também no resumo de respostas do Showcase.

## Por quê

Pedido do Daniel: os comentários no Feed devem ser finitos, sem rolagem infinita dentro do Feed.

## Specs atualizadas

Registro reconstruído do commit `7ff1d2a` ("Feed: comentários finitos com prévia, pilha e página do post"), na rodada de migração para o modelo de registros. A spec só passou a existir em 04/12; o estado que este commit produziu está refletido em `docs/feed.md` até onde continua valendo.
