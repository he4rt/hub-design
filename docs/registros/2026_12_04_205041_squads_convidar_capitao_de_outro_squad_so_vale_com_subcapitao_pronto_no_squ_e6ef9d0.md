---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: e6ef9d0e81258818a13843184a00628c87c3d6d0
data_autoria: 2026-12-04T20:50:41-03:00
---

# Convidar capitão de outro squad só vale com subcapitão pronto no squad de origem

## O que mudou

Reconstrução do commit [e6ef9d0](https://github.com/he4rt/hub-design/commit/e6ef9d0e81258818a13843184a00628c87c3d6d0).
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
index d8975c7..c8fa55f 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -498,11 +498,14 @@ de novo. As regras abaixo ficam para quando ela entrar.
   para capitão" em Meu squad do squad atual, ou no Meu squad do squad do convite) e precisa aceitar: ao
   aceitar, sai do squad em que estava; se recusar, o pedido volta para a staff em Pedidos ("Alocar
   capitão"), até ela convidar outra pessoa.
-- Capitão de outro squad (04/12, maioria): a staff convida, e o capitão aceita ou recusa. Se aceita, sai
-  do squad atual pela regra da "Saída do capitão". Amanda e Sther aceitaram; o 7K discorda: acha que a
-  staff não deve convidar capitão de outro squad ativo, porque desfalca o squad. Decidido em 04/12, ainda não implementado: hoje, ao aceitar, a
-  participação fecha na hora com "Transferência", sem a saída do capitão (motivo à staff, aviso ao squad,
-  sucessor).
+- Capitão de outro squad (04/12): a staff pode convidar quem é capitão de outro squad, e o capitão aceita ou
+  recusa, mas **só vale se o squad de origem já tem subcapitão pronto**, para nenhum squad ficar sem comando
+  (decidido pela Dandan em 04/12, depois da objeção do 7K de que o convite desfalca o squad; Amanda e Sther
+  já tinham aceitado o convite). Se aceita, sai do squad atual pela regra da \"Saída do capitão\". Implementado
+  a trava (`captainElsewhereBlocker`, em `src/mocks/squads.ts`): criar squad, criar projeto e trocar capitão
+  recusam o convite sem subcapitão no squad de origem. Decidido em 04/12, ainda não implementado: ao aceitar, a
+  participação ainda fecha na hora com \"Transferência\", sem a saída do capitão (motivo à staff, aviso ao squad,
+  sucessor). Também falta exigir um subcapitão em todo squad.
 - O capitão não se candidata a outro squad que já tem capitão. Para trocar, ele avisa a saída e pede à
   staff um squad sem capitão, onde entra como capitão depois da data que informou. Até o pedido ter tela
   (Pedidos), a candidatura dele é recusada. Mudou em 04/12: a saída do capitão passou a ser na hora (ver
````
