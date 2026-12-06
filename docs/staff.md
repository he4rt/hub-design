# Staff e painel de administração

| | |
| --- | --- |
| Status | Parcial na main |
| Último registro | [2026_12_06_205103_staff_converter_spec_e_conferir_painel](./registros/2026_12_06_205103_staff_converter_spec_e_conferir_painel.md) |
| Conferido com a main | 2026-12-06, commit a89bf4f228ae1e9791477fd701e5893dde62fcf8 |
| Orb responsável | Squads |

## Resumo

Spec do painel `/admin` e dos papéis de staff do `PRODUCT.md` ("Papéis: membro, capitão de squad,
validador, staff (administração) e super admin"). É o "documento complementar de administração" do domínio
"Comunidade" (Administração: moderação, vagas, squads, validadores e conquistas manuais). Squads e validação
têm as regras em [`squads.md`](./squads.md) e [`validation.md`](./validation.md); aqui está o painel, os
papéis e o que cada tela faz. O que cada dado mostra a quem está em [`privacidade.md`](./privacidade.md).
URLs, ações e eventos descrevem o protótipo para o port no Laravel, não uma entrega verificada do MVP.
O inventário de entrega é [`pendencias-mvp.md`](./pendencias-mvp.md). O histórico está nos
[registros](./registros/README.md); propostas não aprovadas ficam em [Em aberto](#em-aberto).

- A administração tem entrada própria, `/admin/login`, com sessão e cookie separados dos do membro. Entrar
  em um nunca entra no outro. Só `admin` (staff) e `super-admin` entram.
- Há três papéis de conta: **membro**, **staff** (`admin`) e **super admin**. Capitão e validador não são
  papéis de conta: o capitão é por squad e o validador é uma habilitação.
- Um quarto poder fica dentro da staff: **aprovar validadores**. Só o super admin e a staff que ele
  qualificou o têm.
- O painel tem seis grupos de telas: Visão geral e Usuários, Squads, Validação, Comunidade (Moderação e
  Denúncias e pedidos, além de Conquistas) e Sistema (GitHub, Atividade e Configurações).
- Toda decisão sobre pessoas leva motivo registrado, e o super admin sempre registra o dele no log do squad.
  Suspender, excluir, mudar papel, remover ou devolver algo do Feed e conceder conquista entram também no
  log de atividade (`/admin/system/activity`).
- Em Usuários a staff suspende e reativa membros e exclui contas, com motivo; o super admin também promove
  à staff, tira o papel e qualifica quem aprova validadores.
- O painel não mostra a tela de e-mails. Ver [Estado na main](#estado-na-main).

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Entrada separada | Guard `admin` com sessão e cookie próprios. A sessão fica 14 dias sem uso | Código |
| Quem entra | Só staff e super admin: "Esta entrada é só da administração. Membros entram pelo Hub." | Código |
| Quem aprova validadores | O super admin e a staff que ele qualificou. Ser staff não basta | `PRODUCT.md`; código |
| O super admin pode tudo | Inclusive trocar o capitão e tirar ou realocar membros, sempre com motivo no log do squad | `PRODUCT.md`; código |
| Revisão do teste de entrada | Qualquer pessoa da staff. Vale para sempre e para qualquer squad | Time de produto, 04/12 |
| Revisão do projeto do capitão | A staff aprova com um checklist antes de abrir as candidaturas, em 3 dias. Há código parcial; ver [`squads.md`](./squads.md) | Time de produto, 04/12; `approveProjectDraft` |
| Prazo da staff para decidir um pedido | 3 dias, ajustável em Regras dos squads. Sem resposta, o pedido fica em destaque, e nada é aprovado sozinho | Time de produto, 04/12; código (`staff_request_days`) |
| Motivo da saída do capitão | Fica só com a staff | Time de produto, 04/12 |
| Canal de denúncias | Grupo pequeno designado da staff (2 ou 3 pessoas). O capitão nunca vê pelo papel. Há telas e recortes parciais; ver [`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md) | Time de produto, 04/12; código |
| Remoção de publicação | Sempre com motivo. O autor vê o motivo; quem removeu fica só para a staff. A staff pode desfazer a remoção, e o autor é avisado no sino | `PRODUCT.md`; código; pedido do time, 05/12 |
| Conquistas manuais | Só a staff cria e concede, e só as que ela mesma controla, com motivo. O membro não pede e a plataforma não desbloqueia | Dandan, 04/12; código |
| Exclusão de conta pela staff | Com motivo e permanente. As contribuições nos squads ficam no log; as validações dadas ou recebidas ficam sem o nome do titular (Termos). Capitão e validador ativo saem do papel antes | Termos de uso; código |
| Suspensão de membro | Com motivo, que a pessoa lê ao tentar entrar. A staff reativa. Entra no log de atividade | Pedido do time, 05/12; código |
| Promover à staff | Só o super admin promove, tira o papel e qualifica quem aprova validadores | Pedido do time, 05/12; código |
| Vagas | A staff cadastra as vagas exclusivas na etapa 3, depois do MVP. Sem tela | `PRODUCT.md` |

### Papéis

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
| Encerrar um projeto direto (permissão no código; risco em Em aberto) | Sim | Sim | Sim |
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

## Fluxos

1. A staff entra pelo guard `admin`; o painel e cada ação conferem o papel. Perder o papel encerra o acesso.
2. Em Usuários, a staff decide com motivo; exclusão permanente explica preservação e anonimização antes de confirmar.
3. Em Squads, cria o squad com brasão sorteado por `drawCrest`, convida o capitão e acompanha os cinco tipos de
   Pedidos: revisão de projeto, sugestão de issue, encerramento, extensão e alocação de capitão.
4. O projeto do capitão fica em rascunho até a aprovação do checklist (o que é, público, escopo, stack e funções).
   Projeto criado pela staff não passa pela revisão. A aprovação depende depois da criação do repositório no GitHub
   para abrir candidaturas. Pedido vencido fica destacado, com alerta; nunca aprova sozinho.
5. O capitão pede a conclusão com critérios cumpridos; a staff confere ou devolve dizendo o que falta, sem espera
   de 7 dias para repetir. Sem condição de continuar, o projeto permanece pausado, não descartado.
6. Denúncias, mensagens e dúvidas chegam a outra fila, `/admin/community/reports`, só do grupo designado.
   Esse grupo confirma recebimento, decide ou responde; a pessoa acompanha em `/app/staff` e pelo sino.
   Contratos, limites e recurso estão em [`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md).

## Telas e rotas

| Rota | Tela | O que faz |
| --- | --- | --- |
| `/admin/login` | Entrar | Login da staff. Parâmetro `redirect` volta à tela de onde veio |
| `/admin` | Visão geral | Conta os usuários cadastrados, a staff e os membros. Link para Usuários |
| `/admin/users` | Usuários | Tabela de nome, e-mail, papel, situação (Ativa ou Suspensa), "Aberto a oportunidades" e data de criação, com busca e filtro (Todos, Staff, Suspensos). O menu de cada linha traz suspender ou reativar, promover à staff ou tirar o papel, qualificar para aprovar validadores e excluir a conta. "Novo usuário" cria um usuário de teste |
| `/admin/squads` | Squads | Lista os squads. Link para criar |
| `/admin/squads/create` | Novo squad | Nome, descrição e capitão. Só aparecem contas com GitHub vinculado. O Hub sorteia o brasão; a staff não escolhe e o capitão pode personalizar |
| `/admin/squads/:squad` | Squad | Capitão, projetos, pessoas, inatividade, convites e ações do super admin |
| `/admin/squads/:squad/projects/create` | Novo projeto | Projeto criado pela staff, sem revisão |
| `/admin/squads/entry-tests` | Testes de entrada | PRs esperando revisão, os mais antigos primeiro, com aviso a partir de 7 dias. A revisão e o merge acontecem no GitHub |
| `/admin/squads/requests` | Pedidos | Cinco tipos: revisão de projeto, sugestão de issue do teste, encerramento, extensão de prazo e alocação de capitão. Pendentes e mais antigos primeiro. Menu conta pendentes; vencidos têm destaque e alerta |
| `/admin/squads/rules` | Regras dos squads | Os números dos squads, com histórico (autor, motivo e data). Só o super admin muda |
| `/admin/validation/validators` | Validadores | Pedidos de habilitação, quem aprova, habilitados, pausa, saída e mudança de área |
| `/admin/validation/queue` | Fila de validação | Capacidade, pedidos com validadores e fila |
| `/admin/validation/records` | Validações registradas | Todos os registros. A rota antiga `/admin/validation/reviews` leva para cá |
| `/admin/validation/contestations` | Contestações | Abrir e decidir contestações |
| `/admin/community/moderation` | Moderação | Remove publicação e comentário do Feed, com motivo, e desfaz a remoção na aba Removidos |
| `/admin/community/reports` | Denúncias e pedidos | Canal de denúncias, mensagens e dúvidas, separado de Pedidos de squads. Só o grupo designado lê a fila; super admin designa 2 ou 3 pessoas |
| `/admin/community/achievements` | Conquistas | Concede conquistas manuais a membros, cria conquistas manuais e revoga concessões |
| `/admin/system/activity` | Atividade | O que a staff fez com pessoas e com o conteúdo do Feed, do mais novo ao mais antigo. Só a staff lê |
| `/admin/system/github` | Integração GitHub | Estado do GitHub App, último webhook, última varredura e divergências. "Sincronizar agora" |
| `/admin/system/settings` | Configurações | Convite do grupo do WhatsApp |

A API também tem, só em modo debug e com a sessão da staff, `/api` (explorador das tabelas), `/api/tables`,
`/api/github/manifest` e `/api/debug/mail`.

## Regras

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
  `approveProjectDraft`, `decideProjectExtension`, `closeProject`, `decideProjectEnd`, `removeMember`, `reassignMember`,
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

### Quem vê o quê

- A sessão `admin` tem leitura ampla de usuários (inclusive e-mail e data de nascimento), matrizes,
  eventos de medição, revisões do perfil e log de squads com motivos. Nenhuma tela do painel mostra a data
  de nascimento, as matrizes nem os eventos. Isso não significa estado inteiro sem recorte.
- `reportsFor` recorta `reports` e `reportHandlers` antes do retorno da API: só staff designada lê o canal
  completo. Super admin fora do grupo lê quem o compõe, não ganha acesso às denúncias por ser super admin.
  Quem envia e quem recebe medida leem apenas os próprios recortes; capitão não ganha acesso pelo papel.
- O membro nunca recebe a leitura ampla da staff. Ver [`privacidade.md`](./privacidade.md).
- Quem removeu publicação e o motivo de saída de capitão ficam só para a staff.
- Notificações são de quem as recebe, até as da staff: ninguém lê o sino de outra pessoa.
- A API recorta a enquete do objetivo e expõe totais à staff; os limites de privacidade e a divergência de
  analytics ficam em [`identidade-e-perfil.md`](./identidade-e-perfil.md), não são resolvidos aqui.

## Modelo de dados

Papéis `member`, `admin` e `super-admin` pertencem a `User`; a qualificação para aprovar validadores é
separada. Capitão é vínculo no squad e validador é habilitação por área, não papéis de conta. Sessões dos
guards `web` e `admin` persistem em `sessions`, com cookies distintos. Logs de atividade, de squads e
concessões preservam autor, motivo e data conforme cada domínio. O canal usa `reports` e `report_handlers`,
com persistência e recortes descritos em [`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md#modelo-de-dados).

## Ações e erros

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
| `panel-admin.squads.projects.review.update` | `approveProjectDraft` | Staff; projeto em rascunho, revisão pendente e checklist completo |
| `panel-admin.squads.entry-test.issue-suggestions.update` | `decideEntryTestIssueSuggestion` | Staff; sugestão pendente; recusa com motivo |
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
| `panel-admin.reports.acknowledgement.store` | `acknowledgeReport` | Grupo designado |
| `panel-admin.reports.decision.store` | `decideReport` | Grupo designado |
| `panel-admin.reports.reply.store` | `replyToRequest` | Grupo designado |
| `panel-admin.report-handlers.update` | `setReportHandlers` | Super admin |

A API confere o guard: toda ação de `panel-admin` exige a sessão `admin` de uma conta de staff (401 "Entre na
administração.", 403 "Só a administração."). Depois confere que o primeiro parâmetro `userId`, `actorId`,
`memberId` ou `validatorId` é o usuário logado (403 "Esta ação é de outra conta."). As ações de Usuários, de
Moderação e de Conquistas recebem `actorId` como primeiro parâmetro, e o alvo vem depois (`deleteUser(actorId, userId,
motivo)`). Quem foi suspenso ou excluído
perde as sessões, e quem deixa de ser staff perde a sessão da administração. Cada ação refaz a
checagem de papel e devolve `MockError` com a mensagem ("Só a staff faz isso.", "Só o super admin faz
isso.", "Só quem o super admin qualificou aprova validadores.").

### Estados e erros esperados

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
- **Checklist incompleto:** "Confira todos os itens do checklist antes de aprovar."
- **Canal sem designação:** "Só o grupo designado da staff lê denúncias e pedidos." Os demais erros e
  limites estão em [`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md#ações-e-erros).

## Eventos

O código registra `squad_created`, `squad_captain_invited`, `squad_captain_changed`, `squad_member_removed`,
`squad_member_reassigned`, `squad_rule_updated`, `squad_project_extension_decided`,
`squad_project_end_approved`, `squad_project_end_refused`, `squad_project_closed`,
`squad_project_review_approved`, `entry_test_issue_suggestion_decided`,
`validator_application_decided`, `validator_approver_updated`, `validation_contestation_decided`,
`feed_post_removed`, `feed_comment_removed`, `feed_post_restored`, `feed_comment_restored`,
`account_deleted` (com `by: staff`), `member_suspended`, `member_reinstated`, `user_role_changed`,
`staff_achievement_created`, `achievement_granted`, `achievement_revoked`. O canal registra
`report_acknowledged`, `report_decided` e `report_handlers_updated`; os eventos do membro estão em
[`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md#eventos).

A tabela atual de Core Events em [`PRODUCT_METRICS.md`](../PRODUCT_METRICS.md#core-events) inclui os
eventos de squads acima, `validator_application_decided`, `account_deleted`, conquistas e
`report_acknowledged`/`report_decided`. Não inclui `validator_approver_updated`,
`validation_contestation_decided`, os quatro `feed_*_removed`/`feed_*_restored`, `member_suspended`,
`member_reinstated`, `user_role_changed` nem `report_handlers_updated`: são diferenças de catálogo, não
eventos ausentes do código. O contrato usa `validation_contested` para abertura, não como sinônimo de
decisão. Ver [`squads.md`](./squads.md), [`validation.md`](./validation.md) e o catálogo
[`metricas.md`](./metricas.md). Registro local não comprova coleta em produção; PostHog e Clarity
continuam pendentes do MVP. Textos sensíveis e provas não devem ir às propriedades nem à gravação de sessão.

## Ações de debug

Visão geral: "Zerar usuários" (estado vazio). Usuários: criar 10 ou 60 usuários, excluir sem motivo e excluir
um admin sem ser super admin (erros esperados), abrir a suspensão ou a exclusão do primeiro membro, reativar,
filtrar suspensos e buscar sem resultado. Moderação: inclui "Desfazer a última remoção". Conquistas: preencher uma
conquista nova, nome já usado e conceder sem motivo (erros esperados), revogar. Atividade: gerar 40 registros e
esvaziar. Configurações: preencher convite válido, link que não é do WhatsApp (erro esperado) e esvaziar
o campo. Integração GitHub: "Gerar divergência de acesso" e "Webhook atrasado 2 dias". Testes de entrada:
abrir um PR de teste e fazer o merge do mais antigo. As demais telas registram as próprias ações.

Pedidos, canal da staff e formulário do membro: ver o inventário específico em
[`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md#ações-de-debug).

## Estado na main

- **Implementação registrada:** usuários, suspensão, papéis, exclusão permanente, atividade e conquistas manuais.
- **Parcial, pendente de integração e verificação do MVP:** revisão de projeto com `approveProjectDraft` e
  `ProjectReviewDecision`, catálogo de funções, sucessão, sugestões de issues e canal de denúncias com telas,
  ações, modelo relacional e recortes. Pedidos já agrega os cinco tipos e alerta os vencidos; é preciso
  comprovar os fluxos, permissões, anonimato, avisos, primeira resposta, decisão e recurso ponta a ponta.
- **Atividade completa:** Atividade lista suspensões, exclusões, papéis, remoções do Feed e conquistas.
  Ainda não registra o que a staff faz em squads e validação, que têm os próprios logs.
- **Papéis e times:** o `AGENTS.md` lista `roles` e `teams` entre as features da administração do Laravel.
  A troca de papel existe em Usuários; times não.
- **E-mails:** falta a tela das mensagens enviadas e pendentes; hoje só `/api/debug/mail`, em modo debug.
- **Docs:** falta a tela de documentação da administração, também listada no `AGENTS.md`.
- **Validação:** falta a tela própria de regras; ver [`validation.md`](./validation.md).
- **Vagas exclusivas:** sem cadastro no painel; pertencem à etapa 3, fora do MVP.
- **WhatsApp:** guarda a última troca do convite, não um histórico de alterações.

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
- **Grupo da staff do canal de denúncias.** O time decidiu 2 ou 3 pessoas designadas. O protótipo permite
  ao super admin designar e mudar o grupo; faltam os critérios de escolha/rotação e a verificação de
  autorização e anonimato. Ver [`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md#em-aberto).
- **Personificar um usuário.** O levantamento de lacunas trata como ideia. Existe só como
  atalho de debug ("Entrar como …"), que muda o store direto e só funciona com `HUB_DEBUG=1`. Sem decisão
  sobre existir em produção, com quais limites e com que registro.
- **Moderação além do Feed.** A remoção manual cobre o Feed. Há denúncia no Feed e no Showcase, inclusive
  retornos, mas registrar uma decisão não executa remoção automaticamente. Faltam as medidas de moderação
  do Showcase e a cobertura da publicação mostrada só no perfil; denúncia não equivale a remoção.
- **Advertência de membro.** Os termos descrevem advertência, suspensão e exclusão por conduta. A suspensão e a
  exclusão existem; a advertência não. Falta decidir o prazo da suspensão (hoje fica até a staff reativar) e se a
  pessoa pode contestar.
- **Minimização da leitura administrativa.** A API ainda expõe à staff dados amplos, inclusive data de
  nascimento e matrizes que nenhuma tela usa. Falta decidir o corte adicional. Os recortes de denúncias,
  enquete e sino já existem e não devem ser confundidos com essa pendência.
- **Operação do prazo de 3 dias.** Revisão de projeto e `staff_request_days` já têm código e alerta.
  Falta verificar o fluxo e definir o acompanhamento/escalonamento após vencer, sem aprovação automática.
- **Encerramento sem conclusão.** Há risco de `closeProject`/`endProject` da staff encerrarem sem critérios
  cumpridos, além da conferência na decisão do pedido. É divergência a resolver, não permissão de produto.
  O detalhamento pertence a [`squads.md`](./squads.md); nenhum código foi alterado nesta conferência.
- **Lista "Para publicar"** do Mural na staff e anúncio automático de reabertura de candidaturas. São
  anotações da Dandan de 04/12, não regra (ver [`mural.md`](./mural.md)).
