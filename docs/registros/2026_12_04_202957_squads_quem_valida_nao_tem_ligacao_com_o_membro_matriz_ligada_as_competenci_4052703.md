---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md, docs/staff.md]
commit_conferido: 4052703bf25d4f55d9b359165cf5b8df3264939f
data_autoria: 2026-12-04T20:29:57-03:00
---

# Quem valida não tem ligação com o membro; Matriz ligada às competências no PRODUCT

## O que mudou

Reconstrução do commit [4052703](https://github.com/he4rt/hub-design/commit/4052703bf25d4f55d9b359165cf5b8df3264939f).
O diff original abaixo preserva integralmente as inclusões, remoções, limites, exemplos e notas das specs desta orb nesse commit.
O timestamp do nome é a data de autoria do Git (`%aI`/`%ad`) convertida para Brasília (`America/Sao_Paulo`), não a data desta reconstrução nem a do merge.

## Por quê

Preservar a sequência verificável da documentação anterior ao modelo de registros.
O título reproduz a mensagem original; este registro não atribui nova aprovação a uma regra histórica.
Regras substituídas ou hipóteses do diff são histórico, não contrato atual. O estado vigente está nas specs.

## Specs atualizadas

- `docs/squads.md`
- `docs/staff.md`

## Alteração original preservada

````diff
diff --git a/docs/squads.md b/docs/squads.md
index 3e1fdf8..43ac709 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -305,8 +305,7 @@ As linhas "Aprovar o projeto do capitão", "Marcar issues" e "Sugerir issues" s
   "aguardando outro validador", e o motivo fica só com a staff (04/12, consenso). O código já faz isso na
   fila.
 - O capitão não aceita nem recusa o resultado: ele o lê numa tela própria.
-- Quem não pode validar um pedido do squad está em aberto (ver "Em aberto"): o código tira só quem é do
-  mesmo projeto.
+- Quem não pode validar um pedido: quem é ou foi do mesmo squad do membro (qualquer projeto, em qualquer época, capitão incluído) e quem trabalhou com ele em outro squad. Decidido pela Dandan em 04/12; o código já faz isso (`inConflict`, em `src/mocks/validation.ts`).
 - Falta ajustar o PRODUCT.md, que diz que a validação "não é indicação": lá o sentido é indicação
   de contratação.
 
@@ -1167,9 +1166,6 @@ junto.
 
 **Validação**
 
-- Quem não pode validar um pedido: `docs/validation.md` diz "ninguém do squad", e o código tira só quem é do
-  mesmo projeto. O 7K perguntou se um membro do squad pode validar outro ou se os validadores devem ser de
-  fora do squad.
 - "Retorno para crescer" no lugar de "ainda não" no resultado da indicação. Ninguém respondeu. Com a regra de
   que nada fica escondido da pessoa, falta dizer quem lê esse retorno (esta segunda parte é lacuna deste
   documento).
diff --git a/docs/staff.md b/docs/staff.md
index d4aba54..bfb3311 100644
--- a/docs/staff.md
+++ b/docs/staff.md
@@ -258,8 +258,6 @@ Não são regra. Cada item diz o que o código faz hoje.
 - **Advertência e suspensão de membro.** Os termos descrevem advertência, suspensão e exclusão por conduta.
   Não há ação para as duas primeiras. O código só suspende validador.
 - **Quem aprova a sugestão de issue de um membro de fora** (teste de entrada). Em aberto na decisão de 04/12.
-- **Staff e validadores.** `docs/validation.md` diz que um membro do squad não pode validar ninguém do
-  squad; o código tira só quem é do mesmo projeto. Pergunta do 7K sem decisão.
 - **Staff vê tudo pela API.** A sessão `admin` recebe o estado inteiro, incluindo a data de nascimento e as
   matrizes, e nenhuma tela mostra isso. Falta decidir se a API deve cortar o que o painel não usa.
 - **Confirmação do prazo de 3 dias.** O número existe em Regras dos squads (`staff_request_days`), mas a
````
