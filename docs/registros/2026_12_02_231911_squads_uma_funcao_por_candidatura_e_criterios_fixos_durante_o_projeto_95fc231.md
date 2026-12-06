---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: 95fc2318e566a79541ebecfd95bb9ce5acc9f01a
data_autoria: 2026-12-02T23:19:11-03:00
---

# Uma função por candidatura e critérios fixos durante o projeto

## O que mudou

Reconstrução do commit [95fc231](https://github.com/he4rt/hub-design/commit/95fc2318e566a79541ebecfd95bb9ce5acc9f01a).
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
index 1da7f1c..8d53a46 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -290,11 +290,13 @@ portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num luga
   critério leva um foco da validação da área da função (`src/lib/feedback-topics.ts`, os mesmos focos
   do pedido de validação), para o capitão e o validador falarem das mesmas competências (decidido em
   03/12). Critérios de antes disso ficam sem foco.
-- A pessoa se candidata a uma função principal e, se quiser, a uma segunda opção.
+- Cada candidatura é a uma função só (decidido em 03/12, MVP). Quem quer outra função é recusado com o
+  retorno, que pode sugerir a outra função, e pode se candidatar de novo; continua valendo uma
+  candidatura aberta (`pending`) por projeto.
 - Em cada critério que diz atender, a pessoa dá um link (PR, commit ou repositório) e conta o que fez. O
   capitão abre o link para conferir; sem link, a candidatura não é enviada (decidido em 03/12).
 - As funções são Front-end, Back-end e Mobile, as mesmas áreas da validação. Não há função Full-stack:
-  quem faz as duas escolhe uma como principal e a outra como segunda opção (decidido em 03/12).
+  quem faz as duas se candidata a uma e pode se candidatar de novo à outra (decidido em 03/12).
 - A janela de candidaturas fecha sozinha com 3 candidaturas por lugar livre, até 15 por projeto.
 - Reabrir (decidido em 02/12): com a janela fechada, o capitão abre outra, com nova data, só quando há
   lugar livre e ninguém na lista de espera. Primeiro se esvazia a lista; quem entra apta e sem lugar na
@@ -302,15 +304,16 @@ portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num luga
 - O capitão confere critério por critério, com um clique em cada, e escreve um retorno único no fim.
   Todo mundo recebe retorno escrito, inclusive quem é escolhido.
   No protótipo (03/12): cada critério com evidência tem "Confere" e "Não confere"; sem evidência, não
-  confere. Com metade dos critérios da função principal (ou da segunda opção) conferidos, a pessoa é apta:
+  confere. Com metade dos critérios da função conferidos, a pessoa é apta:
   o capitão aceita ou põe na lista de espera. Abaixo disso, só recusa. A conferência fica gravada na
   candidatura (`squad_application_evidence.confirmed`).
 - Quem é apto e não cabe vai para a **lista de espera**: faltou lugar, não algo na pessoa.
 - Quem não atende recebe "Ainda não atende", com o retorno, e pode contestar.
 - Fora de um squad, a pessoa pode ter várias candidaturas ao mesmo tempo. Confirmar uma encerra as
   outras, sem recusa.
-- Se os critérios mudam com candidatura aberta, a candidatura continua e é conferida pela versão que a
-  pessoa leu. O aviso informa; ela mantém ou retira.
+- Os critérios ficam fixos durante o projeto (decidido em 03/12, MVP): cada pessoa se candidata com as
+  habilidades que já respondeu, e a candidatura é conferida por eles. Versões do questionário (ideia do
+  Renan e da Sther) vão para a validação do time; se entrarem, vale a versão que a pessoa respondeu.
 - Uma nova candidatura depois de "Ainda não atende" mostra "O que mudou" só nos critérios que faltaram; a
   anterior fica no histórico.
 - Projeto encerrado com candidatura aberta: a candidatura e a lista de espera se encerram, sem recusa.
@@ -320,17 +323,15 @@ portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num luga
 Estado no protótipo (02/12): a candidatura ganhou `waitlisted` (com `waitlistedAt`) e `offered` (com
 `offeredAt`). Sem lugar livre, o capitão põe a candidatura na lista; quando um lugar abre, oferece à
 primeira da fila, e a pessoa confirma em 3 dias ou volta ao fim da lista. O lugar oferecido conta como
-reservado. Ainda faltam a indicação automática do Hub com os 2 dias do capitão, a segunda opção e a
-trava dos critérios.
+reservado. Ainda faltam a indicação automática do Hub com os 2 dias do capitão e a trava dos
+critérios.
 
-- Uma oferta por pessoa. Pela função principal só se ela atende aos critérios dela; senão, pela segunda
-  opção.
+- Uma oferta por pessoa, pela função da candidatura.
 - O lugar oferecido fica reservado por 3 dias. Quem perde o prazo volta ao fim da lista de espera.
 - Quando um lugar abre, o Hub indica a primeira da lista e o capitão confere em 2 dias.
 - Quem desiste de um lugar reservado libera o lugar para a próxima da lista, que tem 3 dias cheios.
 - Vários lugares abertos ao mesmo tempo: as ofertas saem juntas, um lugar reservado para cada, para
   ninguém perder o lugar para alguém mais rápido.
-- Os critérios de uma função ficam travados enquanto há oferta dela em andamento.
 - O capitão ajusta os lugares, nunca abaixo dos ocupados e reservados.
 - Convite do GitHub: um reenvio só. A pessoa pode avisar que não vai, e o capitão pode liberar o lugar
   antes do prazo.
````
