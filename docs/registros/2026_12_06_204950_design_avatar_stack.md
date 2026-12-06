---
area: design
tipo: Criação
orb: Feed da comunidade
specs: [docs/design-system/components/AvatarStack.md, docs/feed.md]
commit_conferido: a89bf4f
---

# Spec do componente AvatarStack

## O que mudou

- Nasce `docs/design-system/components/AvatarStack.md`, com `AvatarStack.preview.html`: até 3 avatares sobrepostos, decorativos (`aria-hidden`), anel em `--avatar-stack-ring`, sobreposição de 8px, `span` nativo porque o Radix não tem primitivo de grupo.
- Lista onde é usado: a pilha de comentários anteriores do Feed e o resumo de respostas do Showcase.
- Em aberto: o `Avatar.md` fala em -6px para grupos sobrepostos; o componente usa -8px.

## Por quê

O componente entrou em `7ff1d2a` sem spec; a auditoria de 06/12 apontou a falta.

## Specs atualizadas

- docs/design-system/components/AvatarStack.md: criada
- docs/feed.md: cabeçalho (último registro)
