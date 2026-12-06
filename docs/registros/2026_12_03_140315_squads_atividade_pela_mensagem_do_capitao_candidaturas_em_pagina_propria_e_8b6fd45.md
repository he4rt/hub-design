---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: 8b6fd45b25f15c8f9b12cd8bec82f9ac52b9eaf6
data_autoria: 2026-12-03T14:03:15-03:00
---

# Atividade pela mensagem do capitão, candidaturas em página própria e cor do squad na faixa

## O que mudou

Reconstrução do commit [8b6fd45](https://github.com/he4rt/hub-design/commit/8b6fd45b25f15c8f9b12cd8bec82f9ac52b9eaf6).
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
index ec8fa62..39d3eda 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -414,14 +414,27 @@ de novo. As regras abaixo ficam para quando ela entrar.
 ### Atividade
 
 - Não há pausa: um lugar parado é um lugar que outra pessoa poderia ocupar.
-- Aos 10 dias sem atividade no GitHub, o Hub avisa a pessoa em Meu squad: "Vou continuar" ou "Sair do
-  squad". Sem resposta em 5 dias, o capitão fala com ela por fora do Hub; Decidir agora mostra quem
-  recebeu o aviso.
-- Aos 20 dias sem atividade, o lugar fica livre ("Lugar livre por inatividade") e chama a lista de
-  espera. Não é punição, e nada sai do histórico da pessoa. O capitão não entra na conta.
+- Decidido em 03/12: o Hub não fala com a pessoa nem libera o lugar sozinho. Ele avisa o capitão, e a
+  conversa acontece no Hub, entre os dois.
+- Aos 10 dias sem atividade no GitHub, só o capitão vê, em Decidir agora: "<Nome> está sem atividade há N
+  dias.", com "Mandar mensagem". O botão abre um formulário curto com um texto sugerido, que ele edita
+  ("Oi, <primeiro nome>! Percebemos que você está sem atividade no <projeto> há alguns dias. Está tudo
+  bem? Você pretende continuar no projeto?"), com ao menos 20 caracteres e moderação automática.
+- A pessoa lê a mensagem em Meu squad, como vinda do capitão (nome, foto, texto e data), com duas
+  respostas: "Vou continuar" (a contagem recomeça) ou "Quero sair" (começa o aviso de saída do membro,
+  o mesmo de "Sair do squad", com 3 dias para repensar). O capitão lê a resposta em Decidir agora por 7
+  dias, e a saída entra no histórico do squad.
+- Aos 20 dias sem atividade, se a pessoa não respondeu à mensagem, o capitão ganha "Liberar o lugar",
+  com confirmação. A participação fecha com "Lugar livre por inatividade", o lugar chama a lista de
+  espera e a saída entra no histórico. A ação recusa antes dos 20 dias, sem mensagem ou depois de uma
+  resposta. Não é punição, e nada sai do histórico da pessoa. O capitão não entra na conta.
 - Atividade (protótipo): a maior data entre `memberships.last_active_at` (entrada ou "Vou continuar"),
-  os itens do board e PRs da pessoa no projeto e as entregas com crédito dela (`lastActivity`). O aviso
-  fica em `inactivity_notice_at`; `settleInactivity` roda antes de cada leitura e ação.
+  os itens do board e PRs da pessoa no projeto e as entregas com crédito dela (`lastActivity`). A
+  mensagem fica na participação (`inactivity_message`, `inactivity_message_at`, `inactivity_message_by`,
+  `inactivity_answer`, `inactivity_answered_at`, no lugar do antigo `inactivity_notice_at`) e só a
+  pessoa, o capitão e a staff a leem. Ela vale para o trecho atual sem atividade: depois de uma
+  atividade nova, o capitão é avisado de novo aos 10 dias e uma mensagem nova apaga a resposta anterior.
+  Regras em `needsInactivityMessage`, `awaitsInactivityAnswer` e `freeSeatBlocker`; nada roda sozinho.
 
 ### Subcapitão e sucessão
 
@@ -469,8 +482,8 @@ valem desde a rodada 3.
 | Prazo do convite do GitHub | 7 dias |
 | Reenvios do convite do GitHub | 1 |
 | Extensões sem a staff | 2 |
-| Aviso de inatividade | 10 dias |
-| Lugar livre por inatividade | 20 dias |
+| Capitão é avisado da inatividade | 10 dias |
+| Capitão pode liberar o lugar | 20 dias (sem resposta à mensagem) |
 | Aviso recomendado de saída do capitão | 7 dias |
 | Capitão abre a votação de subcapitão | 14 dias |
 | Inscrição para subcapitão | 7 dias |
@@ -662,7 +675,7 @@ junto. A URL do squad não muda depois de publicada.
 | Teste de entrada | `/app/squads/entry-test` | `panel-app/features/squads/entry-test/pages/show.tsx` | Instruções; estado: sem PR, PR aberto esperando a staff, aprovado, fechado sem merge (link para os comentários) |
 | Candidatura | `/app/squads/:squad/projects/:project/applications/create` | `.../squads/squads/applications/pages/create.tsx` | Perguntas do capitão; bloqueada sem teste aprovado, sem lugar ou com candidatura pendente |
 | Minhas candidaturas | `/app/squads/applications` | `.../squads/applications/pages/index.tsx` | Estado de cada uma, retorno do capitão, convite do GitHub pendente |
-| Meu squad | `/app/squads/:squad` | `.../squads/squads/pages/show.tsx` | Visão geral: pessoas, entregas do projeto, card do projeto (duração e "Termina em"), convite para capitão, aviso de atividade, subcapitão e votação, Pedir validação, Sair do squad |
+| Meu squad | `/app/squads/:squad` | `.../squads/squads/pages/show.tsx` | Visão geral: pessoas, entregas do projeto, card do projeto (duração e "Termina em"), convite para capitão, mensagem do capitão sobre atividade, subcapitão e votação, Pedir validação, Sair do squad |
 | Board | `/app/squads/:squad/board` | `.../squads/squads/pages/board.tsx` | Board espelhado e minhas entregas |
 | Histórico | `/app/squads/:squad/history` | `.../squads/squads/pages/history.tsx` | Projetos anteriores e log do squad (aba própria desde a rodada 3) |
 
@@ -757,7 +770,9 @@ o prefixo `/app/squads/` com `{squad}`.
 | `POST /app/squads/{squad}/subcaptain-invitations` | `panel-app.squads.subcaptain-invitations.store` | `inviteSubcaptain` | Capitão | Votação fechada sem eleito; convidado do squad |
 | `PATCH /app/squads/{squad}/subcaptain-invitations` | `panel-app.squads.subcaptain-invitations.update` | `answerSubcaptainInvitation` | Convidado | Convite dele |
 | `DELETE /app/squads/{squad}/subcaptain` | `panel-app.squads.subcaptain.destroy` | `leaveSubcaptainRole` | Subcapitão | É o subcapitão |
-| `POST /app/squads/{squad}/activity` | `panel-app.squads.activity.store` | `confirmActivity` | Membro | Aviso de inatividade aberto |
+| `POST /app/squads/{squad}/members/{membership}/inactivity-messages` | `panel-app.squads.members.inactivity-messages.store` | `sendInactivityMessage` | Capitão | 10 dias sem atividade e nenhuma mensagem esperando resposta; não para o capitão nem para quem avisou a saída; texto com ao menos 20 caracteres aprovado pela moderação |
+| `PATCH /app/squads/{squad}/members/inactivity-message` | `panel-app.squads.members.inactivity-messages.update` | `answerInactivityMessage` | O próprio membro | Mensagem do capitão sem resposta; "Vou continuar" recomeça a contagem, "Quero sair" começa o aviso de saída |
+| `DELETE /app/squads/{squad}/members/{membership}` | `panel-app.squads.members.destroy` | `freeInactiveSeat` | Capitão | 20 dias sem atividade; mensagem mandada no trecho atual e sem resposta; sem aviso de saída. Fecha com "Lugar livre por inatividade" |
 | `DELETE /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.destroy` | `removeMember` | Super admin | Motivo obrigatório |
 | `PATCH /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.update` | `reassignMember` | Super admin | Motivo; squad de destino com projeto ativo |
 | `PATCH /admin/squads/rules/{rule}` | `panel-admin.squads.rules.update` | `updateSquadRule` | Super admin | Regra com efeito no Hub; inteiro dentro do limite; valor diferente do atual; motivo com ao menos 10 caracteres |
@@ -792,7 +807,7 @@ Novos, já no `PRODUCT_METRICS.md`:
 | Candidatura | Preencher respostas válidas; Lotar os lugares (erro esperado); Esquecer o teste (erro esperado) |
 | Minhas candidaturas | Capitão aceita; Capitão recusa com retorno; Convite do GitHub aceito |
 | Candidaturas (capitão) | Gerar 30 candidaturas; Recusar sem retorno (erro esperado) |
-| Meu squad | Item vai para Feito; Chegar webhook fora de ordem; GitHub fora do ar; Capitão pede o encerramento; Staff recusa o pedido; Segui no projeto novo; 11 dias sem atividade; 21 dias sem atividade; Staff convida você para capitão de outro squad; Capitão abre a votação de subcapitão; Ana se inscreve e as inscrições acabam; Acabar a votação; Passar o prazo de abrir a votação; Ana vira subcapitã; Capitão usa as extensões sem a staff; Acabar o prazo do "Não vou continuar" |
+| Meu squad | Item vai para Feito; Chegar webhook fora de ordem; GitHub fora do ar; Capitão pede o encerramento; Staff recusa o pedido; Segui no projeto novo; 11 dias sem atividade de Ana; Capitão manda a mensagem a Ana; Ana responde "Vou continuar"; Ana responde "Quero sair"; 21 dias sem atividade, sem resposta; Liberar o lugar de Ana antes de 20 dias (erro esperado); Staff convida você para capitão de outro squad; Capitão abre a votação de subcapitão; Ana se inscreve e as inscrições acabam; Acabar a votação; Passar o prazo de abrir a votação; Ana vira subcapitã; Capitão usa as extensões sem a staff; Acabar o prazo do "Não vou continuar" |
 | Histórico (Meu squad) | Entrar como Ana ou Rafael; Esvaziar o histórico deste squad |
 | Novo projeto (capitão) | Todos seguem; Ninguém segue, com retorno; Não segue sem retorno (erro esperado) |
 | Explorar squads | Não segui para o projeto novo (com retorno) |
````
