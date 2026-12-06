---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: bfe21170f4eb98c046cac24b5dcfdf3a77be9fa0
data_autoria: 2026-12-04T20:54:38-03:00
---

# Mudar capitão de squad exige motivo; decisões da Dandan de 04/12 em proximos-passos

## O que mudou

Reconstrução do commit [bfe2117](https://github.com/he4rt/hub-design/commit/bfe21170f4eb98c046cac24b5dcfdf3a77be9fa0).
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
index c8fa55f..75011fd 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -501,9 +501,9 @@ de novo. As regras abaixo ficam para quando ela entrar.
 - Capitão de outro squad (04/12): a staff pode convidar quem é capitão de outro squad, e o capitão aceita ou
   recusa, mas **só vale se o squad de origem já tem subcapitão pronto**, para nenhum squad ficar sem comando
   (decidido pela Dandan em 04/12, depois da objeção do 7K de que o convite desfalca o squad; Amanda e Sther
-  já tinham aceitado o convite). Se aceita, sai do squad atual pela regra da \"Saída do capitão\". Implementado
+  já tinham aceitado o convite). O capitão precisa aceitar, e a staff escreve o motivo da mudança de squad (obrigatório, no convite). Se aceita, sai do squad atual pela regra da \"Saída do capitão\". Implementado
   a trava (`captainElsewhereBlocker`, em `src/mocks/squads.ts`): criar squad, criar projeto e trocar capitão
-  recusam o convite sem subcapitão no squad de origem. Decidido em 04/12, ainda não implementado: ao aceitar, a
+  recusam o convite sem subcapitão no squad de origem; o motivo é obrigatório em "Alocar capitão", e criar squad ou projeto com capitão de outro squad manda a staff para lá. Decidido em 04/12, ainda não implementado: ao aceitar, a
   participação ainda fecha na hora com \"Transferência\", sem a saída do capitão (motivo à staff, aviso ao squad,
   sucessor). Também falta exigir um subcapitão em todo squad.
 - O capitão não se candidata a outro squad que já tem capitão. Para trocar, ele avisa a saída e pede à
````
