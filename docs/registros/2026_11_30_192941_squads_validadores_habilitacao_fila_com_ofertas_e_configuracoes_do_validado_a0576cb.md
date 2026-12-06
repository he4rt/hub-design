---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: a0576cb81a15cded490cc4e47267ef0740356f32
data_autoria: 2026-11-30T19:29:41-03:00
---

# Validadores: habilitação, fila com ofertas e configurações do validador

## O que mudou

Reconstrução do commit [a0576cb](https://github.com/he4rt/hub-design/commit/a0576cb81a15cded490cc4e47267ef0740356f32).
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
index 478e18f..3fcd975 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -222,7 +222,7 @@ type SquadProject = {
   name: string
   goal: string
   acceptanceCriteria: { id: string; text: string }[]
-  evaluationCriteria: { id: string; competency: string; description: string }[]
+  evaluationCriteria: { id: string; competency: string; description: string; area: 'front-end' | 'back-end' | 'mobile' }[] // area routes validation requests (validation.md)
   stack: string[]
   expectedLevel: StartingPoint[]
   seats: number
````
