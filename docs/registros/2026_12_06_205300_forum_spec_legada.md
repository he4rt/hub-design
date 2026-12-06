---
area: forum
tipo: Criação
orb: Documentação MVP (integração)
specs: [docs/forum.md]
commit_conferido: a89bf4f
---

# Spec do Fórum legado

## O que mudou

Nova `docs/forum.md`, com status Legado, escrita a partir do código da main (a89bf4f): rotas `/app/discussions`, regras, modelo, ações, eventos `discussion_*`, ações de debug e o que ainda leva ao Fórum. Ela diz que nada ali é escopo aprovado.

Histórico no código, sem spec até hoje:

- 7366068 (2026-11-18 20:00:44): lista, discussão e nova discussão, legíveis sem login.
- 2505221 (2026-11-22 21:14:27): a ajuda de projeto sai do Feed e vai para o Fórum.
- 73aeff0 (2026-11-25 21:14:11): POC do design system no Fórum.
- 3f904e3 (2026-12-05 17:48:23): `PRODUCT.md` registra que o Showcase substitui o Fórum.

## Por quê

O Fórum ainda tem código na main e era citado em PRODUCT.md, feed.md, metricas.md e pendencias-mvp.md sem spec própria. A spec legada mostra o que existe para quem for alinhar os remanescentes, sem transformá-lo em regra.

## Specs atualizadas

- docs/forum.md: criada
