---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: 5122d2b46b4d445f00adbd89eb90dc25503ed6a4
data_autoria: 2026-12-04T20:46:10-03:00
---

# Sino abre num painel lateral, como os avisos da validação

## O que mudou

Reconstrução do commit [5122d2b](https://github.com/he4rt/hub-design/commit/5122d2b46b4d445f00adbd89eb90dc25503ed6a4).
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
index 0cefb8c..d8975c7 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -877,7 +877,7 @@ junto. A URL do squad não muda depois de publicada.
 
 ### Avisos
 
-O sino na barra lateral mostra as notificações não lidas, as mais recentes num popover, e uma página lista
+O sino na barra lateral mostra as notificações não lidas, as mais recentes num painel lateral, e uma página lista
 todas (já no código). É por ele que chegam a mensagem do capitão sobre inatividade e o lugar liberado. Ao
 despausar um projeto, o Hub notificaria quem estava no squad; isso é só proposta (ver "Em aberto").
 
````
