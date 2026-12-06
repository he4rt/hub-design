---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: fb0aeb430afb4cdc5754a1cb45ffe206f0a9d4d9
data_autoria: 2026-12-01T23:53:40-03:00
---

# Squads, Mural, perfil e Feed: rodada de ajustes da landing

## O que mudou

Reconstrução do commit [fb0aeb4](https://github.com/he4rt/hub-design/commit/fb0aeb430afb4cdc5754a1cb45ffe206f0a9d4d9).
O diff original abaixo preserva integralmente as inclusões, remoções, limites, exemplos e notas das specs desta orb nesse commit.
O timestamp do nome é a data de autoria do Git (`%aI`/`%ad`) convertida para Brasília (`America/Sao_Paulo`), não a data desta reconstrução nem a do merge.

## Por quê

Preservar a sequência verificável da documentação anterior ao modelo de registros.
O título reproduz a mensagem original; este registro não atribui nova aprovação a uma regra histórica.
Regras substituídas ou hipóteses do diff são histórico, não contrato atual. O estado vigente está nas specs.

## Specs atualizadas

- `docs/squads.md`

## Alteração original preservada

````diff
diff --git a/docs/squads.md b/docs/squads.md
index 3fcd975..3634d2b 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -21,6 +21,9 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
   o contexto que o validador lê.
 - O admin inicia o projeto e aloca o capitão. O super admin pode tudo, e cada ação dele sobre pessoas
   entra no log do squad com autor e motivo.
+- O log é público na página do squad: cada nome com perfil publicado leva ao perfil, e o visitante vê
+  "um membro" no lugar de quem não publicou. O motivo de uma saída ou realocação fica com o squad e
+  com quem ele cita.
 
 ## Decisões
 
````
