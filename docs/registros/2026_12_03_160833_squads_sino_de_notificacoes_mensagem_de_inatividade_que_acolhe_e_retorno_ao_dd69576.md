---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: dd69576dc9b5bceaaee5d717462cd42839de7e93
data_autoria: 2026-12-03T16:08:33-03:00
---

# Sino de notificações, mensagem de inatividade que acolhe e retorno ao liberar o lugar

## O que mudou

Reconstrução do commit [dd69576](https://github.com/he4rt/hub-design/commit/dd69576dc9b5bceaaee5d717462cd42839de7e93).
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
index 39d3eda..be96571 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -424,16 +424,38 @@ de novo. As regras abaixo ficam para quando ela entrar.
   respostas: "Vou continuar" (a contagem recomeça) ou "Quero sair" (começa o aviso de saída do membro,
   o mesmo de "Sair do squad", com 3 dias para repensar). O capitão lê a resposta em Decidir agora por 7
   dias, e a saída entra no histórico do squad.
-- Aos 20 dias sem atividade, se a pessoa não respondeu à mensagem, o capitão ganha "Liberar o lugar",
-  com confirmação. A participação fecha com "Lugar livre por inatividade", o lugar chama a lista de
-  espera e a saída entra no histórico. A ação recusa antes dos 20 dias, sem mensagem ou depois de uma
-  resposta. Não é punição, e nada sai do histórico da pessoa. O capitão não entra na conta.
+- Prazo mínimo depois da mensagem (decidido em 03/12): o capitão ganha "Liberar o lugar", com
+  confirmação, só quando a pessoa tem 20 dias sem atividade **e** passaram 3 dias da mensagem sem
+  resposta (regra `inactivity_answer_days`, lida com `ruleAt` na data da mensagem). Antes disso, a
+  linha dele em Decidir agora diz "Pode liberar o lugar a partir de <data>", a maior das duas datas
+  (`inactivityFreeAt`). A participação fecha com "Lugar livre por inatividade", o lugar chama a lista
+  de espera e a saída entra no histórico. A ação recusa antes dos 20 dias, antes dos 3 dias da
+  mensagem, sem mensagem ou depois de uma resposta. Não é punição, e nada sai do histórico da pessoa.
+  O capitão não entra na conta.
+- Ciclo de repetição: depois de um "Vou continuar", o próximo aviso vem com 7 dias sem atividade (regra
+  `inactivity_repeat_days`), não 10. A participação conta as respostas "Vou continuar"
+  (`inactivity_repeats`). Na repetição, a linha do capitão diz "<Nome> disse que ia continuar, mas está
+  sem atividade de novo há N dias.", e o texto sugerido só acolhe, sem prazo nem ameaça ("Oi, <nome>!
+  Sentimos sua falta no <projeto> de novo. Se a rotina apertou, tudo bem, acontece. Me conta como você
+  está e se quer seguir com a gente?"). A pessoa vê só a mensagem e os dois botões, sem prazo: sem
+  resposta, o capitão decide o que fazer. Os prazos ficam na linha do capitão.
+- Liberar o lugar exige um retorno do capitão para a pessoa (pelo menos 30 caracteres, moderado), guardado
+  em `exit_feedback`. Só a pessoa lê: em Explorar squads ("Seu lugar no <squad> ficou livre…", com o
+  retorno) e no sino de notificações. A mensagem do capitão também chega pelo sino.
+- O super admin acompanha tudo: vê as mesmas linhas em Decidir agora (Meu squad de qualquer squad),
+  manda a mensagem e libera o lugar com as mesmas checagens (`canManageSquad`). Na página do squad em
+  `/admin`, o bloco "Acompanhamento" lista quem está sem atividade: nome, dias, estado da mensagem (sem
+  mensagem, enviada em <data>, respondeu "Vou continuar" ou "Quero sair") e quando o lugar pode ser
+  liberado (`inactivityCases`). A lista de squads marca "N sem atividade" (sem mensagem ou esperando
+  resposta).
+- A mensagem não entra no histórico do squad; "Quero sair" e o lugar liberado entram.
 - Atividade (protótipo): a maior data entre `memberships.last_active_at` (entrada ou "Vou continuar"),
   os itens do board e PRs da pessoa no projeto e as entregas com crédito dela (`lastActivity`). A
   mensagem fica na participação (`inactivity_message`, `inactivity_message_at`, `inactivity_message_by`,
-  `inactivity_answer`, `inactivity_answered_at`, no lugar do antigo `inactivity_notice_at`) e só a
-  pessoa, o capitão e a staff a leem. Ela vale para o trecho atual sem atividade: depois de uma
-  atividade nova, o capitão é avisado de novo aos 10 dias e uma mensagem nova apaga a resposta anterior.
+  `inactivity_answer`, `inactivity_answered_at`, `inactivity_repeats`, no lugar do antigo
+  `inactivity_notice_at`) e só a pessoa, o capitão, o super admin e a staff a leem. Ela vale para o
+  trecho atual sem atividade: depois de uma atividade nova, o capitão é avisado de novo (aos 10 dias, ou
+  aos 7 depois de um "Vou continuar") e uma mensagem nova apaga a resposta anterior.
   Regras em `needsInactivityMessage`, `awaitsInactivityAnswer` e `freeSeatBlocker`; nada roda sozinho.
 
 ### Subcapitão e sucessão
@@ -484,6 +506,8 @@ valem desde a rodada 3.
 | Extensões sem a staff | 2 |
 | Capitão é avisado da inatividade | 10 dias |
 | Capitão pode liberar o lugar | 20 dias (sem resposta à mensagem) |
+| Prazo para responder ao capitão | 3 dias (o lugar só é liberado depois dele) |
+| Novo aviso depois de 'Vou continuar' | 7 dias |
 | Aviso recomendado de saída do capitão | 7 dias |
 | Capitão abre a votação de subcapitão | 14 dias |
 | Inscrição para subcapitão | 7 dias |
@@ -675,7 +699,7 @@ junto. A URL do squad não muda depois de publicada.
 | Teste de entrada | `/app/squads/entry-test` | `panel-app/features/squads/entry-test/pages/show.tsx` | Instruções; estado: sem PR, PR aberto esperando a staff, aprovado, fechado sem merge (link para os comentários) |
 | Candidatura | `/app/squads/:squad/projects/:project/applications/create` | `.../squads/squads/applications/pages/create.tsx` | Perguntas do capitão; bloqueada sem teste aprovado, sem lugar ou com candidatura pendente |
 | Minhas candidaturas | `/app/squads/applications` | `.../squads/applications/pages/index.tsx` | Estado de cada uma, retorno do capitão, convite do GitHub pendente |
-| Meu squad | `/app/squads/:squad` | `.../squads/squads/pages/show.tsx` | Visão geral: pessoas, entregas do projeto, card do projeto (duração e "Termina em"), convite para capitão, mensagem do capitão sobre atividade, subcapitão e votação, Pedir validação, Sair do squad |
+| Meu squad | `/app/squads/:squad` | `.../squads/squads/pages/show.tsx` | Visão geral: pessoas, entregas do projeto, card do projeto (duração e "Termina em"), convite para capitão (quem só foi convidado, sem estar no squad, vê o convite como a página inteira: "Convite para capitão do <squad>", brasão, descrição, quem convidou e quando, motivo, Aceitar e Recusar), mensagem do capitão sobre atividade, subcapitão e votação, Pedir validação, Sair do squad |
 | Board | `/app/squads/:squad/board` | `.../squads/squads/pages/board.tsx` | Board espelhado e minhas entregas |
 | Histórico | `/app/squads/:squad/history` | `.../squads/squads/pages/history.tsx` | Projetos anteriores e log do squad (aba própria desde a rodada 3) |
 
@@ -693,9 +717,9 @@ junto. A URL do squad não muda depois de publicada.
 
 | Página | URL | Arquivo | Conteúdo |
 | --- | --- | --- | --- |
-| Squads | `/admin/squads` | `panel-admin/features/squads/squads/pages/index.tsx` | Todos os squads, estado, capitão, projeto atual, pendências do capitão |
+| Squads | `/admin/squads` | `panel-admin/features/squads/squads/pages/index.tsx` | Todos os squads, estado, capitão, projeto atual ("N sem atividade" quando há casos de inatividade), pendências do capitão |
 | Novo squad | `/admin/squads/create` | `.../squads/squads/pages/create.tsx` | Nome, descrição, brasão, capitão (convidado) |
-| Squad | `/admin/squads/:squad` | `.../squads/squads/pages/show.tsx` | Brasão; inativo numa linha ("Inativo, sem projeto." + Novo projeto, "Inativo, sem capitão." + Alocar capitão); convite de capitão com Cancelar; Escolher sucessor durante o aviso; subcapitão; lista "Pessoas" com a função sob o nome; log; ações de super admin com motivo |
+| Squad | `/admin/squads/:squad` | `.../squads/squads/pages/show.tsx` | Brasão; inativo numa linha ("Inativo, sem projeto." + Novo projeto, "Inativo, sem capitão." + Alocar capitão); convite de capitão com Cancelar; Escolher sucessor durante o aviso; subcapitão; lista "Pessoas" com a função sob o nome; "Acompanhamento" (quem está sem atividade, dias, estado da mensagem e quando o lugar pode ser liberado); log; ações de super admin com motivo |
 | Novo projeto | `/admin/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Campos padronizados, criar ou vincular repositório |
 | Testes de entrada | `/admin/squads/entry-tests` | `.../squads/entry-tests/pages/index.tsx` | PRs esperando revisão, mais antigos primeiro, com link para o GitHub |
 | Pedidos | `/admin/squads/requests` | `.../squads/squads/requests/pages/index.tsx` | Fila única de decisões da staff: tipo, squad, projeto, quem pediu, prazo, estado e decisão; Decidir abre a decisão |
@@ -770,9 +794,9 @@ o prefixo `/app/squads/` com `{squad}`.
 | `POST /app/squads/{squad}/subcaptain-invitations` | `panel-app.squads.subcaptain-invitations.store` | `inviteSubcaptain` | Capitão | Votação fechada sem eleito; convidado do squad |
 | `PATCH /app/squads/{squad}/subcaptain-invitations` | `panel-app.squads.subcaptain-invitations.update` | `answerSubcaptainInvitation` | Convidado | Convite dele |
 | `DELETE /app/squads/{squad}/subcaptain` | `panel-app.squads.subcaptain.destroy` | `leaveSubcaptainRole` | Subcapitão | É o subcapitão |
-| `POST /app/squads/{squad}/members/{membership}/inactivity-messages` | `panel-app.squads.members.inactivity-messages.store` | `sendInactivityMessage` | Capitão | 10 dias sem atividade e nenhuma mensagem esperando resposta; não para o capitão nem para quem avisou a saída; texto com ao menos 20 caracteres aprovado pela moderação |
-| `PATCH /app/squads/{squad}/members/inactivity-message` | `panel-app.squads.members.inactivity-messages.update` | `answerInactivityMessage` | O próprio membro | Mensagem do capitão sem resposta; "Vou continuar" recomeça a contagem, "Quero sair" começa o aviso de saída |
-| `DELETE /app/squads/{squad}/members/{membership}` | `panel-app.squads.members.destroy` | `freeInactiveSeat` | Capitão | 20 dias sem atividade; mensagem mandada no trecho atual e sem resposta; sem aviso de saída. Fecha com "Lugar livre por inatividade" |
+| `POST /app/squads/{squad}/members/{membership}/inactivity-messages` | `panel-app.squads.members.inactivity-messages.store` | `sendInactivityMessage` | Capitão ou super admin | 10 dias sem atividade (7 depois de um "Vou continuar") e nenhuma mensagem esperando resposta; não para o capitão nem para quem avisou a saída; texto com ao menos 20 caracteres aprovado pela moderação |
+| `PATCH /app/squads/{squad}/members/inactivity-message` | `panel-app.squads.members.inactivity-messages.update` | `answerInactivityMessage` | O próprio membro | Mensagem do capitão sem resposta; "Vou continuar" recomeça a contagem e soma uma repetição, "Quero sair" começa o aviso de saída |
+| `DELETE /app/squads/{squad}/members/{membership}` | `panel-app.squads.members.destroy` | `freeInactiveSeat` | Capitão ou super admin | 20 dias sem atividade; mensagem mandada no trecho atual e sem resposta há 3 dias; sem aviso de saída. Fecha com "Lugar livre por inatividade" |
 | `DELETE /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.destroy` | `removeMember` | Super admin | Motivo obrigatório |
 | `PATCH /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.update` | `reassignMember` | Super admin | Motivo; squad de destino com projeto ativo |
 | `PATCH /admin/squads/rules/{rule}` | `panel-admin.squads.rules.update` | `updateSquadRule` | Super admin | Regra com efeito no Hub; inteiro dentro do limite; valor diferente do atual; motivo com ao menos 10 caracteres |
@@ -807,7 +831,7 @@ Novos, já no `PRODUCT_METRICS.md`:
 | Candidatura | Preencher respostas válidas; Lotar os lugares (erro esperado); Esquecer o teste (erro esperado) |
 | Minhas candidaturas | Capitão aceita; Capitão recusa com retorno; Convite do GitHub aceito |
 | Candidaturas (capitão) | Gerar 30 candidaturas; Recusar sem retorno (erro esperado) |
-| Meu squad | Item vai para Feito; Chegar webhook fora de ordem; GitHub fora do ar; Capitão pede o encerramento; Staff recusa o pedido; Segui no projeto novo; 11 dias sem atividade de Ana; Capitão manda a mensagem a Ana; Ana responde "Vou continuar"; Ana responde "Quero sair"; 21 dias sem atividade, sem resposta; Liberar o lugar de Ana antes de 20 dias (erro esperado); Staff convida você para capitão de outro squad; Capitão abre a votação de subcapitão; Ana se inscreve e as inscrições acabam; Acabar a votação; Passar o prazo de abrir a votação; Ana vira subcapitã; Capitão usa as extensões sem a staff; Acabar o prazo do "Não vou continuar" |
+| Meu squad | Item vai para Feito; Chegar webhook fora de ordem; GitHub fora do ar; Capitão pede o encerramento; Staff recusa o pedido; Segui no projeto novo; 11 dias sem atividade de Ana; Capitão manda a mensagem a Ana; Ana responde "Vou continuar"; Ana responde "Quero sair"; 21 dias sem atividade, mensagem de ontem (ainda não pode liberar); 21 dias sem atividade, mensagem de 3+ dias sem resposta; Ana disse "Vou continuar" e parou de novo (novo aviso aos 7 dias); Liberar o lugar de Ana antes de 20 dias (erro esperado); Staff convida você para capitão de outro squad; Capitão abre a votação de subcapitão; Ana se inscreve e as inscrições acabam; Acabar a votação; Passar o prazo de abrir a votação; Ana vira subcapitã; Capitão usa as extensões sem a staff; Acabar o prazo do "Não vou continuar" |
 | Histórico (Meu squad) | Entrar como Ana ou Rafael; Esvaziar o histórico deste squad |
 | Novo projeto (capitão) | Todos seguem; Ninguém segue, com retorno; Não segue sem retorno (erro esperado) |
 | Explorar squads | Não segui para o projeto novo (com retorno) |
````
