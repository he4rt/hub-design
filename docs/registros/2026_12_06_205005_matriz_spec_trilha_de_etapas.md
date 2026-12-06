---
area: matriz
tipo: Correção da spec
orb: Matriz do Usuário
specs: [docs/competencias.md]
commit_conferido: a89bf4f
corrige: 2026_12_04_184342_matriz_spec_competencias
---

# Trilha das três etapas e etapa 1 da Matriz

## O que mudou
A trilha "Área e nível", "Onde você está" e "Meta de 6 meses" aparece em todas as etapas, com a duração ao lado de um relógio; as etapas salvas mostram um check e abrem com um clique. A etapa 1 mudou junto: cards de área com ícone e chips, nível com degraus e descrição, dica para quem estuda, "Fazer depois" e "Começar avaliação". A prévia vazia "Escolha a sua área e o seu nível." citada no estado "Sem matriz" não existe mais.

## Por quê
A auditoria de 2026-12-06 comparou a spec com a `origin/main` em `a89bf4f`: ela descrevia a Matriz de `e6b33b6`, e o redesenho de `7687a2f` não a atualizou. A prévia vazia da etapa 1 foi achada ao converter a spec, além dos cinco pontos da auditoria.

## Texto anterior
> 1. **Área e nível** (`?etapa=areas`): escolher a área e o nível na área. Trocar de área descarta as notas
>    da outra; manter a mesma área mantém as notas.

> - **Sem matriz:** abre a etapa de área e nível, com a prévia vazia ("Escolha a sua área e o seu nível.").
> - **Matriz parcial:** abre na etapa seguinte à última salva.
> - **Matriz completa:** abre o resumo.

## Specs atualizadas
- docs/competencias.md: Fluxos › Matriz (trilha e etapa 1), Telas e rotas (rotas e estados).
