---
area: staff
tipo: Funcionalidade
orb: Squads
specs: [docs/staff.md]
commit_conferido: b43bd06a83b9a4f32eabcbc52e7434856858098c
data_autoria: 2026-12-04T21:28:29-03:00
---

# Usuários no admin: excluir com motivo, suspender, papéis de staff e log de atividade

## O que mudou

Reconstrução do commit [b43bd06](https://github.com/he4rt/hub-design/commit/b43bd06a83b9a4f32eabcbc52e7434856858098c).
O diff original abaixo preserva integralmente as inclusões, remoções, limites, exemplos e notas das specs desta orb nesse commit.
O timestamp do nome é a data de autoria do Git (`%aI`/`%ad`) convertida para Brasília (`America/Sao_Paulo`), não a data desta reconstrução nem a do merge.

## Por quê

Preservar a sequência verificável da documentação anterior ao modelo de registros.
O título reproduz a mensagem original; este registro não atribui nova aprovação a uma regra histórica.
Regras substituídas ou hipóteses do diff são histórico, não contrato atual. O estado vigente está nas specs.

## Specs atualizadas

- `docs/staff.md`

## Alteração original preservada

````diff
diff --git a/docs/staff.md b/docs/staff.md
index bfb3311..4777391 100644
--- a/docs/staff.md
+++ b/docs/staff.md
@@ -6,7 +6,7 @@ validador, staff (administração) e super admin"). É o "documento complementar
 têm as regras em [`squads.md`](./squads.md) e [`validation.md`](./validation.md); aqui está o painel, os
 papéis e o que cada tela faz. O que cada dado mostra a quem está em [`privacidade.md`](./privacidade.md).
 
-Conferido no código em 04/12/2026. Toda URL, ação e evento abaixo é do protótipo mockado e vale para o
+Conferido no código em 05/12/2026. Toda URL, ação e evento abaixo é do protótipo mockado e vale para o
 port no Laravel.
 
 **Decisões de 04/12/2026.** Onde o código ainda não faz o que o time decidiu, a regra leva a marca
@@ -21,11 +21,14 @@ port no Laravel.
   papéis de conta: o capitão é por squad e o validador é uma habilitação.
 - Um quarto poder fica dentro da staff: **aprovar validadores**. Só o super admin e a staff que ele
   qualificou o têm.
-- O painel tem seis grupos de telas: Visão geral e Usuários, Squads, Validação, Comunidade (Moderação) e
-  Sistema (GitHub e Configurações).
+- O painel tem seis grupos de telas: Visão geral e Usuários, Squads, Validação, Comunidade (Moderação e
+  Conquistas) e Sistema (GitHub, Atividade e Configurações).
 - Toda decisão sobre pessoas leva motivo registrado, e o super admin sempre registra o dele no log do squad.
-- O painel não mostra uma linha do tempo geral de atividade, nem e-mails, nem papéis editáveis. Ver
-  [Ainda não implementado](#ainda-não-implementado).
+  Suspender, excluir, mudar papel, remover ou devolver algo do Feed e conceder conquista entram também no
+  log de atividade (`/admin/system/activity`).
+- Em Usuários a staff suspende e reativa membros e exclui contas, com motivo; o super admin também promove
+  à staff, tira o papel e qualifica quem aprova validadores.
+- O painel não mostra a tela de e-mails. Ver [Ainda não implementado](#ainda-não-implementado).
 
 ## Decisões
 
@@ -40,8 +43,11 @@ port no Laravel.
 | Prazo da staff para decidir um pedido | 3 dias, ajustável em Regras dos squads. Sem resposta, o pedido fica em destaque, e nada é aprovado sozinho | Time de produto, 04/12; código (`staff_request_days`) |
 | Motivo da saída do capitão | Fica só com a staff | Time de produto, 04/12 |
 | Canal de denúncias | Grupo pequeno designado da staff (2 ou 3 pessoas). O capitão nunca vê. Decidido em 04/12, sem tela (ver [`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md)) | Time de produto, 04/12 |
-| Remoção de publicação | Sempre com motivo. O autor vê o motivo; quem removeu fica só para a staff | `PRODUCT.md`; código |
-| Conquistas manuais | A staff concede, com motivo. Ainda não implementado | `PRODUCT.md`; `docs/achievements/spec.md` |
+| Remoção de publicação | Sempre com motivo. O autor vê o motivo; quem removeu fica só para a staff. A staff pode desfazer a remoção, e o autor é avisado no sino | `PRODUCT.md`; código; pedido do time, 05/12 |
+| Conquistas manuais | Só a staff cria e concede, e só as que ela mesma controla, com motivo. O membro não pede e a plataforma não desbloqueia | Dandan, 04/12; código |
+| Exclusão de conta pela staff | Com motivo e permanente. As contribuições nos squads ficam no log; as validações dadas ou recebidas ficam sem o nome do titular (Termos). Capitão e validador ativo saem do papel antes | Termos de uso; código |
+| Suspensão de membro | Com motivo, que a pessoa lê ao tentar entrar. A staff reativa. Entra no log de atividade | Pedido do time, 05/12; código |
+| Promover à staff | Só o super admin promove, tira o papel e qualifica quem aprova validadores | Pedido do time, 05/12; código |
 | Vagas | A staff cadastra as vagas exclusivas. Ainda não implementado | `PRODUCT.md` |
 
 ## Papéis
@@ -51,16 +57,19 @@ port no Laravel.
 | Membro | Conta comum | Cadastro |
 | Capitão | Conduz um squad. Responde só pelo próprio squad | A staff o convida; ele aceita |
 | Validador | Habilitado por área para validar trabalho de fora do squad | Pedido aprovado por quem aprova validadores |
-| Staff | Administração da comunidade | Papel `admin` da conta. Hoje só vem do seed |
-| Staff qualificada | Staff que também aprova validadores | O super admin liga "Aprova validadores" em Validadores |
-| Super admin | Pode tudo | Papel `super-admin` da conta. Hoje só vem do seed |
+| Staff | Administração da comunidade | Papel `admin` da conta. O super admin promove um membro em Usuários e pode tirar o papel |
+| Staff qualificada | Staff que também aprova validadores | O super admin qualifica em Usuários ou liga "Aprova validadores" em Validadores (a mesma ação). Perder o papel de staff tira a qualificação |
+| Super admin | Pode tudo | Papel `super-admin` da conta. Só vem do seed; nenhuma tela o dá nem o tira |
 
 ### O que cada papel faz
 
 | Ação | Staff | Staff qualificada | Super admin |
 | --- | --- | --- | --- |
 | Ver a lista de usuários, criar usuário de teste | Sim | Sim | Sim |
-| Remover usuário que não é staff | Sim (ver [Em aberto](#em-aberto)) | Sim | Sim |
+| Suspender e reativar membro | Sim | Sim | Sim |
+| Excluir a conta de um membro | Sim | Sim | Sim |
+| Excluir a conta de uma pessoa da staff | Não | Não | Sim |
+| Promover à staff, tirar o papel, qualificar para aprovar validadores | Não | Não | Sim |
 | Criar squad e projeto, alocar capitão de uma vaga ou sucessor | Sim | Sim | Sim |
 | Trocar um capitão em exercício | Não | Não | Sim, com motivo |
 | Tirar membro, realocar membro entre squads | Não | Não | Sim, com motivo |
@@ -76,10 +85,11 @@ port no Laravel.
 | Qualificar ou tirar a qualificação de uma staff | Não | Não | Sim |
 | Abrir contestação de uma validação | Sim | Sim | Sim |
 | Decidir a segunda rodada de uma contestação | Não | Não | Sim |
-| Remover publicação e comentário do Feed | Sim | Sim | Sim |
+| Remover publicação e comentário do Feed, e desfazer a remoção | Sim | Sim | Sim |
 | Trocar o convite do WhatsApp | Sim | Sim | Sim |
 | Sincronizar com o GitHub | Sim | Sim | Sim |
-| Conceder conquista manual, cadastrar vaga | Sem tela | Sem tela | Sem tela |
+| Criar conquista manual e concedê-la a um membro | Sim | Sim | Sim |
+| Cadastrar vaga | Sem tela | Sem tela | Sem tela |
 
 O super admin também é tratado como gestor de qualquer squad: lê candidaturas, entregas e o log com os
 motivos que só o squad lê. Cada ação dele sobre pessoas entra no log do squad com autor e motivo.
@@ -90,7 +100,7 @@ motivos que só o squad lê. Cada ação dele sobre pessoas entra no log do squa
 | --- | --- | --- |
 | `/admin/login` | Entrar | Login da staff. Parâmetro `redirect` volta à tela de onde veio |
 | `/admin` | Visão geral | Conta os usuários cadastrados, a staff e os membros. Link para Usuários |
-| `/admin/users` | Usuários | Tabela de nome, e-mail, papel, "Aberto a oportunidades" e data de criação. "Novo usuário" cria um usuário de teste. "Remover" aparece só para quem não é staff |
+| `/admin/users` | Usuários | Tabela de nome, e-mail, papel, situação (Ativa ou Suspensa), "Aberto a oportunidades" e data de criação, com busca e filtro (Todos, Staff, Suspensos). O menu de cada linha traz suspender ou reativar, promover à staff ou tirar o papel, qualificar para aprovar validadores e excluir a conta. "Novo usuário" cria um usuário de teste |
 | `/admin/squads` | Squads | Lista os squads. Link para criar |
 | `/admin/squads/create` | Novo squad | Nome, descrição, capitão e brasão. Só aparecem contas com GitHub vinculado |
 | `/admin/squads/:squad` | Squad | Capitão, projetos, pessoas, inatividade, convites e ações do super admin |
@@ -102,7 +112,9 @@ motivos que só o squad lê. Cada ação dele sobre pessoas entra no log do squa
 | `/admin/validation/queue` | Fila de validação | Capacidade, pedidos com validadores e fila |
 | `/admin/validation/records` | Validações registradas | Todos os registros. A rota antiga `/admin/validation/reviews` leva para cá |
 | `/admin/validation/contestations` | Contestações | Abrir e decidir contestações |
-| `/admin/community/moderation` | Moderação | Remove publicação e comentário do Feed, com motivo |
+| `/admin/community/moderation` | Moderação | Remove publicação e comentário do Feed, com motivo, e desfaz a remoção na aba Removidos |
+| `/admin/community/achievements` | Conquistas | Concede conquistas manuais a membros, cria conquistas manuais e revoga concessões |
+| `/admin/system/activity` | Atividade | O que a staff fez com pessoas e com o conteúdo do Feed, do mais novo ao mais antigo. Só a staff lê |
 | `/admin/system/github` | Integração GitHub | Estado do GitHub App, último webhook, última varredura e divergências. "Sincronizar agora" |
 | `/admin/system/settings` | Configurações | Convite do grupo do WhatsApp |
 
@@ -111,12 +123,49 @@ A API também tem, só em modo debug e com a sessão da staff, `/api` (explorado
 
 ### Usuários
 
-- Mostra todas as contas, de qualquer origem (Hub, Basement ou Job Finder).
+- Mostra todas as contas abertas, de qualquer origem (Hub, Basement ou Job Finder). Conta excluída sai da lista;
+  o que ficou dela está no log de atividade. Busca por nome, e-mail ou usuário e filtro na URL (`?q=`, `?filtro=`).
 - "Aberto a oportunidades" é a opção que só a staff vê. Ela não aparece no perfil.
 - "Novo usuário" chama `createUsers` e cria uma conta de teste: nome sorteado, e-mail e usuário com um id,
   e-mail confirmado, onboarding feito, área Full-stack e linguagem JavaScript. É atalho de desenvolvimento.
-- "Remover" chama `deleteUser`. A regra é: staff não é removida ("Pessoas da staff não podem ser
-  removidas."). Com a API, a ação não funciona (ver [Em aberto](#em-aberto)).
+- **Excluir a conta** (`deleteUser`, com motivo de ao menos 10 caracteres). O diálogo diz que a exclusão é
+  **permanente** e segue os Termos de uso: as contribuições nos squads permanecem no log do squad, e as
+  validações dadas ou recebidas permanecem sem o nome do titular. Sai com a pessoa o que é só dela (perfil,
+  trajetória, candidaturas, notificações). É a mesma anonimização de quando o membro exclui a própria conta
+  (`src/mocks/account-deletion.ts`). A ação recusa, dizendo o que fazer: capitão ("Troque o capitão em Squads"),
+  validador ativo ("Peça que saia do time de validadores…"), validação em andamento, a própria conta da staff, o
+  super admin, e a conta de uma pessoa da staff quando quem exclui não é o super admin. A tela mostra o mesmo texto
+  no diálogo e deixa o botão desabilitado. Todas as sessões da conta acabam.
+- **Suspender** (`suspendMember`, motivo de ao menos 10 caracteres, que a pessoa lê). A pessoa suspensa não entra
+  no Hub (login e login social mostram: "Sua conta está suspensa. Motivo: …"), as sessões abertas acabam e tudo
+  o que ela fez continua como estava. **Reativar** (`reinstateMember`) deixa a pessoa entrar de novo. Staff não é
+  suspensa: tire o papel antes.
+- **Papéis** (`setUserRole`, só o super admin): promover um membro à staff, ou tirar o papel de staff. Quem perde o
+  papel perde também a qualificação para aprovar validadores e a administração fecha para a conta na hora. A pessoa
+  recebe um aviso no sino. O super admin não muda o próprio papel, e o papel `super-admin` não muda por tela.
+  **Qualificar para aprovar validadores** chama `setValidatorApprover`, a mesma ação do interruptor em Validadores.
+- Toda suspensão, reativação, exclusão e mudança de papel entra no log de atividade.
+
+### Moderação do Feed: desfazer
+
+- Na aba Removidos, "Desfazer remoção" (`restorePost`, `restoreComment`) devolve a publicação ou o comentário
+  como estavam. O autor é avisado no sino ("Sua publicação voltou ao Feed…"), um aviso que não desliga, e o log de
+  atividade guarda a remoção, o motivo e a devolução.
+- Não volta o que o autor já excluiu, nem o texto de uma conta excluída ("A conta de quem escreveu foi
+  excluída. O texto não volta."), nem o comentário de uma publicação que saiu do Feed. A tela mostra o motivo no
+  lugar do botão.
+
+### Conquistas manuais
+
+- A staff cria uma conquista manual (`createStaffAchievement`: nome de 3 a 40 caracteres, texto de 10 a 140 e a
+  marca da medalha, de 1 a 4) e a concede a um membro (`grantAchievement`, com motivo de ao menos 10 caracteres).
+  Só a staff cria e concede: a plataforma nunca desbloqueia estas e o membro não pede.
+- Dá para conceder as manuais do catálogo (38 Mantenedor, 80 He4rt antes do Hub, 84 Saiu para o mercado, 85
+  Evento He4rt, 86 Da comunidade para a comunidade) e as que a staff criou. Uma conquista por pessoa; as que a
+  plataforma apura (git init, Primeira entrega…) não se concedem à mão.
+- A conquista aparece no perfil como as outras, com a origem "Concedida pela staff" e o motivo. Quem concedeu fica só
+  para a staff. A staff revoga (`revokeAchievement`, com motivo); a concessão fica no log.
+- A conquista 84 diz "confirmada pela administração": a staff só a concede depois de conferir com a pessoa.
 
 ### Squads, validação e comunidade
 
@@ -137,7 +186,8 @@ As regras de cada tela estão nos documentos de domínio. O que vale para o pain
 - **Contestações:** `openContestation` e `decideContestation` (manter o registro ou corrigi-lo; só o super
   admin decide).
 - **Moderação:** `removePost` e `removeComment`. O motivo tem ao menos 20 caracteres porque o autor o lê. A
-  publicação já removida não sai de novo: "Esta publicação já saiu do Feed."
+  publicação já removida não sai de novo: "Esta publicação já saiu do Feed." `restorePost` e `restoreComment`
+  desfazem a remoção.
 
 ### Integração GitHub
 
@@ -163,7 +213,11 @@ As regras de cada tela estão nos documentos de domínio. O que vale para o pain
 | `panel-admin.session.store` | `login` | Visitante da administração |
 | `panel-admin.session.destroy` | `logout` | Staff |
 | `panel-admin.users.store` | `createUsers` | Staff |
-| `panel-admin.users.destroy` | `deleteUser` | Staff |
+| `panel-admin.users.destroy` | `deleteUser` | Staff; o super admin para excluir uma pessoa da staff |
+| `panel-admin.users.suspension.store` e `.destroy` | `suspendMember`, `reinstateMember` | Staff |
+| `panel-admin.users.role.update` | `setUserRole` | Super admin |
+| `panel-admin.achievements.store` | `createStaffAchievement` | Staff |
+| `panel-admin.members.achievements.store` e `.destroy` | `grantAchievement`, `revokeAchievement` | Staff |
 | `panel-admin.squads.store` | `createSquad` | Staff |
 | `panel-admin.squads.projects.store` | `createProject` | Staff |
 | `panel-admin.squads.captain.update` | `changeCaptain` | Staff; o super admin para trocar capitão em exercício |
@@ -183,12 +237,16 @@ As regras de cada tela estão nos documentos de domínio. O que vale para o pain
 | `panel-admin.contestations.store` | `openContestation` | Staff |
 | `panel-admin.contestations.update` | `decideContestation` | Super admin |
 | `panel-admin.posts.destroy` e `panel-admin.posts.comments.destroy` | `removePost`, `removeComment` | Staff |
+| `panel-admin.posts.restoration.store` e `panel-admin.posts.comments.restoration.store` | `restorePost`, `restoreComment` | Staff |
 | `panel-admin.system.github.sync.store` | `syncGithub` | Staff |
 | `panel-admin.community-settings.update` | `updateWhatsappInvite` | Staff |
 
 A API confere o guard: toda ação de `panel-admin` exige a sessão `admin` de uma conta de staff (401 "Entre na
 administração.", 403 "Só a administração."). Depois confere que o primeiro parâmetro `userId`, `actorId`,
-`memberId` ou `validatorId` é o usuário logado (403 "Esta ação é de outra conta."). Cada ação refaz a
+`memberId` ou `validatorId` é o usuário logado (403 "Esta ação é de outra conta."). As ações de Usuários, de
+Moderação e de Conquistas recebem `actorId` como primeiro parâmetro, e o alvo vem depois (`deleteUser(actorId, userId,
+motivo)`); era o `userId` como primeiro parâmetro que fazia a exclusão falhar com a API. Quem foi suspenso ou excluído
+perde as sessões, e quem deixa de ser staff perde a sessão da administração. Cada ação refaz a
 checagem de papel e devolve `MockError` com a mensagem ("Só a staff faz isso.", "Só o super admin faz
 isso.", "Só quem o super admin qualificou aprova validadores.").
 
@@ -198,7 +256,9 @@ isso.", "Só quem o super admin qualificou aprova validadores.").
 `squad_member_reassigned`, `squad_rule_updated`, `squad_project_extension_decided`,
 `squad_project_end_approved`, `squad_project_end_refused`, `squad_project_closed`,
 `validator_application_decided`, `validator_approver_updated`, `validation_contestation_decided`,
-`feed_post_removed`, `feed_comment_removed`. Os de squad e validação estão em [`squads.md`](./squads.md) e
+`feed_post_removed`, `feed_comment_removed`, `feed_post_restored`, `feed_comment_restored`,
+`account_deleted` (com `by: staff`), `member_suspended`, `member_reinstated`, `user_role_changed`,
+`staff_achievement_created`, `achievement_granted`, `achievement_revoked`. Os de squad e validação estão em [`squads.md`](./squads.md) e
 [`validation.md`](./validation.md); o catálogo está em [`metricas.md`](./metricas.md).
 
 ## Quem vê o quê
@@ -216,17 +276,22 @@ isso.", "Só quem o super admin qualificou aprova validadores.").
 - **Login de membro no `/admin`:** "Esta entrada é só da administração. Membros entram pelo Hub." Senha
   errada: "E-mail ou senha inválidos."
 - **Perde o papel de staff:** o painel fecha para a conta logo que o papel muda.
-- **Lista vazia:** "Nenhum usuário cadastrado.", "Nenhum PR esperando revisão.", "Nenhuma divergência.",
-  "Nenhum convite cadastrado ainda."
-- **Remover staff:** o botão não aparece. Chamada direta devolve "Pessoas da staff não podem ser removidas."
+- **Lista vazia:** "Nenhum usuário cadastrado.", "Nenhum usuário encontrado.", "Nenhum PR esperando
+  revisão.", "Nenhuma divergência.", "Nenhum convite cadastrado ainda.", "Nada registrado ainda." (Atividade)
+- **Excluir ou suspender o que não pode:** o menu não oferece a ação; o diálogo mostra o motivo ("Troque o
+  capitão em Squads antes de excluir a conta.") e a chamada direta devolve a mesma mensagem.
+- **Conta suspensa tenta entrar:** "Sua conta está suspensa. Motivo: …"
 - **Papel insuficiente:** a tela esconde o botão e a ação recusa com a mensagem do papel.
 - **GitHub não configurado:** selo "Não configurado".
 - **Pedido sem resposta no prazo da staff:** fica em destaque na fila de Pedidos; nada é aprovado sozinho.
 
 ## Ações de debug
 
-Visão geral: "Zerar usuários" (estado vazio). Usuários: "Criar 10 usuários" e "Remover um admin (erro
-esperado)". Configurações: preencher convite válido, link que não é do WhatsApp (erro esperado) e esvaziar
+Visão geral: "Zerar usuários" (estado vazio). Usuários: criar 10 ou 60 usuários, excluir sem motivo e excluir
+um admin sem ser super admin (erros esperados), abrir a suspensão ou a exclusão do primeiro membro, reativar,
+filtrar suspensos e buscar sem resultado. Moderação: inclui "Desfazer a última remoção". Conquistas: preencher uma
+conquista nova, nome já usado e conceder sem motivo (erros esperados), revogar. Atividade: gerar 40 registros e
+esvaziar. Configurações: preencher convite válido, link que não é do WhatsApp (erro esperado) e esvaziar
 o campo. Integração GitHub: "Gerar divergência de acesso" e "Webhook atrasado 2 dias". Testes de entrada:
 abrir um PR de teste e fazer o merge do mais antigo. As demais telas registram as próprias ações.
 
@@ -234,18 +299,16 @@ abrir um PR de teste e fazer o merge do mais antigo. As demais telas registram a
 
 Não são regra. Cada item diz o que o código faz hoje.
 
-- **Excluir usuário falha.** Conferido numa API local em modo debug: `deleteUser(userId)` devolve "Esta
-  ação é de outra conta." mesmo para uma conta recém-criada e sem registros, porque o primeiro parâmetro se
-  chama `userId` e a API o trata como a conta de quem age. Sem a API, no navegador puro, a ação remove da
-  lista. O levantamento de lacunas diz ainda que a exclusão falha por chave estrangeira em quem tem
-  registros. Em qualquer caso, a exclusão não pede motivo e não anonimiza as validações. Falta decidir como
-  a staff exclui uma conta (motivo, anonimização, o que fica no log do squad) e como o pedido do membro por
-  e-mail chega até ela.
+- **Como o pedido de exclusão por e-mail chega à staff.** A exclusão pela staff funciona e segue os Termos.
+  Falta decidir como o membro pede (a conta do membro já tem "Excluir conta" em Configurações), quanto tempo a
+  staff espera e se a exclusão de quem tem projeto publicado no Showcase pode levar o projeto junto.
 - **"Novo usuário".** Cria uma conta de teste com e-mail confirmado. É atalho de desenvolvimento, mas está na
   tela de Usuários. Falta decidir se sai do painel antes do lançamento.
-- **Como alguém vira staff ou super admin.** Hoje só o seed define o papel; nenhuma tela o troca. Falta
-  decidir quem promove e como, e quem qualifica quem aprova validadores além do toggle em Validadores.
-- **Quem concede conquista manual** e com que limite (pergunta aberta da spec de conquistas). Hoje ninguém.
+- **Quem promove à staff.** O código deixa só o super admin promover e tirar o papel, e qualificar quem aprova
+  validadores. O time pediu isto em 05/12, sem registro de regra mais fina (por exemplo, dupla confirmação ou
+  prazo). O papel de super admin continua só do seed.
+- **Limite da concessão de conquista manual.** Hoje qualquer pessoa da staff cria e concede, com motivo. A pergunta 6
+  da spec de conquistas (limite por pessoa, por período) segue em aberto.
 - **Grupo da staff do canal de denúncias.** O time decidiu 2 ou 3 pessoas designadas. O código não tem como
   designá-las nem uma tela.
 - **"Aberta a oportunidades".** O interruptor que só a staff vê, e a coluna em Usuários, continuam? A
@@ -255,8 +318,9 @@ Não são regra. Cada item diz o que o código faz hoje.
   sobre existir em produção, com quais limites e com que registro.
 - **Moderação além do Feed.** Hoje cobre só o Feed. Ficam de fora o Showcase, os retornos e a publicação
   mostrada só no perfil.
-- **Advertência e suspensão de membro.** Os termos descrevem advertência, suspensão e exclusão por conduta.
-  Não há ação para as duas primeiras. O código só suspende validador.
+- **Advertência de membro.** Os termos descrevem advertência, suspensão e exclusão por conduta. A suspensão e a
+  exclusão existem; a advertência não. Falta decidir o prazo da suspensão (hoje fica até a staff reativar) e se a
+  pessoa pode contestar.
 - **Quem aprova a sugestão de issue de um membro de fora** (teste de entrada). Em aberto na decisão de 04/12.
 - **Staff vê tudo pela API.** A sessão `admin` recebe o estado inteiro, incluindo a data de nascimento e as
   matrizes, e nenhuma tela mostra isso. Falta decidir se a API deve cortar o que o painel não usa.
@@ -265,14 +329,12 @@ Não são regra. Cada item diz o que o código faz hoje.
 
 ## Ainda não implementado
 
-- **Atividade.** Uma tela de atividade da administração (linha do tempo do que a staff fez). Hoje só há os
-  eventos de medição, legíveis no explorador `/api` em modo debug, e o log de cada squad.
+- **Atividade completa.** A tela de Atividade lista suspensões, exclusões, papéis, remoções do Feed e conquistas.
+  Ainda não registra o que a staff faz em squads e validação, que têm os próprios logs.
+- **Papéis e times.** O `AGENTS.md` lista `roles` e `teams` entre as features da administração do Laravel. A troca
+  de papel existe em Usuários; times não.
 - **E-mails.** Uma tela das mensagens enviadas e pendentes. Hoje só `/api/debug/mail`, em modo debug.
-- **Papéis e times.** Uma tela para ver e mudar papéis. O `AGENTS.md` lista `roles` e `teams` entre as
-  features da administração do Laravel, mas o protótipo não as tem.
 - **Docs.** Uma tela de documentação na administração, também listada no `AGENTS.md`. O protótipo não a tem.
-- **Excluir usuário** com motivo e anonimização das validações, funcionando com a API.
-- **Conceder conquistas manuais** ("Evento He4rt" e "Da comunidade para a comunidade"), com motivo.
 - **Cadastrar vagas exclusivas.**
 - **Revisão do projeto do capitão** com checklist e prazo de 3 dias. Decidido em 04/12.
 - **Canal de denúncias e pedidos** da pessoa, com a fila só do grupo da staff. Decidido em 04/12.
````
