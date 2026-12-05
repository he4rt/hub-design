# Staff e painel de administração

**Estado em 05/12:** usuários, suspensão, papéis, exclusão permanente, atividade e conquistas manuais
têm implementação registrada. Revisão de projetos, catálogo, sucessão e denúncias têm código parcial
e continuam **pendentes do MVP**. A tela própria de regras da validação ainda falta.
O estado de entrega atualizado está em [`pendencias-mvp.md`](./pendencias-mvp.md); notas de ausência
da conferência original abaixo não substituem esse inventário.

Spec do painel `/admin` e dos papéis de staff do `PRODUCT.md` ("Papéis: membro, capitão de squad,
validador, staff (administração) e super admin"). É o "documento complementar de administração" do domínio
"Comunidade" (Administração: moderação, vagas, squads, validadores e conquistas manuais). Squads e validação
têm as regras em [`squads.md`](./squads.md) e [`validation.md`](./validation.md); aqui está o painel, os
papéis e o que cada tela faz. O que cada dado mostra a quem está em [`privacidade.md`](./privacidade.md).

Conferido no código em 05/12/2026. Toda URL, ação e evento abaixo é do protótipo mockado e vale para o
port no Laravel.

**Decisões de 04/12/2026.** Onde o código ainda não faz o que o time decidiu, a regra leva a marca
**Decidido em 04/12, ainda não implementado**. Proposta e o que não foi decidido ficam em
[Em aberto](#em-aberto) e não valem como regra.

## Resumo

- A administração tem entrada própria, `/admin/login`, com sessão e cookie separados dos do membro. Entrar
  em um nunca entra no outro. Só `admin` (staff) e `super-admin` entram.
- Há três papéis de conta: **membro**, **staff** (`admin`) e **super admin**. Capitão e validador não são
  papéis de conta: o capitão é por squad e o validador é uma habilitação.
- Um quarto poder fica dentro da staff: **aprovar validadores**. Só o super admin e a staff que ele
  qualificou o têm.
- O painel tem seis grupos de telas: Visão geral e Usuários, Squads, Validação, Comunidade (Moderação e
  Conquistas) e Sistema (GitHub, Atividade e Configurações).
- Toda decisão sobre pessoas leva motivo registrado, e o super admin sempre registra o dele no log do squad.
  Suspender, excluir, mudar papel, remover ou devolver algo do Feed e conceder conquista entram também no
  log de atividade (`/admin/system/activity`).
- Em Usuários a staff suspende e reativa membros e exclui contas, com motivo; o super admin também promove
  à staff, tira o papel e qualifica quem aprova validadores.
- O painel não mostra a tela de e-mails. Ver [Ainda não implementado](#ainda-não-implementado).

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Entrada separada | Guard `admin` com sessão e cookie próprios. A sessão fica 14 dias sem uso | Código |
| Quem entra | Só staff e super admin: "Esta entrada é só da administração. Membros entram pelo Hub." | Código |
| Quem aprova validadores | O super admin e a staff que ele qualificou. Ser staff não basta | `PRODUCT.md`; código |
| O super admin pode tudo | Inclusive trocar o capitão e tirar ou realocar membros, sempre com motivo no log do squad | `PRODUCT.md`; código |
| Revisão do teste de entrada | Qualquer pessoa da staff. Vale para sempre e para qualquer squad | Time de produto, 04/12 |
| Revisão do projeto do capitão | A staff aprova com um checklist antes de abrir as candidaturas, em 3 dias. Decidido em 04/12, ainda não implementado (ver [`squads.md`](./squads.md)) | Time de produto, 04/12 |
| Prazo da staff para decidir um pedido | 3 dias, ajustável em Regras dos squads. Sem resposta, o pedido fica em destaque, e nada é aprovado sozinho | Time de produto, 04/12; código (`staff_request_days`) |
| Motivo da saída do capitão | Fica só com a staff | Time de produto, 04/12 |
| Canal de denúncias | Grupo pequeno designado da staff (2 ou 3 pessoas). O capitão nunca vê. Decidido em 04/12, sem tela (ver [`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md)) | Time de produto, 04/12 |
| Remoção de publicação | Sempre com motivo. O autor vê o motivo; quem removeu fica só para a staff. A staff pode desfazer a remoção, e o autor é avisado no sino | `PRODUCT.md`; código; pedido do time, 05/12 |
| Conquistas manuais | Só a staff cria e concede, e só as que ela mesma controla, com motivo. O membro não pede e a plataforma não desbloqueia | Dandan, 04/12; código |
| Exclusão de conta pela staff | Com motivo e permanente. As contribuições nos squads ficam no log; as validações dadas ou recebidas ficam sem o nome do titular (Termos). Capitão e validador ativo saem do papel antes | Termos de uso; código |
| Suspensão de membro | Com motivo, que a pessoa lê ao tentar entrar. A staff reativa. Entra no log de atividade | Pedido do time, 05/12; código |
| Promover à staff | Só o super admin promove, tira o papel e qualifica quem aprova validadores | Pedido do time, 05/12; código |
| Vagas | A staff cadastra as vagas exclusivas. Ainda não implementado | `PRODUCT.md` |

## Papéis

| Papel | O que é | Como se torna |
| --- | --- | --- |
| Membro | Conta comum | Cadastro |
| Capitão | Conduz um squad. Responde só pelo próprio squad | A staff o convida; ele aceita |
| Validador | Habilitado por área para validar trabalho de fora do squad | Pedido aprovado por quem aprova validadores |
| Staff | Administração da comunidade | Papel `admin` da conta. O super admin promove um membro em Usuários e pode tirar o papel |
| Staff qualificada | Staff que também aprova validadores | O super admin qualifica em Usuários ou liga "Aprova validadores" em Validadores (a mesma ação). Perder o papel de staff tira a qualificação |
| Super admin | Pode tudo | Papel `super-admin` da conta. Só vem do seed; nenhuma tela o dá nem o tira |

### O que cada papel faz

| Ação | Staff | Staff qualificada | Super admin |
| --- | --- | --- | --- |
| Ver a lista de usuários, criar usuário de teste | Sim | Sim | Sim |
| Suspender e reativar membro | Sim | Sim | Sim |
| Excluir a conta de um membro | Sim | Sim | Sim |
| Excluir a conta de uma pessoa da staff | Não | Não | Sim |
| Promover à staff, tirar o papel, qualificar para aprovar validadores | Não | Não | Sim |
| Criar squad e projeto, alocar capitão de uma vaga ou sucessor | Sim | Sim | Sim |
| Trocar um capitão em exercício | Não | Não | Sim, com motivo |
| Tirar membro, realocar membro entre squads | Não | Não | Sim, com motivo |
| Cancelar convite de capitão | Sim | Sim | Sim |
| Decidir extensão de prazo e pedido de encerramento de projeto | Sim | Sim | Sim |
| Encerrar um projeto direto | Sim | Sim | Sim |
| Mudar as Regras dos squads | Não | Não | Sim, com motivo |
| Merge do PR do teste de entrada (no GitHub) | Sim | Sim | Sim |
| Aprovar ou recusar pedido de habilitação de validador, e mudança de área | Não | Sim | Sim |
| Aprovar pausa ou saída de validador | Sim | Sim | Sim |
| Mandar um pedido de validação a outro validador | Sim | Sim | Sim |
| Suspender e reintegrar validador | Não | Não | Sim |
| Qualificar ou tirar a qualificação de uma staff | Não | Não | Sim |
| Abrir contestação de uma validação | Sim | Sim | Sim |
| Decidir a segunda rodada de uma contestação | Não | Não | Sim |
| Remover publicação e comentário do Feed, e desfazer a remoção | Sim | Sim | Sim |
| Trocar o convite do WhatsApp | Sim | Sim | Sim |
| Sincronizar com o GitHub | Sim | Sim | Sim |
| Criar conquista manual e concedê-la a um membro | Sim | Sim | Sim |
| Cadastrar vaga | Sem tela | Sem tela | Sem tela |

O super admin também é tratado como gestor de qualquer squad: lê candidaturas, entregas e o log com os
motivos que só o squad lê. Cada ação dele sobre pessoas entra no log do squad com autor e motivo.

## Telas

| Rota | Tela | O que faz |
| --- | --- | --- |
| `/admin/login` | Entrar | Login da staff. Parâmetro `redirect` volta à tela de onde veio |
| `/admin` | Visão geral | Conta os usuários cadastrados, a staff e os membros. Link para Usuários |
| `/admin/users` | Usuários | Tabela de nome, e-mail, papel, situação (Ativa ou Suspensa), "Aberto a oportunidades" e data de criação, com busca e filtro (Todos, Staff, Suspensos). O menu de cada linha traz suspender ou reativar, promover à staff ou tirar o papel, qualificar para aprovar validadores e excluir a conta. "Novo usuário" cria um usuário de teste |
| `/admin/squads` | Squads | Lista os squads. Link para criar |
| `/admin/squads/create` | Novo squad | Nome, descrição, capitão e brasão. Só aparecem contas com GitHub vinculado |
| `/admin/squads/:squad` | Squad | Capitão, projetos, pessoas, inatividade, convites e ações do super admin |
| `/admin/squads/:squad/projects/create` | Novo projeto | Projeto criado pela staff, sem revisão |
| `/admin/squads/entry-tests` | Testes de entrada | PRs esperando revisão, os mais antigos primeiro, com aviso a partir de 7 dias. A revisão e o merge acontecem no GitHub |
| `/admin/squads/requests` | Pedidos | Fila única: encerramento de projeto, extensão de prazo e alocação de capitão. Pendentes primeiro. O menu mostra o número de pendentes |
| `/admin/squads/rules` | Regras dos squads | Os números dos squads, com histórico (autor, motivo e data). Só o super admin muda |
| `/admin/validation/validators` | Validadores | Pedidos de habilitação, quem aprova, habilitados, pausa, saída e mudança de área |
| `/admin/validation/queue` | Fila de validação | Capacidade, pedidos com validadores e fila |
| `/admin/validation/records` | Validações registradas | Todos os registros. A rota antiga `/admin/validation/reviews` leva para cá |
| `/admin/validation/contestations` | Contestações | Abrir e decidir contestações |
| `/admin/community/moderation` | Moderação | Remove publicação e comentário do Feed, com motivo, e desfaz a remoção na aba Removidos |
| `/admin/community/achievements` | Conquistas | Concede conquistas manuais a membros, cria conquistas manuais e revoga concessões |
| `/admin/system/activity` | Atividade | O que a staff fez com pessoas e com o conteúdo do Feed, do mais novo ao mais antigo. Só a staff lê |
| `/admin/system/github` | Integração GitHub | Estado do GitHub App, último webhook, última varredura e divergências. "Sincronizar agora" |
| `/admin/system/settings` | Configurações | Convite do grupo do WhatsApp |

A API também tem, só em modo debug e com a sessão da staff, `/api` (explorador das tabelas), `/api/tables`,
`/api/github/manifest` e `/api/debug/mail`.

### Usuários

- Mostra todas as contas abertas, de qualquer origem (Hub, Basement ou Job Finder). Conta excluída sai da lista;
  o que ficou dela está no log de atividade. Busca por nome, e-mail ou usuário e filtro na URL (`?q=`, `?filtro=`).
- "Aberto a oportunidades" é a opção que só a staff vê. Ela não aparece no perfil.
- "Novo usuário" chama `createUsers` e cria uma conta de teste: nome sorteado, e-mail e usuário com um id,
  e-mail confirmado, onboarding feito, área Full-stack e linguagem JavaScript. É atalho de desenvolvimento.
- **Excluir a conta** (`deleteUser`, com motivo de ao menos 10 caracteres). O diálogo diz que a exclusão é
  **permanente** e segue os Termos de uso: as contribuições nos squads permanecem no log do squad, e as
  validações dadas ou recebidas permanecem sem o nome do titular. Sai com a pessoa o que é só dela (perfil,
  trajetória, candidaturas, notificações). É a mesma anonimização de quando o membro exclui a própria conta
  (`src/mocks/account-deletion.ts`). A ação recusa, dizendo o que fazer: capitão ("Troque o capitão em Squads"),
  validador ativo ("Peça que saia do time de validadores…"), validação em andamento, a própria conta da staff, o
  super admin, e a conta de uma pessoa da staff quando quem exclui não é o super admin. A tela mostra o mesmo texto
  no diálogo e deixa o botão desabilitado. Todas as sessões da conta acabam.
- **Suspender** (`suspendMember`, motivo de ao menos 10 caracteres, que a pessoa lê). A pessoa suspensa não entra
  no Hub (login e login social mostram: "Sua conta está suspensa. Motivo: …"), as sessões abertas acabam e tudo
  o que ela fez continua como estava. **Reativar** (`reinstateMember`) deixa a pessoa entrar de novo. Staff não é
  suspensa: tire o papel antes.
- **Papéis** (`setUserRole`, só o super admin): promover um membro à staff, ou tirar o papel de staff. Quem perde o
  papel perde também a qualificação para aprovar validadores e a administração fecha para a conta na hora. A pessoa
  recebe um aviso no sino. O super admin não muda o próprio papel, e o papel `super-admin` não muda por tela.
  **Qualificar para aprovar validadores** chama `setValidatorApprover`, a mesma ação do interruptor em Validadores.
- Toda suspensão, reativação, exclusão e mudança de papel entra no log de atividade.

### Moderação do Feed: desfazer

- Na aba Removidos, "Desfazer remoção" (`restorePost`, `restoreComment`) devolve a publicação ou o comentário
  como estavam. O autor é avisado no sino ("Sua publicação voltou ao Feed…"), um aviso que não desliga, e o log de
  atividade guarda a remoção, o motivo e a devolução.
- Não volta o que o autor já excluiu, nem o texto de uma conta excluída ("A conta de quem escreveu foi
  excluída. O texto não volta."), nem o comentário de uma publicação que saiu do Feed. A tela mostra o motivo no
  lugar do botão.

### Conquistas manuais

- A staff cria uma conquista manual (`createStaffAchievement`: nome de 3 a 40 caracteres, texto de 10 a 140 e a
  marca da medalha, de 1 a 4) e a concede a um membro (`grantAchievement`, com motivo de ao menos 10 caracteres).
  Só a staff cria e concede: a plataforma nunca desbloqueia estas e o membro não pede.
- Dá para conceder as manuais do catálogo (38 Mantenedor, 80 He4rt antes do Hub, 84 Saiu para o mercado, 85
  Evento He4rt, 86 Da comunidade para a comunidade) e as que a staff criou. Uma conquista por pessoa; as que a
  plataforma apura (git init, Primeira entrega…) não se concedem à mão.
- A conquista aparece no perfil como as outras, com a origem "Concedida pela staff" e o motivo. Quem concedeu fica só
  para a staff. A staff revoga (`revokeAchievement`, com motivo); a concessão fica no log.
- A conquista 84 diz "confirmada pela administração": a staff só a concede depois de conferir com a pessoa.

### Squads, validação e comunidade

As regras de cada tela estão nos documentos de domínio. O que vale para o painel:

- **Squads e projetos:** `createSquad`, `createProject`, `changeCaptain`, `cancelCaptainInvitation`,
  `decideProjectExtension`, `closeProject`, `decideProjectEnd`, `removeMember`, `reassignMember`,
  `updateSquadRule`. O capitão chega por convite: a pessoa aceita ou recusa, e a recusa vira pedido na fila.
  O motivo da troca de um capitão em exercício tem ao menos 10 caracteres.
- **Regras dos squads:** os números configuráveis ficam todos nesta tela (por exemplo, prazo da staff,
  tamanho do squad, janela de candidaturas, prazos de inatividade e de votação). Mudar um número vale só
  para processos que começam depois e exige motivo de ao menos 10 caracteres. Algumas regras ainda não têm
  efeito e a ação recusa: "Esta regra ainda não tem efeito no Hub."
- **Validadores:** `approveValidator` (por área), `declineValidator` (com motivo, justificativa e como
  melhorar; a pessoa pode pedir de novo em 30 dias), `decideAreaChange`, `approveValidatorStepBack`
  (pausa ou saída), `suspendValidator`, `reinstateValidator`, `setValidatorApprover`.
- **Fila:** `reassignValidationRequest` manda um pedido já atribuído a outro validador elegível.
- **Contestações:** `openContestation` e `decideContestation` (manter o registro ou corrigi-lo; só o super
  admin decide).
- **Moderação:** `removePost` e `removeComment`. O motivo tem ao menos 20 caracteres porque o autor o lê. A
  publicação já removida não sai de novo: "Esta publicação já saiu do Feed." `restorePost` e `restoreComment`
  desfazem a remoção.

### Integração GitHub

- Mostra o selo "Ativo" ou "Não configurado", a organização, o último webhook, a última varredura e as
  divergências (mudanças feitas à mão no GitHub que o Hub não pediu). "Atrasado" aparece quando o último
  webhook é mais de um dia mais velho que a última varredura.
- "Sincronizar agora" (`syncGithub`) pede uma varredura. A API a enfileira; com o App configurado ela
  reconcilia repositórios, cartões, acessos e PRs de teste. O resultado fica na página: "Varredura
  agendada. As divergências somem quando ela reaplicar o que o Hub decidiu."
- Como o GitHub funciona por dentro está em [`integracoes.md`](./integracoes.md).

### Configurações

- Hoje só o convite do grupo do WhatsApp. Aceita um link que comece com `https://chat.whatsapp.com/`, ou
  vazio para tirar o convite do Hub. Mostra quando e por quem foi a última troca.
- Erros: "Use um convite de grupo do WhatsApp, que começa com https://chat.whatsapp.com/" e "Só a staff
  troca o convite."

## Rotas e ações

| Ação (nome) | Função | Quem |
| --- | --- | --- |
| `panel-admin.session.store` | `login` | Visitante da administração |
| `panel-admin.session.destroy` | `logout` | Staff |
| `panel-admin.users.store` | `createUsers` | Staff |
| `panel-admin.users.destroy` | `deleteUser` | Staff; o super admin para excluir uma pessoa da staff |
| `panel-admin.users.suspension.store` e `.destroy` | `suspendMember`, `reinstateMember` | Staff |
| `panel-admin.users.role.update` | `setUserRole` | Super admin |
| `panel-admin.achievements.store` | `createStaffAchievement` | Staff |
| `panel-admin.members.achievements.store` e `.destroy` | `grantAchievement`, `revokeAchievement` | Staff |
| `panel-admin.squads.store` | `createSquad` | Staff |
| `panel-admin.squads.projects.store` | `createProject` | Staff |
| `panel-admin.squads.captain.update` | `changeCaptain` | Staff; o super admin para trocar capitão em exercício |
| `panel-admin.squads.captain-invitations.destroy` | `cancelCaptainInvitation` | Staff |
| `panel-admin.squads.projects.extensions.update` | `decideProjectExtension` | Staff |
| `panel-admin.squads.projects.update` | `closeProject` | Staff |
| `panel-admin.squads.projects.end-requests.update` | `decideProjectEnd` | Staff |
| `panel-admin.squads.members.destroy` | `removeMember` | Super admin |
| `panel-admin.squads.members.update` | `reassignMember` | Super admin |
| `panel-admin.squads.rules.update` | `updateSquadRule` | Super admin |
| `panel-admin.validator-applications.update` | `approveValidator`, `declineValidator` | Quem aprova validadores |
| `panel-admin.validators.update` | `suspendValidator`, `reinstateValidator` | Super admin |
| `panel-admin.validators.pause.update` e `panel-admin.validators.exit.update` | `approveValidatorStepBack` | Staff |
| `panel-admin.validators.area-change.update` | `decideAreaChange` | Quem aprova validadores |
| `panel-admin.users.validator-approval.store` e `.destroy` | `setValidatorApprover` | Super admin |
| `panel-admin.validation-requests.update` | `reassignValidationRequest` | Staff |
| `panel-admin.contestations.store` | `openContestation` | Staff |
| `panel-admin.contestations.update` | `decideContestation` | Super admin |
| `panel-admin.posts.destroy` e `panel-admin.posts.comments.destroy` | `removePost`, `removeComment` | Staff |
| `panel-admin.posts.restoration.store` e `panel-admin.posts.comments.restoration.store` | `restorePost`, `restoreComment` | Staff |
| `panel-admin.system.github.sync.store` | `syncGithub` | Staff |
| `panel-admin.community-settings.update` | `updateWhatsappInvite` | Staff |

A API confere o guard: toda ação de `panel-admin` exige a sessão `admin` de uma conta de staff (401 "Entre na
administração.", 403 "Só a administração."). Depois confere que o primeiro parâmetro `userId`, `actorId`,
`memberId` ou `validatorId` é o usuário logado (403 "Esta ação é de outra conta."). As ações de Usuários, de
Moderação e de Conquistas recebem `actorId` como primeiro parâmetro, e o alvo vem depois (`deleteUser(actorId, userId,
motivo)`); era o `userId` como primeiro parâmetro que fazia a exclusão falhar com a API. Quem foi suspenso ou excluído
perde as sessões, e quem deixa de ser staff perde a sessão da administração. Cada ação refaz a
checagem de papel e devolve `MockError` com a mensagem ("Só a staff faz isso.", "Só o super admin faz
isso.", "Só quem o super admin qualificou aprova validadores.").

### Eventos de medição

`squad_created`, `squad_captain_invited`, `squad_captain_changed`, `squad_member_removed`,
`squad_member_reassigned`, `squad_rule_updated`, `squad_project_extension_decided`,
`squad_project_end_approved`, `squad_project_end_refused`, `squad_project_closed`,
`validator_application_decided`, `validator_approver_updated`, `validation_contestation_decided`,
`feed_post_removed`, `feed_comment_removed`, `feed_post_restored`, `feed_comment_restored`,
`account_deleted` (com `by: staff`), `member_suspended`, `member_reinstated`, `user_role_changed`,
`staff_achievement_created`, `achievement_granted`, `achievement_revoked`. Os de squad e validação estão em [`squads.md`](./squads.md) e
[`validation.md`](./validation.md); o catálogo está em [`metricas.md`](./metricas.md).

## Quem vê o quê

- A sessão `admin` recebe o estado inteiro da API: todos os usuários (com e-mail e data de nascimento), as
  matrizes, os eventos de medição, as revisões do perfil e o log completo de squads, com os motivos. Nenhuma
  tela do painel mostra a data de nascimento, as matrizes nem os eventos.
- O membro nunca recebe o que a staff recebe a mais. Ver o quadro em [`privacidade.md`](./privacidade.md).
- Quem removeu uma publicação fica só para a staff. O motivo da saída de um capitão é só da staff.
- As notificações são de quem as recebe, até as da staff: ninguém lê o sino de outra pessoa.

## Estados e erros esperados

- **Sem sessão de staff:** o painel redireciona para `/admin/login?redirect=`.
- **Login de membro no `/admin`:** "Esta entrada é só da administração. Membros entram pelo Hub." Senha
  errada: "E-mail ou senha inválidos."
- **Perde o papel de staff:** o painel fecha para a conta logo que o papel muda.
- **Lista vazia:** "Nenhum usuário cadastrado.", "Nenhum usuário encontrado.", "Nenhum PR esperando
  revisão.", "Nenhuma divergência.", "Nenhum convite cadastrado ainda.", "Nada registrado ainda." (Atividade)
- **Excluir ou suspender o que não pode:** o menu não oferece a ação; o diálogo mostra o motivo ("Troque o
  capitão em Squads antes de excluir a conta.") e a chamada direta devolve a mesma mensagem.
- **Conta suspensa tenta entrar:** "Sua conta está suspensa. Motivo: …"
- **Papel insuficiente:** a tela esconde o botão e a ação recusa com a mensagem do papel.
- **GitHub não configurado:** selo "Não configurado".
- **Pedido sem resposta no prazo da staff:** fica em destaque na fila de Pedidos; nada é aprovado sozinho.

## Ações de debug

Visão geral: "Zerar usuários" (estado vazio). Usuários: criar 10 ou 60 usuários, excluir sem motivo e excluir
um admin sem ser super admin (erros esperados), abrir a suspensão ou a exclusão do primeiro membro, reativar,
filtrar suspensos e buscar sem resultado. Moderação: inclui "Desfazer a última remoção". Conquistas: preencher uma
conquista nova, nome já usado e conceder sem motivo (erros esperados), revogar. Atividade: gerar 40 registros e
esvaziar. Configurações: preencher convite válido, link que não é do WhatsApp (erro esperado) e esvaziar
o campo. Integração GitHub: "Gerar divergência de acesso" e "Webhook atrasado 2 dias". Testes de entrada:
abrir um PR de teste e fazer o merge do mais antigo. As demais telas registram as próprias ações.

## Em aberto

Não são regra. Cada item diz o que o código faz hoje.

- **Como o pedido de exclusão por e-mail chega à staff.** A exclusão pela staff funciona e segue os Termos.
  Falta decidir como o membro pede (a conta do membro já tem "Excluir conta" em Configurações), quanto tempo a
  staff espera e se a exclusão de quem tem projeto publicado no Showcase pode levar o projeto junto.
- **"Novo usuário".** Cria uma conta de teste com e-mail confirmado. É atalho de desenvolvimento, mas está na
  tela de Usuários. Falta decidir se sai do painel antes do lançamento.
- **Quem promove à staff.** O código deixa só o super admin promover e tirar o papel, e qualificar quem aprova
  validadores. O time pediu isto em 05/12, sem registro de regra mais fina (por exemplo, dupla confirmação ou
  prazo). O papel de super admin continua só do seed.
- **Limite da concessão de conquista manual.** Hoje qualquer pessoa da staff cria e concede, com motivo. A pergunta 6
  da spec de conquistas (limite por pessoa, por período) segue em aberto.
- **Grupo da staff do canal de denúncias.** O time decidiu 2 ou 3 pessoas designadas. Há código parcial
  de designação e fila; falta verificar autorização e anonimato. Não é mais ausência de arquivos.
- **Personificar um usuário.** `PRODUCT.md` e o levantamento de lacunas tratam como ideia. Existe só como
  atalho de debug ("Entrar como …"), que muda o store direto e só funciona com `HUB_DEBUG=1`. Sem decisão
  sobre existir em produção, com quais limites e com que registro.
- **Moderação além do Feed.** Hoje cobre só o Feed. Ficam de fora o Showcase, os retornos e a publicação
  mostrada só no perfil.
- **Advertência de membro.** Os termos descrevem advertência, suspensão e exclusão por conduta. A suspensão e a
  exclusão existem; a advertência não. Falta decidir o prazo da suspensão (hoje fica até a staff reativar) e se a
  pessoa pode contestar.
- **Sugestão de issue de membro de fora.** Aprovação pela staff já confirmada; conferir o lote parcial
  de entrada. Não depende de nova decisão do time.
- **Staff vê tudo pela API.** A sessão `admin` recebe o estado inteiro, incluindo a data de nascimento e as
  matrizes, e nenhuma tela mostra isso. Falta decidir se a API deve cortar o que o painel não usa.
- **Confirmação do prazo de 3 dias.** O número existe em Regras dos squads (`staff_request_days`), mas a
  revisão do projeto do capitão, que é o pedido que mais depende dele, ainda não existe.

## Ainda não implementado

- **Atividade completa.** A tela de Atividade lista suspensões, exclusões, papéis, remoções do Feed e conquistas.
  Ainda não registra o que a staff faz em squads e validação, que têm os próprios logs.
- **Papéis e times.** O `AGENTS.md` lista `roles` e `teams` entre as features da administração do Laravel. A troca
  de papel existe em Usuários; times não.
- **E-mails.** Uma tela das mensagens enviadas e pendentes. Hoje só `/api/debug/mail`, em modo debug.
- **Docs.** Uma tela de documentação na administração, também listada no `AGENTS.md`. O protótipo não a tem.
- **Cadastrar vagas exclusivas.**
- **Revisão do projeto do capitão** com checklist e prazo de 3 dias. Decidido em 04/12.
- **Canal de denúncias e pedidos** da pessoa, com a fila só do grupo da staff. Decidido em 04/12.
- **Lista "Para publicar"** do Mural na staff e anúncio automático de reabertura de candidaturas. São
  anotações da Dandan de 04/12, não regra (ver [`mural.md`](./mural.md)).
- **Trocar o convite do WhatsApp com registro de histórico.** Hoje só guarda a última troca.
