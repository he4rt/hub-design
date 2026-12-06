---
area: showcase
tipo: Funcionalidade
orb: Showcase
specs: [docs/showcase.md]
commit_conferido: 59c3226
---

# O autor edita e exclui o projeto publicado

## O que mudou

Editar projeto (`/app/showcase/:slug/edit`, `updateShowcaseProject`): nome, frase, link, sobre, ferramentas e marca comercial, com os limites da publicação; a posição na galeria não muda (V3). Excluir (`deleteShowcaseProject`), com confirmação: some do Showcase, do perfil e do Feed; os retornos ficam arquivados e só a staff os lê. Coluna `deleted_at`, eventos `showcase_project_updated` e `showcase_project_deleted`.

Commit: `59c3226`.

## Por quê

Regra proposta: o time ainda não decidiu o que acontece com o projeto excluído.

## Specs atualizadas

- docs/showcase.md: seção "Editar e excluir o projeto publicado", V3, modelo, ações, eventos, debug e ordem
