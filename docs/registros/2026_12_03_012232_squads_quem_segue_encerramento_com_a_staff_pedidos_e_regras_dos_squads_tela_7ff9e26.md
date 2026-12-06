---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: 7ff9e26a4240dd32064dc484109982b121e99f90
data_autoria: 2026-12-03T01:22:32-03:00
---

# Quem segue, encerramento com a staff, Pedidos e Regras dos squads, telas refeitas e perfil só registra

## O que mudou

Reconstrução do commit [7ff9e26](https://github.com/he4rt/hub-design/commit/7ff9e26a4240dd32064dc484109982b121e99f90).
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
index d9554c8..db82d77 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -9,7 +9,7 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
 
 ## Resumo
 
-- O projeto nasce no Hub, com objetivo final, critérios de aceite e critérios de avaliação. Um
+- O projeto nasce no Hub, com objetivo final e critérios de aceite. Um
   GitHub App da He4rt cria o repositório e o board na organização, e os webhooks trazem cada tarefa
   de volta.
 - Cada informação tem um único dono. Código, PRs e board ficam no GitHub, e o Hub mostra o board só
@@ -29,7 +29,11 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
 
 | Tema | Decisão | Origem |
 | --- | --- | --- |
-| Onde o projeto nasce | No Hub, com campos padronizados: objetivo, critérios de aceite e de avaliação | Daniel, rodada 1 |
+| Onde o projeto nasce | No Hub, com campos padronizados: objetivo e critérios de aceite | Daniel, rodada 1 |
+| Critérios de avaliação | Saem do projeto (03/12): o validador usa os focos da área. O campo fica só para ler pedidos de validação antigos | Dandan |
+| Quem segue para o projeto novo | O capitão escolhe pessoa por pessoa ao criar o projeto; quem não segue recebe um retorno privado (03/12) | Dandan |
+| Encerramento | O capitão pede, com motivo; a staff aprova ou recusa com motivo, e o capitão pede de novo só 7 dias depois (03/12) | Dandan |
+| Troca de capitão | Sempre com motivo: "a troca precisa de motivo, não pode ser porque alguém da staff quer" (03/12) | Dandan |
 | GitHub | Obrigatório para todo mundo na plataforma | Daniel, rodada 1 |
 | Teste de entrada | Um PR merged num repositório da organização He4rt, revisado por uma pessoa, sem merge automático | Daniel, rodadas 1 e 2 |
 | Quem revisa o teste | Qualquer pessoa da staff da He4rt | Daniel, rodada 3 |
@@ -86,7 +90,8 @@ papéis, projeto com objetivo e critérios, e a entrada em duas camadas. Ficam f
 | Sair do squad | sim | trocando o capitão antes | | |
 | Criar projeto | | do próprio squad | sim | sim |
 | Criar squad, alocar capitão | | | sim | sim |
-| Encerrar projeto | | do próprio squad | sim | sim |
+| Pedir o encerramento do projeto | | do próprio squad | | |
+| Encerrar projeto, aprovar ou recusar o pedido | | | sim | sim |
 | Trocar capitão, tirar ou realocar membro | | | | sim |
 | Sincronizar com o GitHub | | | sim | sim |
 
@@ -99,7 +104,7 @@ uma **vacancy**.
 
 | Informação | Dono | O outro lado |
 | --- | --- | --- |
-| Objetivo, critérios de aceite e de avaliação | Hub | Vão para o README do repositório criado |
+| Objetivo e critérios de aceite | Hub | Vão para o README do repositório criado |
 | Repositório, branches, commits, PRs, revisões | GitHub | O Hub guarda link e autoria como evidência |
 | Board: issues, colunas, responsáveis | GitHub | O Hub mostra uma cópia de leitura com "Abrir no GitHub" |
 | Time do squad e acesso ao repositório | O Hub decide, o GitHub aplica | Mudança feita à mão no GitHub aparece como divergência para a staff |
@@ -167,7 +172,7 @@ uma **vacancy**.
 ### Criar projeto
 
 1. A staff, no admin, ou o capitão, em Meu squad, abre **Novo projeto** e preenche: nome, objetivo
-   final, critérios de aceite, critérios de avaliação (competências), stack, nível esperado, lugares e
+   final, critérios de aceite, stack, nível esperado, lugares e
    repositório (criar a partir do template ou vincular um existente da organização). Só a staff escolhe
    o capitão; o capitão cria projetos só no próprio squad e escolhe quem do projeto anterior segue
    para o novo (ver "Regras aprovadas das POCs").
@@ -246,14 +251,34 @@ uma **vacancy**.
 
 ### Encerrar projeto e squad inativo
 
-1. O capitão, o admin ou o super admin encerra o projeto. O log ganha "Projeto encerrado".
-2. O repositório fica arquivado ou aberto a contribuições externas, à escolha de quem encerra.
-3. Sem projeto ativo, o squad fica `inactive`. Squad nunca é apagado; log e histórico ficam.
+1. O capitão pede o encerramento à staff, com um motivo (ao menos 10 caracteres) e a escolha do
+   repositório. O log ganha "Capitão pediu o encerramento", e o pedido aparece em Decidir agora, no
+   squad do admin e na lista de squads. Há um pedido por vez.
+2. A staff aprova (o projeto termina) ou recusa com motivo (ao menos 10 caracteres), que o capitão lê
+   em Meu squad. Depois de uma recusa, ele pede de novo só 7 dias depois.
+3. A staff e o super admin também encerram direto. O log ganha "Projeto encerrado".
+4. O repositório fica arquivado ou aberto a contribuições externas, à escolha de quem pediu ou encerrou.
+5. Sem projeto ativo, o squad fica `inactive`. Squad nunca é apagado; log e histórico ficam.
+
+### Quem segue para o projeto novo (03/12)
+
+1. Encerrar o projeto fecha todas as participações, como antes. A escolha acontece ao criar o próximo.
+2. Em Novo projeto, o capitão decide, pessoa por pessoa, quem do último projeto encerrado segue (quem
+   está em outro squad agora não aparece). Sem decidir por todos, a ação recusa.
+3. Quem segue ganha uma participação no projeto novo (`carried_from_id`), com a mesma função; o lugar
+   conta na função. Abaixo de 8 pessoas, o projeto ainda abre ao menos 1 lugar.
+4. Quem segue lê em Meu squad que continua, com "Não vou continuar" por 3 dias (`continue_until`); sem
+   resposta, continua.
+5. Quem não segue recebe um retorno privado do capitão (ao menos 30 caracteres, com moderação),
+   gravado na participação encerrada (`exit_feedback`, `next_project_id`), e lê em Explorar squads
+   "O <projeto> terminou. Você pode se candidatar ao <próximo>." O histórico não muda.
 
 ### Ações do super admin
 
 Trocar capitão, tirar membro e realocar membro para outro squad exigem motivo. Cada uma grava uma
-entrada no log do squad com autor e motivo, e ajusta o time no GitHub. Nada do que a pessoa fez é
+entrada no log do squad com autor e motivo, e ajusta o time no GitHub. Na troca, a participação do
+capitão anterior fecha com o motivo como `leftReason`, e o log grava a saída dele e o novo capitão.
+Alocar capitão numa vacancy não pede motivo. Nada do que a pessoa fez é
 removido do log nem do histórico dela.
 
 ## Regras aprovadas das POCs
@@ -404,8 +429,13 @@ de novo. As regras abaixo ficam para quando ela entrar.
 
 ### Números (Regras dos squads)
 
-Um valor para todos os squads. Só o super admin muda, com motivo; a mudança entra no log, vale só para
-processos novos e os capitães são avisados no Hub. A staff só lê.
+Um valor para todos os squads, na tela **Regras dos squads** (`/admin/squads/rules`, 03/12), gravado nas
+tabelas `squad_rules` (valor atual) e `squad_rule_changes` (histórico com autor, motivo e data). Só o
+super admin muda (`panel-admin.squads.rules.update`, `updateSquadRule`), com motivo de ao menos 10
+caracteres e um inteiro dentro do limite de cada regra. A mudança vale só para processos novos: cada
+oferta, convite, janela ou pedido lê o valor em vigor quando começou (`ruleAt`). Os capitães veem a
+mudança em Decidir agora por 14 dias. A staff só lê. As regras sem processo no Hub (conferência do
+lugar, extensões, inatividade, subcapitão, contestação) aparecem como "Sem efeito ainda".
 
 | Regra | Valor |
 | --- | --- |
@@ -425,12 +455,21 @@ processos novos e os capitães são avisados no Hub. A staff só lê.
 | Inscrição para subcapitão | 7 dias |
 | Votação de subcapitão | 7 dias |
 | Contestar e responder | 3 dias cada |
+| Prazo para dizer "Não vou continuar" | 3 dias |
+| Novo pedido de encerramento depois de uma recusa | 7 dias |
+| Prazo da staff para decidir um pedido | 3 dias |
+| Duração máxima da janela de candidaturas | 30 dias |
+| Aviso de saída do membro | 3 dias |
 
 ### Pedidos da staff
 
 - As decisões que esperam a staff (contestação, terceira extensão, encerramento, alocar capitão) ficam
-  numa fila única, **Pedidos**, cada uma com o prazo.
-- Em aberto: recusar o pedido de encerramento do projeto.
+  numa fila única, **Pedidos** (`/admin/squads/requests`, 03/12), cada uma com tipo, squad, projeto,
+  quem pediu, prazo, estado e decisão, as pendentes e mais antigas primeiro. O menu mostra quantas
+  esperam. Hoje o único tipo é o pedido de encerramento; a fila é uma visão (`staffRequests`) sobre as
+  tabelas de cada tipo, e os outros entram nela quando tiverem tela. O prazo conta da data do pedido pela
+  regra "Prazo da staff para decidir um pedido".
+- Recusar o pedido de encerramento (03/12): a staff recusa com motivo, e o capitão pede de novo 7 dias depois.
 
 ## Modelo de dados
 
@@ -458,7 +497,7 @@ type SquadProject = {
   name: string
   goal: string
   acceptanceCriteria: { id: string; text: string }[]
-  evaluationCriteria: { id: string; competency: string; description: string; area: 'front-end' | 'back-end' | 'mobile' }[] // area routes validation requests (validation.md)
+  evaluationCriteria: { id: string; competency: string; description: string }[] // deprecated (03/12): only old validation requests read it
   stack: string[]
   expectedLevel: StartingPoint[]
   seats: number
@@ -480,6 +519,23 @@ type SquadMembership = {
   joinedAt: string
   leftAt: string | null
   leftReason: string | null
+  carriedFromId?: string | null // carried by the captain from the previous project's membership
+  continueUntil?: string | null // until when the carried person can say "Não vou continuar"
+  nextProjectId?: string | null // on an ended membership not carried: the next project
+  exitFeedback?: string | null // the captain's private feedback to whoever was not carried
+}
+
+type ProjectEndRequest = {
+  id: string
+  projectId: string
+  requestedBy: string
+  reason: string
+  archiveRepository: boolean
+  status: 'pending' | 'approved' | 'refused'
+  decidedBy: string | null
+  decidedAt: string | null
+  refusalReason: string | null
+  createdAt: string
 }
 
 type EntryTest = {
@@ -570,8 +626,8 @@ type GithubSync = {
 | Página | URL | Arquivo | Conteúdo |
 | --- | --- | --- | --- |
 | Squads | `/squads` | `landing/features/squads/squads/pages/index.tsx` | Ativos e inativos (filtro na URL), projeto atual, stack, capitão ou "vacancy", lugares abertos |
-| Detalhe do squad | `/squads/:squad` | `.../squads/pages/show.tsx` | Objetivo e critérios do projeto atual, capitão, membros, log do squad, botão Candidatar-se |
-| Projeto | `/squads/:squad/projects/:project` | `.../squads/projects/pages/show.tsx` | Objetivo, critérios, membros com o que cada um fez, entregas aceitas, link do repositório |
+| Detalhe do squad | `/squads/:squad` | `.../squads/pages/show.tsx` | Objetivo e critérios de aceite do projeto atual, capitão, membros, log do squad, botão Candidatar-se |
+| Projeto | `/squads/:squad/projects/:project` | `.../squads/projects/pages/show.tsx` | Objetivo, critérios de aceite, membros com o que cada um fez, entregas aceitas, link do repositório |
 
 Se o perfil público mudar para dentro de `/app`, como no protótipo do perfil, estas páginas vão
 junto. A URL do squad não muda depois de publicada.
@@ -604,6 +660,8 @@ junto. A URL do squad não muda depois de publicada.
 | Squad | `/admin/squads/:squad` | `.../squads/squads/pages/show.tsx` | Projetos, membros, log; ações de super admin com motivo |
 | Novo projeto | `/admin/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Campos padronizados, criar ou vincular repositório |
 | Testes de entrada | `/admin/squads/entry-tests` | `.../squads/entry-tests/pages/index.tsx` | PRs esperando revisão, mais antigos primeiro, com link para o GitHub |
+| Pedidos | `/admin/squads/requests` | `.../squads/squads/requests/pages/index.tsx` | Fila única de decisões da staff: tipo, squad, projeto, quem pediu, prazo, estado e decisão; Decidir abre a decisão |
+| Regras dos squads | `/admin/squads/rules` | `.../squads/rules/pages/index.tsx` | Os números dos squads, histórico de mudanças; Alterar só para o super admin |
 | Integração GitHub | `/admin/system/github` | `.../system/github/pages/show.tsx` | App instalado, último webhook, última varredura, divergências, Sincronizar agora |
 
 ### Estados que toda tela cobre
@@ -638,6 +696,8 @@ o prefixo `/app/squads/` com `{squad}`.
 | `GET /admin/squads/{squad}` | `panel-admin.squads.show` |
 | `GET /admin/squads/{squad}/projects/create` | `panel-admin.squads.projects.create` |
 | `GET /admin/squads/entry-tests` | `panel-admin.squads.entry-tests.index` |
+| `GET /admin/squads/rules` | `panel-admin.squads.rules.index` |
+| `GET /admin/squads/requests` | `panel-admin.squads.requests.index` |
 | `GET /admin/system/github` | `panel-admin.system.github.show` |
 
 ### Escritas
@@ -648,17 +708,22 @@ o prefixo `/app/squads/` com `{squad}`.
 | `DELETE /app/squads/applications/{application}` | `panel-app.squads.applications.destroy` | `withdrawApplication` | Autor | Candidatura `pending` |
 | `PUT /app/squads/{squad}/applications/{application}/notes` | `panel-app.squads.applications.notes.update` | `saveApplicationNotes` | Capitão, super admin | Candidatura do squad; moderação aprova o texto |
 | `PATCH /app/squads/{squad}/applications/{application}` | `panel-app.squads.applications.update` | `acceptApplication`, `declineApplication` | Capitão, super admin | `pending`; aceitar exige lugar livre; recusar exige `reason` e `nextSteps` com pelo menos 30 caracteres cada e aprovados pela moderação |
-| `PATCH /app/squads/{squad}/projects/{project}` | `panel-app.squads.projects.update` | `updateProjectSettings`, `endProject` | Capitão, staff | Lugares por função, até 8 pessoas, nenhuma função abaixo de quem ocupa ou tem lugar reservado; encerrar exige projeto `active` |
+| `PATCH /app/squads/{squad}/projects/{project}` | `panel-app.squads.projects.update` | `updateProjectSettings`, `endProject` | Capitão (lugares), staff (encerrar) | Lugares por função, até 8 pessoas, nenhuma função abaixo de quem ocupa ou tem lugar reservado; encerrar é da staff e exige projeto `active` |
+| `POST /app/squads/{squad}/projects/{project}/end-requests` | `panel-app.squads.projects.end-requests.store` | `requestProjectEnd` | Capitão | Projeto `active`; motivo com ao menos 10 caracteres; nenhum pedido pendente; 7 dias depois da última recusa |
+| `DELETE /app/squads/{squad}/projects/{project}/continuation` | `panel-app.squads.projects.continuation.destroy` | `declineContinuation` | Quem seguiu | Participação levada pelo capitão, ainda dentro dos 3 dias |
+| `PATCH /admin/squads/{squad}/projects/{project}` | `panel-admin.squads.projects.update` | `closeProject` | Staff | Projeto `active`; aprova um pedido pendente |
+| `PATCH /admin/squads/{squad}/end-requests/{request}` | `panel-admin.squads.projects.end-requests.update` | `decideProjectEnd` | Staff | Pedido `pending`; aprovar encerra; recusar exige motivo com ao menos 10 caracteres |
 | `PATCH /app/squads/{squad}/deliveries/{delivery}` | `panel-app.squads.deliveries.update` | `acceptDelivery`, `returnDelivery` | Capitão, super admin | `pending` (o que o merge do capitão não aceitou sozinho); aceitar exige ao menos um crédito com `part` preenchido, `context` e PR com merge; a entrega só do capitão é recusada (aceita no GitHub, pela aprovação de outra pessoa do time) |
 | ~~`PATCH /app/squads/{squad}/members/{membership}`~~ | ~~`panel-app.squads.members.update`~~ | (removida) | | Removida em 03/12 com a aba Membros. A responsabilidade em texto livre saiu do modelo: a função diz o que a pessoa faz, e as entregas, o que ela fez. Os textos já gravados foram para o histórico, no "Entrou no squad" de cada pessoa |
 | `POST /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.store` | `leaveSquad` | O próprio membro | Participação ativa, sem aviso dado; o capitão usa o aviso dele. Sai 3 dias depois, quando o lugar fica livre |
 | `DELETE /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.destroy` | `cancelLeaveSquad` | O próprio membro | Aviso dado e ainda dentro dos 3 dias |
 | `POST /admin/squads` | `panel-admin.squads.store` | `createSquad` | Staff | Nome e slug únicos |
-| `POST /admin/squads/{squad}/projects` | `panel-admin.squads.projects.store` | `createProject` | Staff | Squad sem projeto ativo; objetivo, ao menos um critério de aceite e um de avaliação; capitão com GitHub vinculado; repositório inexistente (criar) ou da organização (vincular) |
-| `POST /app/squads/{squad}/projects` | `panel-app.squads.projects.store` | `createSquadProject` | Capitão do squad | Os mesmos campos do admin; ao menos um lugar, até 8 pessoas com o capitão; de 1 a 5 critérios por função aberta; candidaturas fechando numa data futura; nome inédito no squad |
-| `PATCH /admin/squads/{squad}/captain` | `panel-admin.squads.captain.update` | `changeCaptain` | Staff para alocar em vacancy; super admin para trocar | Motivo obrigatório ao trocar; novo capitão com GitHub vinculado |
+| `POST /admin/squads/{squad}/projects` | `panel-admin.squads.projects.store` | `createProject` | Staff | Squad sem projeto ativo; objetivo e ao menos um critério de aceite; capitão com GitHub vinculado; repositório inexistente (criar) ou da organização (vincular) |
+| `POST /app/squads/{squad}/projects` | `panel-app.squads.projects.store` | `createSquadProject` | Capitão do squad | Os mesmos campos do admin; decisão sobre cada pessoa do projeto anterior, com retorno de ao menos 30 caracteres a quem não segue; ao menos um lugar, até 8 pessoas com o capitão; de 1 a 5 critérios por função aberta; candidaturas fechando numa data futura; nome inédito no squad |
+| `PATCH /admin/squads/{squad}/captain` | `panel-admin.squads.captain.update` | `changeCaptain` | Staff para alocar em vacancy; super admin para trocar | Motivo obrigatório ao trocar (ao menos 10 caracteres), que fecha a participação do capitão anterior; novo capitão com GitHub vinculado |
 | `DELETE /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.destroy` | `removeMember` | Super admin | Motivo obrigatório |
 | `PATCH /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.update` | `reassignMember` | Super admin | Motivo; squad de destino com projeto ativo |
+| `PATCH /admin/squads/rules/{rule}` | `panel-admin.squads.rules.update` | `updateSquadRule` | Super admin | Regra com efeito no Hub; inteiro dentro do limite; valor diferente do atual; motivo com ao menos 10 caracteres |
 | `POST /admin/system/github/sync` | `panel-admin.system.github.sync.store` | `syncGithub` | Staff | |
 | `POST /api/github/webhook` | (sem ação mockada; simulado pelas ações de debug) | | GitHub | Assinatura válida; entrega idempotente |
 
@@ -676,6 +741,10 @@ Novos, já no `PRODUCT_METRICS.md`:
 | `squad_application_decided` | Capitão aceita ou recusa (com `decision`) |
 | `squad_project_created` | Projeto criado pelo admin |
 | `delivery_returned` | Capitão devolve uma entrega |
+| `squad_created`, `squad_application_withdrawn`, `squad_leave_announced`, `squad_left` | Squad criado; desistência; aviso e saída efetiva |
+| `squad_project_end_requested`, `squad_project_end_approved`, `squad_project_end_refused`, `squad_project_closed` | Pedido de encerramento e decisão da staff; projeto encerrado |
+| `squad_captain_changed`, `squad_member_removed`, `squad_member_reassigned` | Ações da staff sobre pessoas |
+| `squad_project_members_carried`, `squad_continuation_declined` | Quem segue para o projeto novo; "Não vou continuar" |
 
 ## Ações de debug
 
@@ -686,10 +755,14 @@ Novos, já no `PRODUCT_METRICS.md`:
 | Candidatura | Preencher respostas válidas; Lotar os lugares (erro esperado); Esquecer o teste (erro esperado) |
 | Minhas candidaturas | Capitão aceita; Capitão recusa com retorno; Convite do GitHub aceito |
 | Candidaturas (capitão) | Gerar 30 candidaturas; Recusar sem retorno (erro esperado) |
-| Meu squad | Item vai para Feito; Chegar webhook fora de ordem; GitHub fora do ar |
+| Meu squad | Item vai para Feito; Chegar webhook fora de ordem; GitHub fora do ar; Capitão pede o encerramento; Staff recusa o pedido; Segui no projeto novo; Acabar o prazo do "Não vou continuar" |
+| Novo projeto (capitão) | Todos seguem; Ninguém segue, com retorno; Não segue sem retorno (erro esperado) |
+| Explorar squads | Não segui para o projeto novo (com retorno) |
 | Entregas para aceitar | Gerar 10 entregas pendentes; Aceitar sem crédito (erro esperado) |
 | Admin Squads | Criar projeto com repositório existente (erro esperado); Provisionamento falha |
 | Integração GitHub | Gerar divergência de acesso; Webhook atrasado 2 dias |
+| Regras dos squads | Entrar como super admin ou staff; Mudar o prazo da oferta; Valor fora do limite (erro esperado); Sem motivo; Gerar 20 mudanças; Esvaziar o histórico |
+| Pedidos | Pedido vencido; Pedidos em todos os projetos; Recusa curta (erro esperado); Esvaziar |
 
 ## Cenários (BDD)
 
@@ -700,7 +773,7 @@ Funcionalidade: Projeto de squad nasce no Hub
   Cenário: Admin cria um projeto e o GitHub é provisionado
     Dado que o squad "Loja Comunitária" não tem projeto ativo
     E que a staff "Marina" está no painel admin
-    Quando ela cria o projeto "checkout" com objetivo, 3 critérios de aceite, 2 critérios de avaliação, 5 lugares e o capitão "Rafael"
+    Quando ela cria o projeto "checkout" com objetivo, 3 critérios de aceite, 5 lugares e o capitão "Rafael"
     Então o projeto fica "provisioning"
     E o App cria "he4rt/loja-checkout" a partir de "he4rt/template-squad" com o objetivo e os critérios no README
     Quando o GitHub confirma o repositório e o board
@@ -809,7 +882,7 @@ Funcionalidade: Entregas
 Funcionalidade: Squad nunca é apagado
 
   Cenário: Encerrar o único projeto deixa o squad inativo
-    Quando o capitão encerra o projeto "checkout"
+    Quando a staff aprova o pedido do capitão para encerrar o projeto "checkout"
     Então o squad "Loja Comunitária" fica inativo
     E o log e o histórico dos membros continuam visíveis
 
````
