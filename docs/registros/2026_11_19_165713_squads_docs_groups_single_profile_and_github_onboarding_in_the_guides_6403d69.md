---
area: squads
tipo: Correção da spec
orb: Squads
specs: [docs/squads.md]
commit_conferido: 6403d697535fb47e3a9b25dc4eedba5afa80f7cb
data_autoria: 2026-11-19T16:57:13-03:00
---

# docs: groups, single profile and GitHub onboarding in the guides

## O que mudou

Reconstrução do commit [6403d69](https://github.com/he4rt/hub-design/commit/6403d697535fb47e3a9b25dc4eedba5afa80f7cb).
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
index 8a244d5..478e18f 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -54,8 +54,8 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
 O `PRODUCT.md` já traz estas decisões: GitHub obrigatório para todos, staff e super admin entre os
 papéis, projeto com objetivo e critérios, e a entrada em duas camadas. Ficam fora desta spec:
 
-- O onboarding ainda não exige vincular o GitHub. Por enquanto, a página Teste de entrada pede o
-  vínculo antes de começar.
+- O onboarding exige vincular o GitHub na primeira pergunta; quem entrou pelo GitHub já a tem
+  respondida, e uma conta antiga sem GitHub volta a essa pergunta ao entrar no app.
 - A identidade é compartilhada com a Basement e o Job Finder, e quem cuida dela precisa saber da
   nova exigência.
 
````
