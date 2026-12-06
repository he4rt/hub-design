---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: fef0ecb078860ed96d287ebf0ce63ad3381baa28
data_autoria: 2026-12-03T02:11:38-03:00
---

# Capitão por convite, subcapitão, atividade, extensões, brasão e telas refeitas

## O que mudou

Reconstrução do commit [fef0ecb](https://github.com/he4rt/hub-design/commit/fef0ecb078860ed96d287ebf0ce63ad3381baa28).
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
index db82d77..ec8fa62 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -276,16 +276,18 @@ uma **vacancy**.
 ### Ações do super admin
 
 Trocar capitão, tirar membro e realocar membro para outro squad exigem motivo. Cada uma grava uma
-entrada no log do squad com autor e motivo, e ajusta o time no GitHub. Na troca, a participação do
-capitão anterior fecha com o motivo como `leftReason`, e o log grava a saída dele e o novo capitão.
-Alocar capitão numa vacancy não pede motivo. Nada do que a pessoa fez é
-removido do log nem do histórico dela.
+entrada no log do squad com autor e motivo, e ajusta o time no GitHub. Desde a rodada 3, trocar ou
+alocar capitão é um convite (`squad_captain_invitations`): a pessoa aceita ou recusa no Hub. Ao aceitar,
+a participação do capitão anterior fecha com o motivo como `leftReason`, e o log grava a saída dele e o
+novo capitão. Alocar capitão numa vaga, ou escolher o sucessor durante o aviso de saída, não pede
+motivo. Nada do que a pessoa fez é removido do log nem do histórico dela.
 
 ## Regras aprovadas das POCs
 
-Regras desenhadas nas POCs de squads e aprovadas pela Dandan. As POCs foram removidas em 03/12: cada
-regra que ainda não tem tela vira ação, banco e API quando a tela for construída. Os números são a
-hipótese v0 de "Regras dos squads" e ficam num lugar só (ver Números).
+Regras desenhadas nas POCs de squads e aprovadas pela Dandan. As POCs foram removidas em 03/12. Na
+rodada 3 (03/12), brasão, duração e extensões, convite de capitão, subcapitão e votação, atividade e
+transferência ganharam ação, banco e tela; a oferta indicada pelo Hub e a contestação ainda não. Os
+números são os de "Regras dos squads" e ficam num lugar só (ver Números).
 
 ### Projeto e tamanho
 
@@ -296,12 +298,15 @@ hipótese v0 de "Regras dos squads" e ficam num lugar só (ver Números).
   por pessoa, quem do projeto anterior segue, com a mesma função e o mesmo lugar. Um time que funciona
   e entrega vale mais, mas levar sempre todo mundo parece panelinha e fecha lugares. Abaixo de 8
   pessoas, todo projeto novo abre pelo menos 1 lugar.
-- Duração prevista em semanas: 4, 6, 8 ou 12. A data final conta a partir do início, que só acontece
-  depois que todas as pessoas que se candidataram receberam retorno.
+- Duração prevista em semanas: 4, 6, 8 ou 12, escolhida nos dois formulários de novo projeto
+  (`projects.duration_weeks`). A data final conta a partir do início, que só acontece depois que todas
+  as pessoas que se candidataram receberam retorno; Meu squad mostra "Termina em" (`projectEndsAt`).
 - O capitão pode reaproveitar os critérios do último projeto encerrado do squad; nada vem preenchido
   sozinho (ver "Candidatura por função").
-- O capitão estende o prazo duas vezes sozinho. A terceira extensão é um pedido à staff, que aprova ou
-  recusa, sem conversa no meio. Toda extensão entra no log.
+- O capitão estende o prazo duas vezes sozinho (regra "Extensões sem a staff"), de 1 a 4 semanas, com
+  motivo. A terceira extensão é um pedido à staff em Pedidos, que aprova ou recusa com motivo, sem
+  conversa no meio. Toda extensão aprovada entra no log. Tabela `project_extensions`; ações
+  `panel-app.squads.projects.extensions.store` e `panel-admin.squads.projects.extensions.update`.
 - Quem segue recebe o aviso de que continua no projeto novo, com "Não vou continuar" por 3 dias; sem
   resposta, continua. O subcapitão segue no papel sem confirmar, e o aviso lembra que ele pode deixar
   o papel quando quiser.
@@ -312,7 +317,10 @@ hipótese v0 de "Regras dos squads" e ficam num lugar só (ver Números).
 ### Brasão
 
 - Todo squad tem um brasão: forma, símbolo e cor, escolhidos pela staff ao criar o squad, que o
-  capitão pode trocar depois.
+  capitão pode trocar depois em Meu squad ("Mudar o brasão", `panel-app.squads.crest.update`). Colunas
+  `crest_shape`, `crest_symbol` e `crest_color` em `squads`; desenho em
+  `src/components/squads/squad-crest.tsx`. Aparece no squad do admin e em Meu squad; o catálogo e a
+  página pública do squad recebem `Squad.crest` e ainda não o mostram.
 
 ### Candidatura por função
 
@@ -392,21 +400,28 @@ de novo. As regras abaixo ficam para quando ela entrar.
 
 - O membro está em um squad por vez. O capitão também, para não ficar sobrecarregado: lidera um
   squad só e não participa de outro.
-- A staff pode alocar como capitão quem está em outro squad. A pessoa é avisada no Hub e precisa aceitar:
-  ao aceitar, sai do squad em que estava; se recusar, a staff aloca outra pessoa. Ainda sem tela.
+- A staff pode alocar como capitão quem está em outro squad. A pessoa é avisada no Hub (card "Convite
+  para capitão" em Meu squad do squad atual, ou no Meu squad do squad do convite) e precisa aceitar: ao
+  aceitar, sai do squad em que estava; se recusar, o pedido volta para a staff em Pedidos ("Alocar
+  capitão"), até ela convidar outra pessoa.
 - O capitão não se candidata a outro squad que já tem capitão. Para trocar, ele avisa a saída e pede à
   staff um squad sem capitão, onde entra como capitão depois da data que informou. Até o pedido ter tela
   (Pedidos), a candidatura dele é recusada.
 - Dentro de um squad, ele tem uma candidatura de transferência por vez. Confirmar o lugar no squad novo
-  o tira do atual; o lugar dele volta para a lista de espera do squad que deixou.
+  (convite do GitHub aceito, `inviteAccepted`) fecha a participação atual com "Transferência para
+  <squad>"; o lugar livre aparece em Decidir agora para a próxima da lista de espera.
 
 ### Atividade
 
 - Não há pausa: um lugar parado é um lugar que outra pessoa poderia ocupar.
-- Aos 10 dias sem atividade no GitHub, o Hub avisa a pessoa: continuar ou sair. Sem resposta em 5 dias,
-  o capitão fala com ela por fora do Hub.
-- Aos 20 dias sem atividade, o lugar fica livre e chama a lista de espera. Não é punição, e nada sai do
-  histórico da pessoa.
+- Aos 10 dias sem atividade no GitHub, o Hub avisa a pessoa em Meu squad: "Vou continuar" ou "Sair do
+  squad". Sem resposta em 5 dias, o capitão fala com ela por fora do Hub; Decidir agora mostra quem
+  recebeu o aviso.
+- Aos 20 dias sem atividade, o lugar fica livre ("Lugar livre por inatividade") e chama a lista de
+  espera. Não é punição, e nada sai do histórico da pessoa. O capitão não entra na conta.
+- Atividade (protótipo): a maior data entre `memberships.last_active_at` (entrada ou "Vou continuar"),
+  os itens do board e PRs da pessoa no projeto e as entregas com crédito dela (`lastActivity`). O aviso
+  fica em `inactivity_notice_at`; `settleInactivity` roda antes de cada leitura e ação.
 
 ### Subcapitão e sucessão
 
@@ -422,10 +437,15 @@ de novo. As regras abaixo ficam para quando ela entrar.
   pode alocá-lo de novo como capitão na data. O aviso entra no log, e o squad inteiro vê um card com a
   data.
 - Até a data, ele continua capitão e ninguém é alocado no lugar dele, nem pela staff: o prazo é dele.
-- Na data, o capitão sai do squad. Com subcapitão, o subcapitão assume e o squad elege um subcapitão
-  novo. Sem subcapitão, a staff aloca o capitão a partir desse dia; até ele assumir, o squad fica
-  `inactive` e o projeto fica parado, sem candidaturas e sem aceitar entregas. Nada é encerrado.
-- O subcapitão ainda não existe no Hub: hoje, na data, o squad sempre espera a staff.
+- Na data, o capitão sai do squad. Durante o aviso, a staff pode escolher o sucessor ("Escolher
+  sucessor"); ele aceita e assume na data. Sem sucessor, o subcapitão assume e o squad elege um
+  subcapitão novo. Sem os dois, a staff aloca o capitão a partir desse dia; até ele assumir, o squad
+  fica `inactive` e o projeto fica parado, sem candidaturas e sem aceitar entregas. Nada é encerrado.
+- No protótipo (rodada 3): `squads.subcaptain_id`, `subcaptain_invitee_id` e `captain_since`; tabelas
+  `squad_subcaptain_votes`, `squad_subcaptain_candidates` e `squad_subcaptain_ballots`. Cada membro só
+  lê o próprio voto; o eleito é quem tem mais "sim" que "não" (empate: quem se inscreveu antes).
+  `settleSubcaptainVotes` abre a votação no prazo e a apura. O subcapitão levado ao projeto novo segue
+  no papel.
 
 ### Números (Regras dos squads)
 
@@ -435,7 +455,8 @@ super admin muda (`panel-admin.squads.rules.update`, `updateSquadRule`), com mot
 caracteres e um inteiro dentro do limite de cada regra. A mudança vale só para processos novos: cada
 oferta, convite, janela ou pedido lê o valor em vigor quando começou (`ruleAt`). Os capitães veem a
 mudança em Decidir agora por 14 dias. A staff só lê. As regras sem processo no Hub (conferência do
-lugar, extensões, inatividade, subcapitão, contestação) aparecem como "Sem efeito ainda".
+lugar pelo capitão e contestação) aparecem como "Sem efeito ainda"; extensões, inatividade e subcapitão
+valem desde a rodada 3.
 
 | Regra | Valor |
 | --- | --- |
@@ -466,8 +487,10 @@ lugar, extensões, inatividade, subcapitão, contestação) aparecem como "Sem e
 - As decisões que esperam a staff (contestação, terceira extensão, encerramento, alocar capitão) ficam
   numa fila única, **Pedidos** (`/admin/squads/requests`, 03/12), cada uma com tipo, squad, projeto,
   quem pediu, prazo, estado e decisão, as pendentes e mais antigas primeiro. O menu mostra quantas
-  esperam. Hoje o único tipo é o pedido de encerramento; a fila é uma visão (`staffRequests`) sobre as
-  tabelas de cada tipo, e os outros entram nela quando tiverem tela. O prazo conta da data do pedido pela
+  esperam. Hoje os tipos são o pedido de encerramento, a terceira extensão (`project_extensions`) e o
+  convite para capitão recusado ("Alocar capitão", que se resolve quando a staff convida outra pessoa);
+  a fila é uma visão (`staffRequests`) sobre as tabelas de cada tipo, e a contestação entra nela quando
+  tiver tela. O prazo conta da data do pedido pela
   regra "Prazo da staff para decidir um pedido".
 - Recusar o pedido de encerramento (03/12): a staff recusa com motivo, e o capitão pede de novo 7 dias depois.
 
@@ -639,7 +662,9 @@ junto. A URL do squad não muda depois de publicada.
 | Teste de entrada | `/app/squads/entry-test` | `panel-app/features/squads/entry-test/pages/show.tsx` | Instruções; estado: sem PR, PR aberto esperando a staff, aprovado, fechado sem merge (link para os comentários) |
 | Candidatura | `/app/squads/:squad/projects/:project/applications/create` | `.../squads/squads/applications/pages/create.tsx` | Perguntas do capitão; bloqueada sem teste aprovado, sem lugar ou com candidatura pendente |
 | Minhas candidaturas | `/app/squads/applications` | `.../squads/applications/pages/index.tsx` | Estado de cada uma, retorno do capitão, convite do GitHub pendente |
-| Meu squad | `/app/squads/:squad` | `.../squads/squads/pages/show.tsx` | Board espelhado, minhas entregas, histórico "eu × time", Pedir validação, Sair do squad |
+| Meu squad | `/app/squads/:squad` | `.../squads/squads/pages/show.tsx` | Visão geral: pessoas, entregas do projeto, card do projeto (duração e "Termina em"), convite para capitão, aviso de atividade, subcapitão e votação, Pedir validação, Sair do squad |
+| Board | `/app/squads/:squad/board` | `.../squads/squads/pages/board.tsx` | Board espelhado e minhas entregas |
+| Histórico | `/app/squads/:squad/history` | `.../squads/squads/pages/history.tsx` | Projetos anteriores e log do squad (aba própria desde a rodada 3) |
 
 ### Capitão (seções de Meu squad, visíveis só a ele e ao super admin)
 
@@ -656,8 +681,8 @@ junto. A URL do squad não muda depois de publicada.
 | Página | URL | Arquivo | Conteúdo |
 | --- | --- | --- | --- |
 | Squads | `/admin/squads` | `panel-admin/features/squads/squads/pages/index.tsx` | Todos os squads, estado, capitão, projeto atual, pendências do capitão |
-| Novo squad | `/admin/squads/create` | `.../squads/squads/pages/create.tsx` | Nome, descrição, capitão opcional |
-| Squad | `/admin/squads/:squad` | `.../squads/squads/pages/show.tsx` | Projetos, membros, log; ações de super admin com motivo |
+| Novo squad | `/admin/squads/create` | `.../squads/squads/pages/create.tsx` | Nome, descrição, brasão, capitão (convidado) |
+| Squad | `/admin/squads/:squad` | `.../squads/squads/pages/show.tsx` | Brasão; inativo numa linha ("Inativo, sem projeto." + Novo projeto, "Inativo, sem capitão." + Alocar capitão); convite de capitão com Cancelar; Escolher sucessor durante o aviso; subcapitão; lista "Pessoas" com a função sob o nome; log; ações de super admin com motivo |
 | Novo projeto | `/admin/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Campos padronizados, criar ou vincular repositório |
 | Testes de entrada | `/admin/squads/entry-tests` | `.../squads/entry-tests/pages/index.tsx` | PRs esperando revisão, mais antigos primeiro, com link para o GitHub |
 | Pedidos | `/admin/squads/requests` | `.../squads/squads/requests/pages/index.tsx` | Fila única de decisões da staff: tipo, squad, projeto, quem pediu, prazo, estado e decisão; Decidir abre a decisão |
@@ -720,7 +745,19 @@ o prefixo `/app/squads/` com `{squad}`.
 | `POST /admin/squads` | `panel-admin.squads.store` | `createSquad` | Staff | Nome e slug únicos |
 | `POST /admin/squads/{squad}/projects` | `panel-admin.squads.projects.store` | `createProject` | Staff | Squad sem projeto ativo; objetivo e ao menos um critério de aceite; capitão com GitHub vinculado; repositório inexistente (criar) ou da organização (vincular) |
 | `POST /app/squads/{squad}/projects` | `panel-app.squads.projects.store` | `createSquadProject` | Capitão do squad | Os mesmos campos do admin; decisão sobre cada pessoa do projeto anterior, com retorno de ao menos 30 caracteres a quem não segue; ao menos um lugar, até 8 pessoas com o capitão; de 1 a 5 critérios por função aberta; candidaturas fechando numa data futura; nome inédito no squad |
-| `PATCH /admin/squads/{squad}/captain` | `panel-admin.squads.captain.update` | `changeCaptain` | Staff para alocar em vacancy; super admin para trocar | Motivo obrigatório ao trocar (ao menos 10 caracteres), que fecha a participação do capitão anterior; novo capitão com GitHub vinculado |
+| `PATCH /admin/squads/{squad}/captain` | `panel-admin.squads.captain.update` | `changeCaptain` | Staff para alocar em vaga ou escolher sucessor no aviso; super admin para trocar | Cria um convite; motivo obrigatório ao trocar (ao menos 10 caracteres); um convite aberto por squad; novo capitão com GitHub vinculado; lugar livre no projeto |
+| `DELETE /admin/squads/captain-invitations/{invitation}` | `panel-admin.squads.captain-invitations.destroy` | `cancelCaptainInvitation` | Staff | Convite pendente ou agendado |
+| `PATCH /app/squads/captain-invitations/{invitation}` | `panel-app.squads.captain-invitations.update` | `acceptCaptainInvitation`, `declineCaptainInvitation` | Convidado | Convite pendente dele; aceitar fecha a participação atual e assume (ou agenda para a data de saída); recusar volta a Pedidos |
+| `PATCH /app/squads/{squad}/crest` | `panel-app.squads.crest.update` | `updateSquadCrest` | Capitão, staff | Forma, símbolo e cor válidos |
+| `POST /app/squads/{squad}/projects/{project}/extensions` | `panel-app.squads.projects.extensions.store` | `extendProject` | Capitão | Projeto ativo com duração; 1 a 4 semanas; motivo com ao menos 10 caracteres; nenhum pedido pendente; passadas as extensões sem a staff, vira pedido |
+| `PATCH /admin/squads/extensions/{extension}` | `panel-admin.squads.projects.extensions.update` | `decideProjectExtension` | Staff | Pedido pendente; recusar exige motivo com ao menos 10 caracteres |
+| `POST /app/squads/{squad}/subcaptain-votes` | `panel-app.squads.subcaptain-votes.store` | `openSubcaptainVote` | Capitão | Capitão e projeto ativo; sem subcapitão, votação ou convite aberto |
+| `POST /app/squads/{squad}/subcaptain-votes/candidates` | `panel-app.squads.subcaptain-votes.candidates.store` | `signUpForSubcaptain` | Membro (não o capitão) | Inscrição aberta; uma vez |
+| `POST /app/squads/{squad}/subcaptain-votes/ballots` | `panel-app.squads.subcaptain-votes.ballots.store` | `voteForSubcaptain` | Membro | Votação aberta; sim ou não; uma vez por candidato; não em si |
+| `POST /app/squads/{squad}/subcaptain-invitations` | `panel-app.squads.subcaptain-invitations.store` | `inviteSubcaptain` | Capitão | Votação fechada sem eleito; convidado do squad |
+| `PATCH /app/squads/{squad}/subcaptain-invitations` | `panel-app.squads.subcaptain-invitations.update` | `answerSubcaptainInvitation` | Convidado | Convite dele |
+| `DELETE /app/squads/{squad}/subcaptain` | `panel-app.squads.subcaptain.destroy` | `leaveSubcaptainRole` | Subcapitão | É o subcapitão |
+| `POST /app/squads/{squad}/activity` | `panel-app.squads.activity.store` | `confirmActivity` | Membro | Aviso de inatividade aberto |
 | `DELETE /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.destroy` | `removeMember` | Super admin | Motivo obrigatório |
 | `PATCH /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.update` | `reassignMember` | Super admin | Motivo; squad de destino com projeto ativo |
 | `PATCH /admin/squads/rules/{rule}` | `panel-admin.squads.rules.update` | `updateSquadRule` | Super admin | Regra com efeito no Hub; inteiro dentro do limite; valor diferente do atual; motivo com ao menos 10 caracteres |
@@ -755,14 +792,16 @@ Novos, já no `PRODUCT_METRICS.md`:
 | Candidatura | Preencher respostas válidas; Lotar os lugares (erro esperado); Esquecer o teste (erro esperado) |
 | Minhas candidaturas | Capitão aceita; Capitão recusa com retorno; Convite do GitHub aceito |
 | Candidaturas (capitão) | Gerar 30 candidaturas; Recusar sem retorno (erro esperado) |
-| Meu squad | Item vai para Feito; Chegar webhook fora de ordem; GitHub fora do ar; Capitão pede o encerramento; Staff recusa o pedido; Segui no projeto novo; Acabar o prazo do "Não vou continuar" |
+| Meu squad | Item vai para Feito; Chegar webhook fora de ordem; GitHub fora do ar; Capitão pede o encerramento; Staff recusa o pedido; Segui no projeto novo; 11 dias sem atividade; 21 dias sem atividade; Staff convida você para capitão de outro squad; Capitão abre a votação de subcapitão; Ana se inscreve e as inscrições acabam; Acabar a votação; Passar o prazo de abrir a votação; Ana vira subcapitã; Capitão usa as extensões sem a staff; Acabar o prazo do "Não vou continuar" |
+| Histórico (Meu squad) | Entrar como Ana ou Rafael; Esvaziar o histórico deste squad |
 | Novo projeto (capitão) | Todos seguem; Ninguém segue, com retorno; Não segue sem retorno (erro esperado) |
 | Explorar squads | Não segui para o projeto novo (com retorno) |
 | Entregas para aceitar | Gerar 10 entregas pendentes; Aceitar sem crédito (erro esperado) |
 | Admin Squads | Criar projeto com repositório existente (erro esperado); Provisionamento falha |
+| Admin Squad | Capitão pede o encerramento; Capitão avisa a saída para daqui a 3 dias; Convidado recusa o convite (vai para Pedidos); Entrar como Marina ou Daniel |
 | Integração GitHub | Gerar divergência de acesso; Webhook atrasado 2 dias |
 | Regras dos squads | Entrar como super admin ou staff; Mudar o prazo da oferta; Valor fora do limite (erro esperado); Sem motivo; Gerar 20 mudanças; Esvaziar o histórico |
-| Pedidos | Pedido vencido; Pedidos em todos os projetos; Recusa curta (erro esperado); Esvaziar |
+| Pedidos | Pedido vencido; Pedidos em todos os projetos; Capitão pede a terceira extensão; Convidado recusa ser capitão do Bot do Discord; Recusa curta (erro esperado); Esvaziar |
 
 ## Cenários (BDD)
 
````
