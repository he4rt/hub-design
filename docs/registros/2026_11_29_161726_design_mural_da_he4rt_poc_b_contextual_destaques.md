---
area: design
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/estados.md]
commit_conferido: 980b4f3
---

# Mural da He4rt: POC B contextual, destaques do dia e reações novas

## O que mudou

- `docs/design-system/estados.md` alterado (+11 −0 linhas).

## Por quê

- Mural em /app/mural com histórico, filtros por tipo, "Destaques do dia",
  agenda no calendário, leitura e notificações por tipo.
- Feed B: comunicado fixado com reações, coluna "Próximos encontros" e
  "Completar perfil" de volta na sidebar.
- Reações com os ícones novos: Inspirador, Aprendi, Apoio e Gostei no Feed;
  Hype, Uau! e Conquista no Mural. Migração converte as reações gravadas.
- Correções da auditoria no Showcase e no Mural (abas, alvos de toque) e
  na capa e foto do perfil.

## Specs atualizadas

- docs/design-system/estados.md

## Diff original

Reconstruído de `git show 980b4f3`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/design-system/estados.md b/docs/design-system/estados.md
index d00186a..88c281a 100644
--- a/docs/design-system/estados.md
+++ b/docs/design-system/estados.md
@@ -24,6 +24,17 @@ Mapa dos estados do domínio para a família semântica de cor. Um estado nunca
 | Técnica / Não técnica | item do board | brand-tint / neutral | Técnica · Não técnica |
 | competência | critério de avaliação | brand-tint | nome da competência |
 | `unavailable` | repositório de projeto pessoal | neutral | Repositório indisponível |
+| em breve | evento do mural | neutral | Em breve |
+| hoje | evento do mural | info | Hoje |
+| ao vivo | evento do mural | success | Ao vivo |
+| aconteceu | evento do mural | neutral | Aconteceu |
+| em breve | candidatura do mural | neutral | Em breve |
+| abertas | candidatura do mural | success | Abertas |
+| fecham hoje | candidatura do mural | warning | Fecham hoje |
+| encerradas | candidatura do mural | neutral | Encerradas |
+| rascunho | post do mural (só a staff vê) | neutral | Rascunho |
+| agendado | post do mural (só a staff vê) | info | Agendado |
+| despublicado | post do mural (só a staff vê) | neutral | Despublicado |
 
 Regras:
 
````
