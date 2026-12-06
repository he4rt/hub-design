---
area: showcase
tipo: Correção da spec
orb: Showcase
specs: [docs/showcase.md]
commit_conferido: a89bf4f
---

# Telas da galeria, de Apresentar um projeto e da página do projeto

## O que mudou

A spec só tinha a política; as telas que estão na main não tinham descrição. Entraram as seções Fluxos e Telas e rotas, com a galeria (abas, busca, "Ainda sem retorno", ordenação, URL, cards, estado vazio), Apresentar um projeto (aceite, 4 etapas, campos por área, card do GitHub, artigo, perguntas, prévia e checklist, revisão com autoria e "Divulgar também no Feed"), a página do projeto (topo com Editar, Não mostrar no perfil, Salvar e Denunciar; Conhecer; Contribuições em leitura compacta; Contribuir) e Editar projeto. Ações e erros, Eventos, Modelo de dados e Ações de debug ganharam o que já existe no código (rascunho, publicação, GitHub, salvos, retornos, "Útil", perfil, `shared_on_feed`, `shown_on_profile`).

## Por quê

Auditoria de 2026-12-06 contra a origin/main a89bf4f: galeria, publicar e página do projeto estavam sem spec.

## Specs atualizadas

- docs/showcase.md: Fluxos, Telas e rotas, Modelo de dados, Ações e erros, Eventos, Ações de debug, Estado na main
