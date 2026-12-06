---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: 987475fd46e13fb3c3eabd3b8f3c765be023758b
data_autoria: 2026-12-02T23:41:32-03:00
---

# Convite com prazo, critérios conferidos no projeto novo e fim das POCs

## O que mudou

Reconstrução do commit [987475f](https://github.com/he4rt/hub-design/commit/987475fd46e13fb3c3eabd3b8f3c765be023758b).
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
index 8d53a46..ca55813 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -254,9 +254,9 @@ removido do log nem do histórico dela.
 
 ## Regras aprovadas das POCs
 
-Regras desenhadas nas POCs de squads (`/app/squads/pocs` e `/admin/squads/*-poc`) e aprovadas pela
-Dandan. As telas ainda são POCs com estado local: cada regra vira ação, banco e API quando a tela for
-portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num lugar só (ver Números).
+Regras desenhadas nas POCs de squads e aprovadas pela Dandan. As POCs foram removidas em 03/12: cada
+regra que ainda não tem tela vira ação, banco e API quando a tela for construída. Os números são a
+hipótese v0 de "Regras dos squads" e ficam num lugar só (ver Números).
 
 ### Projeto e tamanho
 
@@ -308,12 +308,16 @@ portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num luga
   o capitão aceita ou põe na lista de espera. Abaixo disso, só recusa. A conferência fica gravada na
   candidatura (`squad_application_evidence.confirmed`).
 - Quem é apto e não cabe vai para a **lista de espera**: faltou lugar, não algo na pessoa.
-- Quem não atende recebe "Ainda não atende", com o retorno, e pode contestar.
+- Quem não atende recebe "Ainda não atende", com o retorno. Contestar fica para depois do MVP.
 - Fora de um squad, a pessoa pode ter várias candidaturas ao mesmo tempo. Confirmar uma encerra as
   outras, sem recusa.
 - Os critérios ficam fixos durante o projeto (decidido em 03/12, MVP): cada pessoa se candidata com as
   habilidades que já respondeu, e a candidatura é conferida por eles. Versões do questionário (ideia do
   Renan e da Sther) vão para a validação do time; se entrarem, vale a versão que a pessoa respondeu.
+- Projeto novo (decidido em 03/12): o capitão escreve critérios novos ou usa, em cada função, os do
+  último projeto encerrado do mesmo squad, e pode editá-los. Antes de criar, marca "Conferi os
+  critérios", com o aviso de que eles não mudam depois; sem a marca, a ação recusa. Cada projeto tem uma
+  lista de critérios por função.
 - Uma nova candidatura depois de "Ainda não atende" mostra "O que mudou" só nos critérios que faltaram; a
   anterior fica no histórico.
 - Projeto encerrado com candidatura aberta: a candidatura e a lista de espera se encerram, sem recusa.
@@ -323,8 +327,7 @@ portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num luga
 Estado no protótipo (02/12): a candidatura ganhou `waitlisted` (com `waitlistedAt`) e `offered` (com
 `offeredAt`). Sem lugar livre, o capitão põe a candidatura na lista; quando um lugar abre, oferece à
 primeira da fila, e a pessoa confirma em 3 dias ou volta ao fim da lista. O lugar oferecido conta como
-reservado. Ainda faltam a indicação automática do Hub com os 2 dias do capitão e a trava dos
-critérios.
+reservado. Ainda falta a indicação automática do Hub com os 2 dias do capitão.
 
 - Uma oferta por pessoa, pela função da candidatura.
 - O lugar oferecido fica reservado por 3 dias. Quem perde o prazo volta ao fim da lista de espera.
@@ -338,6 +341,9 @@ critérios.
 
 ### Contestação
 
+Adiada para depois do MVP (decidido em 03/12). No MVP, quem recebe "Ainda não atende" pode se candidatar
+de novo. As regras abaixo ficam para quando ela entrar.
+
 - A pessoa contesta "Ainda não atende" em 3 dias, apontando o critério. A staff revisa só o critério
   apontado, em 3 dias, e o projeto espera a decisão.
 - Contestação aceita antes do início: a candidatura volta para o capitão.
````
