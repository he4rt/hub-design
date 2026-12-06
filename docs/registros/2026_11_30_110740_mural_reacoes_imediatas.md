---
area: mural
tipo: Funcionalidade
orb: Mural de comunicados
specs: []
commit_conferido: 8af54a1
---

# Reações imediatas no Feed e no Mural

Registro reconstruído do commit 8af54a1.

## O que mudou
- A reação aparece no clique (`useOptimistic`) e só volta se a ação falhar. Um segundo clique na mesma reação durante o envio é ignorado.
- O ícone de Comentar e o envio do comentário usam o token `--reaction-accent`, o roxo rosado dos ícones de reação (`docs/design-system/README.md`).

## Por quê
O Daniel achou as reações lentas e pediu o Comentar na paleta dos ícones.

## Specs atualizadas
- Nenhuma: a spec ainda não existia.
