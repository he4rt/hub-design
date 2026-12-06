---
area: matriz
tipo: Correção da spec
orb: Matriz do Usuário
specs: [docs/competencias.md]
commit_conferido: a89bf4f
corrige: 2026_12_04_184342_matriz_spec_competencias
---

# XP e conquistas da Matriz

## O que mudou
A spec dizia que a Matriz não gera XP nem conquista. A tela mostra XP de reconhecimento calculado na tela, sem gravar nada: 10 por resposta, 25 pela conquista Bloco técnico, 25 pela Autoconhecimento e, ao salvar a meta, o texto de 150 XP (50 pela meta e 100 por concluir), com a conquista Rumo definido. Nenhum evento é emitido. As linhas `skill_matrix_achievement_unlocked` e `skill_matrix_xp_earned` entraram no `PRODUCT_METRICS.md` e no `docs/metricas.md`, marcadas como ainda não emitidas. O item de Em aberto passou a perguntar se XP e conquistas entram no XP do perfil, no catálogo de conquistas e nos eventos.

## Por quê
A auditoria de 2026-12-06 comparou a spec com a `origin/main` em `a89bf4f`: ela descrevia a Matriz de `e6b33b6`, e o redesenho de `7687a2f` não a atualizou.

## Texto anterior
> - A Matriz é só do membro. Não aparece no perfil público e não gera XP nem conquista.

> - **XP e conquistas da Matriz.** Hoje a Matriz não gera XP nem conquista. Falta dizer se vai gerar e se
>   entra nas métricas.

## Specs atualizadas
- docs/competencias.md: Resumo, Decisões, Regras › XP e conquistas da Matriz, Modelo de dados, Eventos, Em aberto.
- PRODUCT_METRICS.md e docs/metricas.md: as duas linhas novas da Matriz.
