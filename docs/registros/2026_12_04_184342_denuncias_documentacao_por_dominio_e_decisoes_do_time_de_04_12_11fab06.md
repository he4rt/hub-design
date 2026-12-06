---
area: denuncias
tipo: Criação
orb: Squads
specs: [docs/denuncias-e-pedidos.md, docs/identidade-e-perfil.md, docs/squads.md, docs/staff.md]
commit_conferido: 11fab06d83a0905fb9589f22dd87f3b45638b57b
data_autoria: 2026-12-04T18:43:42-03:00
---

# Documentação por domínio e decisões do time de 04/12

## O que mudou

Reconstrução do commit [11fab06](https://github.com/he4rt/hub-design/commit/11fab06d83a0905fb9589f22dd87f3b45638b57b).
O diff original abaixo preserva integralmente as inclusões, remoções, limites, exemplos e notas das specs desta orb nesse commit.
O timestamp do nome é a data de autoria do Git (`%aI`/`%ad`) convertida para Brasília (`America/Sao_Paulo`), não a data desta reconstrução nem a do merge.

## Por quê

Preservar a sequência verificável da documentação anterior ao modelo de registros.
O título reproduz a mensagem original; este registro não atribui nova aprovação a uma regra histórica.
Regras substituídas ou hipóteses do diff são histórico, não contrato atual. O estado vigente está nas specs.

## Specs atualizadas

- `docs/denuncias-e-pedidos.md`
- `docs/identidade-e-perfil.md`
- `docs/squads.md`
- `docs/staff.md`

## Alteração original preservada

````diff
diff --git a/docs/denuncias-e-pedidos.md b/docs/denuncias-e-pedidos.md
new file mode 100644
index 0000000..3172b6c
--- /dev/null
+++ b/docs/denuncias-e-pedidos.md
@@ -0,0 +1,198 @@
+# Denúncias e pedidos
+
+Regras do canal de denúncias e da fila de **Pedidos** da staff (`/admin/squads/requests`). A fila existe no
+código, em `src/modules/panel-admin/features/squads/squads/requests` e em `staffRequests`
+(`src/mocks/squads.ts`). O **canal de denúncias** só está decidido: não tem tela, tabela nem ação.
+
+Este documento separa os dois com clareza:
+
+- **Pedidos** é o que o código faz hoje.
+- **Canal de denúncias** é **Decidido em 04/12, ainda não implementado**.
+
+Os pedidos de squads (encerramento, extensão, alocar capitão) estão também em [`squads.md`](./squads.md).
+A moderação manual do Feed está em [`feed.md`](./feed.md). A denúncia no Showcase é proposta em
+[`showcase.md`](./showcase.md).
+
+## Resumo
+
+- **Pedidos** é uma fila única das decisões que esperam a staff, as pendentes e as mais antigas
+  primeiro, cada uma com tipo, squad, projeto, quem pediu, prazo, estado e decisão.
+- Hoje os tipos são três: encerramento do projeto, extensão de prazo (a terceira) e alocar capitão.
+- O prazo da staff é de 3 dias, ajustável na tela de Regras dos squads. Passado o prazo, a linha mostra
+  "Venceu em [data]". Nada é decidido sozinho.
+- O membro não envia pedido nenhum à staff por essa fila. Quem pede é o capitão, por ações de squad.
+- O **canal de denúncias** foi decidido em 04/12 e não existe no código: quem vê, prazos e o que cada
+  parte recebe.
+- A denúncia é anônima para a pessoa denunciada. A staff sabe quem denunciou. O capitão nunca vê.
+
+## Decisões
+
+| Tema | Decisão | Origem |
+| --- | --- | --- |
+| Fila única | As decisões que esperam a staff ficam numa fila, **Pedidos**, as mais antigas primeiro | `squads.md`; código |
+| Prazo da staff | 3 dias, ajustável na tela de Regras dos squads (`staff_request_days`). Passado o prazo, a linha mostra "Venceu em" | Código; decidido em 04/12 (o número e a configuração) |
+| Prazo sem resposta | Nada é aprovado sozinho. O pedido fica em destaque na fila, com alerta | Decidido em 04/12 (para a revisão do projeto). Ainda não implementado como alerta próprio |
+| Revisão do projeto do capitão | O capitão cria o projeto como rascunho. A staff aprova com um checklist antes de abrir as candidaturas. O projeto criado pela staff não passa por revisão | Decidido em 04/12. Ainda não implementado |
+| Encerrar o projeto | O capitão pede. A staff confere ou devolve dizendo o que falta. Sai a regra de "pedir de novo em 7 dias" | Decidido em 04/12. Ainda não implementado: o código ainda recusa com motivo e exige 7 dias |
+| Canal de denúncias | Grupo pequeno designado da staff (2 ou 3 pessoas) | Decidido em 04/12. Sem tela |
+| Quem não vê | O capitão nunca vê as denúncias | Decidido em 04/12. Sem tela |
+| Primeira resposta | "Recebemos e estamos olhando" em até 3 dias. A decisão final não tem prazo fixo | Decidido em 04/12. Sem tela |
+| Anonimato | Anônima para a pessoa denunciada. A staff sabe quem denunciou. A denúncia precisa de provas | Decidido em 04/12. Sem tela |
+| O que a pessoa denunciada recebe | A decisão, os fatos e a chance de recorrer, sem prova que identifique quem denunciou | Decidido em 04/12. Sem tela |
+| O que quem denunciou recebe | O status e se houve medida ou não, sem detalhe da medida | Decidido em 04/12. Sem tela |
+| Remoção no Feed | A staff remove publicação ou comentário sempre com motivo. Hoje isso não nasce de denúncia | PRODUCT.md; código (`feed.md`) |
+
+## Regras
+
+### Pedidos: a fila
+
+| Tipo | Rótulo | Quem pede | O que a staff faz |
+| --- | --- | --- | --- |
+| `project-end` | Encerramento do projeto | O capitão, com motivo | **Decidir**: aprova (o projeto encerra) ou recusa com motivo |
+| `project-extension` | Extensão do prazo | O capitão, na terceira extensão | **Decidir**: aprova (soma as semanas) ou recusa com motivo |
+| `captain-allocation` | Alocar capitão | Nasce de um convite recusado | **Alocar capitão**: leva a `/admin/squads/:squad#captain` |
+
+- A fila é uma visão (`staffRequests`) sobre a tabela de cada tipo. Cada tipo guarda as próprias regras.
+- Só entra extensão que passa da conta do capitão. As duas primeiras (regra `extensions_without_staff`)
+  ele faz sozinho e não chegam à fila.
+- **Alocar capitão** se resolve sozinho quando a staff convida outra pessoa para o mesmo squad. O estado
+  vira "Resolvido", com a decisão "Convite para [nome]".
+- Cada linha mostra: tipo, squad (link), projeto, pedido por, prazo, estado e decisão.
+- O prazo conta da data do pedido, pela regra em vigor naquele dia. Pendente: "Até [data]". Vencido, em
+  aviso: "Venceu em [data]".
+- Estados: Pendente, Aprovado, Recusado e Resolvido (chip `staff-request`).
+- Abas, na URL como `?estado=`: Pendentes (com o número) e Decididos. O item do menu mostra quantos
+  esperam.
+- Recusar pede motivo de ao menos 10 caracteres. O capitão o lê.
+- Aprovar o encerramento fecha o projeto e encerra as candidaturas abertas sem decisão. Cada pessoa
+  é avisada.
+- O capitão é avisado da decisão (`request-decided`). Ver [`notificacoes-e-ajuda.md`](./notificacoes-e-ajuda.md).
+- A contestação da validação entrará na fila quando tiver tela. A regra `contestation_days` existe
+  desligada.
+
+### Canal de denúncias (Decidido em 04/12, ainda não implementado)
+
+- Quem vê: um grupo pequeno designado da staff, de duas ou três pessoas. O capitão nunca vê.
+- A primeira resposta ("recebemos e estamos olhando") sai em até 3 dias. A decisão final não tem prazo
+  fixo.
+- A denúncia é anônima para a pessoa denunciada. A staff sabe quem denunciou. A denúncia precisa de
+  provas.
+- A pessoa denunciada recebe a decisão, os fatos e a chance de recorrer. Não recebe prova que
+  identifique quem denunciou.
+- Quem denunciou recebe o status e se houve medida ou não, sem o detalhe da medida.
+
+O que existe hoje, e não é esse canal:
+
+- Remoção manual pela staff de publicação e comentário do Feed, com motivo (`feed.md`). Parte da staff,
+  não de uma denúncia.
+- O Showcase manda o que escapa do aviso "para denúncia ou para a staff", mas não tem botão nem fila
+  (`showcase.md`, M1, proposta).
+
+## Rotas e ações
+
+| Rota | Tela | Arquivo |
+| --- | --- | --- |
+| `/admin/squads/requests` | Pedidos. Aceita `?estado=decididos` | `panel-admin/features/squads/squads/requests/pages/index.tsx` |
+| `/admin/squads/:squad` | Squad, onde a staff aloca o capitão | `panel-admin/features/squads/squads/pages/show.tsx` |
+| `/admin/squads/rules` | Regras dos squads, onde mora o prazo da staff | `panel-admin/features/squads/rules` |
+
+| Ação mockada | Função | Quem | Checagens (na ação) |
+| --- | --- | --- | --- |
+| `panel-app.squads.projects.end-requests.store` | `requestProjectEnd` | Capitão | É o capitão do squad; sem pedido aberto e fora da espera após recusa; motivo de 10 ou mais caracteres; escolhe se o repositório é arquivado |
+| `panel-admin.squads.projects.end-requests.update` | `decideProjectEnd` | Staff | Só a staff; pedido pendente; projeto ativo; motivo de 10 ou mais caracteres para recusar |
+| `panel-app.squads.projects.extensions.store` | `extendProject` | Capitão | É o capitão; de 1 a 4 semanas; motivo de 10 ou mais caracteres; a terceira vira pedido |
+| `panel-admin.squads.projects.extensions.update` | `decideProjectExtension` | Staff | Só a staff; pedido pendente; projeto ativo; motivo de 10 ou mais caracteres para recusar |
+| `panel-admin.squads.captain.update` | `changeCaptain` | Staff | Só a staff; convida a pessoa (com motivo), o que resolve "Alocar capitão" |
+
+As ações do `panel-admin` exigem a sessão de admin da staff, e a API confere que o primeiro parâmetro
+(`actorId`) é o usuário logado. O canal de denúncias não tem ação mockada.
+
+## Quem vê o quê
+
+| | Visitante | Membro | Capitão | Staff |
+| --- | --- | --- | --- | --- |
+| Fila de Pedidos | Não | Não | Não | Sim, todos |
+| Pedido de encerramento ou extensão | Não | Não | Só os do projeto que ele conduz | Sim |
+| Convite de capitão | Não | Só o dele | Só o dele | Sim |
+| Motivo da recusa de um pedido | Não | Não | Sim, nos pedidos dele | Sim |
+| Denúncia (decidido) | Não | Quem denunciou vê o status e se houve medida | Nunca | Só o grupo designado |
+| Quem denunciou (decidido) | Não | Não | Não | Sim, o grupo designado |
+
+## Estados e erros esperados
+
+| Situação | O que acontece |
+| --- | --- |
+| Nenhum pedido pendente | "Nenhum pedido esperando a staff." |
+| Nenhum pedido decidido | "Nenhum pedido decidido ainda." |
+| Pedido já decidido | "Este pedido já foi decidido." |
+| Projeto não ativo | "O projeto não está ativo." |
+| Recusa curta | "Diga ao capitão o motivo da recusa, com ao menos 10 caracteres." |
+| Alguém sem ser staff decide | "Só a staff faz isso." |
+| Pedido vencido | A linha mostra "Venceu em [data]" em aviso. Continua pendente |
+| Capitão pede o encerramento fora do que cabe | A mensagem do bloqueio (pedido aberto ou espera depois de recusa) |
+| Capitão faz a terceira extensão | O pedido vai à fila e a tela diz que depende da staff |
+
+Um botão que dispara ação fica desabilitado enquanto ela roda.
+
+## Eventos de métrica
+
+Pedidos grava estes eventos, de `src/mocks/analytics.ts`. Nenhum deles está no `PRODUCT_METRICS.md`.
+
+| Evento | Quando dispara |
+| --- | --- |
+| `squad_project_end_requested` | O capitão pede o encerramento |
+| `squad_project_end_approved` | A staff aprova o encerramento |
+| `squad_project_end_refused` | A staff recusa o encerramento |
+| `squad_project_closed` | O projeto fecha, com `by: request` ou `by: staff` |
+| `squad_project_extended` | O capitão estende o prazo, com `staff` dizendo se foi à fila |
+| `squad_project_extension_decided` | A staff decide uma extensão, com a decisão |
+| `squad_captain_invited` | A staff convida alguém para capitão |
+
+O canal de denúncias não tem evento. O `showcase.md` propõe `showcase_report_created` e
+`showcase_moderation_applied`, que não existem no código.
+
+## Ações de debug
+
+| Página | Ações |
+| --- | --- |
+| Pedidos | Capitão pede o encerramento (vencido há 2 dias); pedidos em todos os projetos ativos; preencher motivo da recusa; recusa curta (erro esperado); capitão pede a terceira extensão; convidado recusa ser capitão do Bot do Discord; esvaziar os pedidos |
+
+## Ainda não implementado
+
+- **Canal de denúncias.** Decidido em 04/12. Não há botão de denunciar, tela da staff, tabela, grupo
+  designado, aviso a quem denunciou, aviso à pessoa denunciada nem recurso.
+- **Revisão do projeto do capitão.** Decidido em 04/12: rascunho, checklist e prazo de 3 dias. Não
+  existe esse tipo de pedido. Hoje o capitão cria o projeto sem conferência da staff (`squads.md`).
+- **Alerta de pedido sem resposta.** Decidido em 04/12 para a revisão do projeto: destaque na fila, com
+  alerta. Hoje todo pedido vencido só mostra "Venceu em".
+- **Encerrar o projeto pela conferência da staff.** Decidido em 04/12: a staff confere ou devolve
+  dizendo o que falta, e sai o "pedir de novo em 7 dias". O código ainda recusa com motivo e usa a
+  regra `end_request_retry_days` (7).
+- **Contestação na fila.** Entra quando tiver tela.
+
+## Em aberto
+
+Do time, sem decisão:
+
+- **Quem entra no grupo designado**, como a pessoa é escolhida e se muda. O time disse "2 ou 3".
+- **Onde a denúncia aparece.** Se numa aba de Pedidos ou numa tela à parte. O time decidiu quem vê,
+  mas não onde.
+- **Como se denuncia**: o motivo, o que conta como prova, o tamanho do texto e o que se denuncia
+  (conteúdo, pessoa ou os dois). O `showcase.md` propõe cinco motivos para o Showcase, sem aprovação.
+- **Recurso.** Falta dizer quem analisa o recurso da pessoa denunciada e em quanto tempo.
+- **"Ainda com dúvida?".** Ideia da Dandan de 04/12, não é regra: a central de ajuda terminaria
+  mandando para a fila de Pedidos. Hoje o membro não tem como mandar pergunta à fila. Ver
+  [`notificacoes-e-ajuda.md`](./notificacoes-e-ajuda.md).
+- **Prazo de 3 dias das denúncias.** Se é a mesma regra "Prazo da staff" de Pedidos ou outra.
+- **Sem resposta no prazo da revisão do projeto.** A regra diz que o pedido fica em destaque, e o
+  capitão fica sem saber o que esperar.
+- **O projeto descartado.** O estado "descartado" contradiz "o projeto só encerra concluído". Falta a
+  Dandan confirmar (`squads.md`).
+- **Moderação além do Feed.** O código só tem remoção manual do Feed. Showcase e Fórum não têm.
+
+Do código:
+
+- **A fila mistura só pedidos de squad.** O nome "Pedidos" fica no menu de Squads. Um tipo que não é
+  de squad não tem lugar claro.
+- **O prazo vencido não muda nada** além do aviso na linha.
+- **Os eventos acima não estão no `PRODUCT_METRICS.md`.**
diff --git a/docs/identidade-e-perfil.md b/docs/identidade-e-perfil.md
new file mode 100644
index 0000000..75672d6
--- /dev/null
+++ b/docs/identidade-e-perfil.md
@@ -0,0 +1,419 @@
+# Identidade e perfil
+
+Spec do domínio "Identidade e trajetória" do `PRODUCT.md`: cadastro, login, onboarding, perfil, trajetória
+e perfil público. É o "documento complementar de identidade" que o `PRODUCT.md` cita. A Matriz e as
+competências estão em [`competencias.md`](./competencias.md), o que cada dado mostra a quem está em
+[`privacidade.md`](./privacidade.md), as integrações em [`integracoes.md`](./integracoes.md) e o painel da
+staff em [`staff.md`](./staff.md).
+
+Conferido no código em 04/12/2026. Toda URL, ação e evento abaixo é do protótipo mockado e vale para o
+port no Laravel.
+
+**Decisões de 04/12/2026.** O time de produto fechou regras em 04/12 (Daniel e Renan não responderam).
+Este documento as incorpora assim:
+
+- **Decidido** vira regra.
+- Onde o código ainda não faz o que o time decidiu, a regra leva a marca **Decidido em 04/12, ainda não
+  implementado**, com o que o código faz hoje. Sem a marca, o código já faz.
+- Proposta e o que não foi decidido ficam em [Em aberto](#em-aberto) e não valem como regra.
+
+## Resumo
+
+- A conta vem de login social (Discord, GitHub, Google) ou de cadastro com e-mail e senha. A identidade é
+  única e compartilhada com a Basement e o Job Finder. No protótipo, a conta mora na tabela `users` do
+  Hub e a origem (`hub`, `basement`, `job-finder`) é só um campo.
+- O cadastro é a partir de 18 anos. Quem informa menos não ganha conta, e nada do que digitou é guardado.
+- Depois do cadastro vêm as perguntas do perfil (onboarding): GitHub, objetivo, áreas, ponto de partida
+  e linguagens. Hoje o GitHub é obrigatório para todos; o time decidiu que só será exigido para squad,
+  candidatura e validação.
+- Todo perfil nasce privado. O membro publica o perfil, e só então qualquer pessoa com o link o lê, em
+  `/members/:username`.
+- A trajetória tem cinco tipos de registro. Cada registro tem a própria visibilidade: privado,
+  comunidade ou público.
+- Conquistas e jornada são calculadas pela plataforma a partir de fatos. O membro não as edita.
+
+## Decisões
+
+| Tema | Decisão | Origem |
+| --- | --- | --- |
+| Idade mínima | 18 anos, conferida no cadastro. Abaixo disso, não cria conta e não guarda nada | Código; `PRODUCT.md` (LGPD, menores) |
+| Termos e aviso de coleta | Um só aceite no cadastro, com os dois textos linkados | Código |
+| GitHub | Só é exigido para entrar em squad, se candidatar e pedir validação. Para entrar no Hub e usar Feed e Mural, não. Decidido em 04/12, ainda não implementado: o onboarding só termina com o GitHub vinculado | Time de produto, 04/12 (consenso) |
+| Perfil | Nasce privado. O membro publica | Código; `PRODUCT.md` ("O membro controla a vitrine") |
+| Visibilidade dos registros | Três níveis por registro: privado, comunidade (membros logados) e público. O formulário começa em privado | Código |
+| Projeto de squad no perfil | A participação em squad faz parte da trajetória e não sai do perfil. Sai a opção de esconder. Quem não quer aparecer deixa o perfil não publicado (aparece como "Um membro"). Decidido em 04/12, ainda não implementado: o código tem o interruptor em Configurações › Trajetória | Time de produto, 04/12 (7K, Amanda, Dandan) |
+| "Aberta a oportunidades" | O selo público fica fora do MVP e será decidido depois. Hoje só a staff vê a opção, e ela não aparece no perfil | Time de produto, 04/12 (7K) |
+| Conquistas de recusa | "Segunda tentativa" e "Voltei mais forte" não existem. O Hub não cria conquista ligada a uma recusa. Já saíram do código | Time de produto, 04/12 (maioria) |
+| Enquete mensal do objetivo | Substitui a pergunta obrigatória "quanto isso aproximou você do objetivo" no Feed. A resposta é só da pessoa e a staff vê só números agregados. Decidido em 04/12, ainda não implementado: não existe no código; depende do Feed e da Matriz | Time de produto, 04/12 (consenso) |
+| O que a plataforma apura | Métricas, progresso, validações e conquistas não se editam à mão | `PRODUCT.md` |
+| Conquista e acesso | Conquista e XP são reconhecimento. Nada libera acesso | `PRODUCT.md`; `docs/achievements/spec.md` |
+
+## Cadastro
+
+Rota `/app/register`. Quem já tem sessão vai para o app, ou para o onboarding se ele não terminou.
+
+Campos: nome, usuário, e-mail, senha, data de nascimento e um aceite ("Li e aceito os termos de uso e o
+aviso de coleta de dados").
+
+| Campo | Regra | Mensagem quando falha |
+| --- | --- | --- |
+| Data de nascimento | Obrigatória, entre 0 e 120 anos | "Informe sua data de nascimento." |
+| Idade | 18 anos ou mais, contados na data de hoje | "O He4rt Hub está disponível a partir dos 18 anos." (no campo da data) |
+| Nome | Ao menos 2 caracteres depois de aparar | "Informe seu nome." |
+| E-mail | Formato válido; não pode ter conta | "Informe um e-mail válido." / "Este e-mail já tem conta. Entre com ela." |
+| Usuário | 3 a 30 letras minúsculas, números ou hífens; sem hífen nas pontas; único | "O usuário tem de 3 a 30 letras minúsculas, números ou hífens." / "Este usuário já está em uso. Escolha outro." |
+| Senha | Ao menos 8 caracteres. Não é pedida quando o cadastro vem de um login social | "A senha precisa ter ao menos 8 caracteres." |
+| Aceite | Obrigatório | "Para criar a conta, leia e aceite os termos de uso e o aviso de coleta de dados." |
+
+- O usuário começa igual ao nome, em minúsculas e com hífens, até a pessoa digitar outro. Ele vira o link
+  do perfil (`/members/<usuário>`). O código não tem tela para trocá-lo depois.
+- O e-mail é guardado em minúsculas. A senha é guardada com bcrypt.
+- Com um login social à espera (e-mail novo), o nome vem do provedor, o e-mail é o do provedor e não há
+  senha. O provedor vincula-se à conta criada. Se ele confirmou o e-mail, a conta nasce com o e-mail
+  confirmado. "Usar outro jeito" descarta a identidade que esperava.
+- Menor de 18: a conta não é criada, a identidade social que esperava é descartada, e o evento
+  `signup_blocked_underage` sai sem nome, e-mail ou data. A tela apaga o que a pessoa digitou.
+- Depois de criada, a sessão abre e a pessoa segue para o onboarding. O evento é `account_created`.
+- A data de nascimento nunca é pública (ver [`privacidade.md`](./privacidade.md)).
+
+## Login
+
+Rota `/app/login`. Parâmetro `redirect` volta a pessoa à tela de onde ela veio. Quem já tem sessão vai
+para o app, ou para o onboarding se ele não terminou.
+
+- **E-mail e senha.** Vale para conta criada no Hub, na Basement ou no Job Finder: a identidade é
+  compartilhada. Erro único e genérico: "E-mail ou senha inválidos."
+- **Login social.** Discord, GitHub e Google, nas telas de entrar e de cadastrar. O resultado depende do
+  e-mail que o provedor devolve:
+
+| Caso | O que acontece |
+| --- | --- |
+| E-mail de uma conta, confirmado pelo provedor | Vincula o provedor e entra. Se a conta ainda não tinha o e-mail confirmado, passa a ter |
+| E-mail de uma conta, não confirmado pelo provedor | Nada é vinculado. A pessoa entra com a senha da conta, e aí o provedor é vinculado |
+| E-mail sem conta | A identidade espera na sessão e a pessoa vai ao formulário de cadastro |
+
+- Cada guard tem sessão e cookie próprios: `web` (`hub_session`) para `/app` e `admin`
+  (`hub_admin_session`) para `/admin`. Entrar em um nunca entra no outro. O cookie é `HttpOnly` e
+  `SameSite=Lax`, e a sessão expira depois de 14 dias sem uso.
+- **Esqueci a senha** (`/app/forgot-password`): manda um link por e-mail se a conta existe. A resposta é a
+  mesma com ou sem conta, para a tela não revelar quem tem cadastro. O link vale 60 minutos e só pode ser
+  usado uma vez (`/app/reset-password/:token`). A nova senha tem ao menos 8 caracteres e confirmação.
+  Redefinir a senha encerra as sessões `web` da pessoa e não toca na sessão da staff.
+- **Confirmação de e-mail.** A ação `sendEmailVerification` e a rota `/api/auth/email/verify` existem e
+  funcionam (o link vale 60 minutos, uso único; o GET só mostra o botão e o POST confirma). Nenhuma tela
+  chama a ação, então hoje a confirmação só vem de um provedor social que confirmou o e-mail. Trocar o
+  e-mail em Configurações limpa a confirmação.
+- **Sair** encerra a sessão `web`.
+
+## Onboarding
+
+Rota `/app/onboarding`, uma pergunta por tela, com "Pergunta N de 5". Abre na primeira pergunta ainda sem
+resposta. Quem criou a conta na Basement ou no Job Finder vê "Sua conta He4rt foi criada na Basement. Faltam
+só algumas perguntas para o Hub." e começa onde parou.
+
+| # | Pergunta | Opções | Obrigatória |
+| --- | --- | --- | --- |
+| 1 | Vincule o seu GitHub | Vínculo pelo GitHub (OAuth) | Sim, hoje |
+| 2 | O que você quer agora? | Aprender; Conseguir trabalho; Evoluir onde estou | Sim |
+| 3 | Quais áreas te interessam? | Front-end, Back-end, Full-stack, Mobile, QA, DevOps, Dados/IA, Cybersec; ao menos uma | Sim |
+| 4 | Qual é o seu ponto de partida? | Estou começando; Júnior; Pleno; Sênior | Sim |
+| 5 | Quais linguagens te interessam? | Até 5, de uma lista fixa de 23 | Não: tem "Pular" |
+
+- Só se avança depois de responder as anteriores: "Responda às etapas anteriores antes de continuar."
+- A última resposta (ou o "Pular" das linguagens) termina o onboarding (`onboardedAt`) e dispara
+  `onboarding_completed`. Antes, `onboarding_started` e `onboarding_step_completed` ou `onboarding_skipped`.
+- No fim, se a staff cadastrou o convite do WhatsApp, aparece uma linha opcional com o link.
+- O ponto de partida não aparece no perfil público. O texto da tela promete que o capitão o vê ao analisar
+  uma candidatura, mas a API não manda o campo a outras contas (ver [Em aberto](#em-aberto)).
+- O objetivo pode ser mudado depois em Configurações.
+- O app só abre com o onboarding terminado **e** o GitHub vinculado. Quem desvincula o GitHub volta para a
+  primeira pergunta.
+- Ao vincular o GitHub, o Hub deixa uma sugestão de áreas e linguagens para a pessoa adicionar ao perfil ou
+  descartar (em Contas vinculadas). A sugestão é fixa no protótipo (ver [`integracoes.md`](./integracoes.md)).
+
+## Idade mínima
+
+- O cadastro confere a idade: 18 anos ou mais. É a única conferência.
+- O login de uma conta já existente (e-mail e senha, ou provedor social com e-mail de uma conta) não
+  confere a idade, inclusive nas contas vindas da Basement e do Job Finder. Ver [Em aberto](#em-aberto).
+- Os termos e o aviso de coleta dizem a mesma coisa: abaixo de 18 a conta não é criada e nenhum dado é
+  guardado.
+
+## Termos e aviso de coleta
+
+- `/app/terms`: termos de uso. O texto é o modelo aprovado pela staff, com os pontos de 02/12/2026
+  decididos, e ainda precisa de revisão jurídica antes de ir ao ar.
+- `/app/usage-data`: aviso de coleta de dados de uso (PostHog e Clarity, dados mascarados).
+- O aceite é um só, no cadastro, e grava `termsAcceptedAt` e `usageNoticeAcceptedAt`.
+- O aceite do Showcase (diretrizes) e o do código de conduta (primeira candidatura a um squad) são pedidos
+  uma vez, no momento da ação. Estão em [`showcase.md`](./showcase.md) e [`squads.md`](./squads.md).
+- Pedidos de acesso, correção ou exclusão de dados vão pelo e-mail da He4rt, com resposta em até 15 dias
+  (texto dos termos). Não há tela para isso.
+
+## Perfil
+
+Rota `/app/settings/profile`, em quatro abas: **Perfil**, **Trajetória**, **Publicação** e **Notificações**
+(as do Mural, ver [`mural.md`](./mural.md)). A aba abre pelo parâmetro `?aba=`.
+
+### Aba Perfil
+
+- **Sobre você:** foto, Sobre (texto de até 5.000 caracteres), cidade (lista de municípios), situação
+  (Trabalhando, Procurando trabalho, Estudando), "Aberto a oportunidades", idiomas falados com nível
+  (Básico, Intermediário, Avançado, Fluente, Nativo), áreas, linguagens (até 5), ponto de partida,
+  objetivo e link do portfólio (`https://`).
+- **Contas vinculadas:** GitHub, Discord, Google e LinkedIn. "Desconectar" some quando a conta é o único
+  login (aparece "Único login"). Validador ativo não desconecta GitHub nem LinkedIn.
+- **Conta:** nome e e-mail. O e-mail não pode estar em uso por outra conta. O nome passa pela moderação
+  automática.
+- A cobertura do perfil (completude) é calculada pela plataforma a cada gravação e o membro não a edita:
+
+| Campo | Pontos | Campo | Pontos |
+| --- | --- | --- | --- |
+| Áreas | 15 | Cidade | 10 |
+| Linguagens | 10 | Situação | 10 |
+| GitHub vinculado | 10 | LinkedIn vinculado | 8 |
+| Ponto de partida | 10 | Portfólio | 7 |
+| Sobre | 10 | Foto | 10 |
+
+  Nome, e-mail, usuário, data de nascimento e objetivo não contam. Ao chegar a 100% pela primeira vez
+  dispara `profile_completed`. O cartão "Complete seu perfil" lista o que falta e some quando nada falta.
+  A completude nunca decide quem vê o perfil.
+
+### Aba Publicação
+
+- O interruptor "Publicar meu perfil" liga e desliga o perfil público. Mostra o link `/members/<usuário>`
+  e "Copiar link".
+- Desligado: quem abre o link vê só "Este perfil é privado". Ligado: "Qualquer pessoa com o link vê seu
+  perfil. Ponto de partida e data de nascimento nunca aparecem."
+- Eventos: `profile_published` e `profile_unpublished`.
+- Validador ativo não despublica o perfil: o nome dele nas validações leva ao perfil. Para despublicar, ele
+  pausa ou sai do time de validadores. A mensagem é a de `VALIDATOR_LOCK`.
+
+## Trajetória
+
+A trajetória é o registro de evolução do membro. São cinco tipos, do mais fraco ao mais forte como
+prova (o perfil desenha um marcador diferente para cada um):
+
+| Tipo | De onde vem | Quem escreve |
+| --- | --- | --- |
+| Competência declarada | Coleção `knowledge` ("Competências") | O membro |
+| Curso ou certificação (aprendizagem registrada) | Coleção `learnings` (cursos e certificações) e `articles` (artigos no dev.to); cursos concluídos na Basement entram com origem "Basement" | O membro; a Basement |
+| Experiência registrada | Coleção `experiences` | O membro |
+| Competência demonstrada | Entrega aceita num squad, e `evidences` (commit, PR ou repositório de um projeto He4rt) | O Hub confere. O membro não adiciona evidência à mão |
+| Competência validada | Validação registrada e publicada pelo membro | O validador |
+
+Regras das coleções (Configurações › Trajetória):
+
+- Cada registro tem a visibilidade **Privado**, **Comunidade** ou **Público**. O formulário começa em
+  Privado. Mudar a visibilidade guarda a versão anterior.
+- Datas em `AAAA-MM-DD`, nunca no futuro. Experiência: o término não pode ser anterior ao início.
+- Limites de texto: competência 100 caracteres; título 160; organização 160; atuação 120; descrição,
+  resumo e contexto 2.000. O texto passa pela moderação automática.
+- Artigo: só link `https://dev.to/<autor>/<artigo>`. Certificado: link `https://` opcional.
+- Registro vindo da Basement ou de um projeto de squad não muda de conteúdo e não é removido; muda só a
+  visibilidade. Um curso ligado a uma publicação do Feed também não é removido.
+- Evidência técnica não é criada pelo membro: "Evidência técnica vem das suas entregas nos squads. Projeto
+  de fora vai para o Showcase."
+- Editar ou excluir guarda o conteúdo anterior em "Histórico da trajetória". O histórico é privado: só o
+  dono e a staff o leem. Uma correção nunca apaga o anterior.
+- Participação em squad e validação não são coleções do membro. A participação entra no perfil por padrão
+  e hoje o membro pode esconder cada uma (card "Squads"); o histórico do squad não muda. A validação só
+  entra quando o membro a publica.
+- Eventos: `trajectory_record_added`, `trajectory_record_updated`, `trajectory_record_deleted`.
+
+## Perfil público
+
+Rota `/members/:username` (módulo `landing`). O link antigo `/app/members/:username` redireciona.
+
+- Lê a identidade do usuário (nome, foto, Sobre, áreas, linguagens, idiomas, cidade, links) e os registros
+  da trajetória. Só existe para quem terminou o onboarding. Outro usuário: "não encontrado".
+- Perfil não publicado: o dono vê o perfil com um aviso e o botão "Publicar meu perfil"; os outros veem
+  "Este perfil é privado. O membro ainda não publicou o perfil."
+- Cabeçalho: foto, nome, uma linha (a experiência atual ou as áreas), GitHub, LinkedIn, portfólio, UF e
+  "membro desde". O dono troca a foto e a capa ali mesmo. O selo de validador aparece com cargo e empresa.
+- Abas (`?aba=`): Visão geral (Sobre e, ao lado, resumo, jornada e conquistas), Trajetória, Validações,
+  Publicações e Showcase. Os links antigos de Atividade e Fórum levam ao Showcase, e o de Salvos leva o
+  dono a `/app/saved`.
+- A **Trajetória** é a linha do tempo (`git log --graph`): o membro é a linha principal, cada passagem por
+  squad é um ramo, e as validações publicadas dividem um ramo. Entram só os registros que a visibilidade
+  deixa o leitor ver, as participações em squad não escondidas e as validações publicadas.
+- **Validações**: só as publicadas, inteiras, com a versão mais recente de cada uma.
+- **Publicações** e **Showcase**: só o que o autor escolheu mostrar no perfil.
+- **Ver como:** o dono escolhe ler o próprio perfil como "Você", "Comunidade" (`?ver=membro`) ou "Público"
+  (`?ver=visitante`). O recorte é o mesmo que o leitor teria, e o aviso do dono lista o que falta
+  preencher.
+
+| O leitor | Registros que vê |
+| --- | --- |
+| Dono | Todos, inclusive privados |
+| Membro logado | Comunidade e público |
+| Visitante (sem login) | Só público |
+
+## Conquistas e jornada
+
+Resumo. O catálogo, as regras de apuração e a visibilidade estão em [`achievements/`](./achievements/spec.md).
+
+- **Jornada:** cinco estágios por evidência, que nunca caem: Membro (concluiu o onboarding), Preparado
+  (teste de entrada aprovado), Praticante (entrou num squad), Com entrega (primeira entrega aceita) e
+  Validado (primeira validação registrada). Não é senioridade. **Contribuidor** é um selo paralelo de quem
+  foi capitão, validador ou revisor do teste.
+- O dono lê o estágio que alcançou. Os outros leem o mais alto que está **publicado**: contam só squads
+  não escondidos e validações publicadas.
+- **Conquistas:** marcos apurados pela plataforma, sem pedido do membro. Seguem a origem: aparecem sozinhas
+  quando o registro de origem é visível e somem quando ele é escondido. As que dependem de um registro
+  privado aparecem só para o dono, marcadas.
+- Nada de contagem pública, ranking, raridade nem XP de outra pessoa.
+- O catálogo tem 84 conquistas (as de número 36 e 40 saíram em 03/12). O código só apura as que têm regra.
+  Ver [Ainda não implementado](#ainda-não-implementado).
+
+## Rotas e ações
+
+### Telas
+
+| Rota | O que é | Quem acessa |
+| --- | --- | --- |
+| `/app/login` | Entrar | Visitante |
+| `/app/register` | Criar conta | Visitante |
+| `/app/forgot-password`, `/app/reset-password/:token` | Recuperar senha | Visitante |
+| `/app/onboarding` | Perguntas do perfil | Conta sem onboarding ou sem GitHub |
+| `/app/terms`, `/app/usage-data` | Termos e aviso de coleta | Todos |
+| `/app/settings/profile` | Perfil, trajetória, publicação | Membro |
+| `/members/:username` | Perfil público | Todos, conforme a publicação |
+
+### Ações
+
+| Ação (nome) | Função | Quem | Erro esperado |
+| --- | --- | --- | --- |
+| `panel-app.registration.store` | `register` | Visitante | Os da tabela do cadastro |
+| `panel-app.session.store` | `login` | Visitante | "E-mail ou senha inválidos." |
+| `panel-app.social-session.store` | `socialLogin` | Visitante, vindo do provedor | Fora do debug a API recusa Discord e Google |
+| `panel-app.social-registration.destroy` | `cancelSocialSignUp` | Visitante | |
+| `panel-app.onboarding.update` | `answerOnboardingStep` | Dono da conta | "Escolha um objetivo.", "Escolha ao menos uma área.", "Escolha até 5 linguagens.", "Esta pergunta não pode ser pulada." |
+| `panel-app.session.destroy` | `logout` | Membro | |
+| `panel-app.password-reset-link.store` | `sendPasswordResetLink` | Visitante | "Informe um e-mail válido." |
+| `panel-app.new-password.store` | `resetPassword` | Quem tem o link | "As senhas não conferem.", "Este link expirou ou já foi usado. Peça um novo." |
+| `panel-app.email-verification-notification.store` | `sendEmailVerification` | Dono da conta | "Seu e-mail já está confirmado." Sem tela |
+| `panel-app.email-verification.store` | `verifyEmail` | Quem tem o link | "Este link expirou ou já foi usado. Peça um novo." |
+| `panel-app.settings.profile.update` | `updateProfile` | Dono | "O nome precisa ter ao menos 2 caracteres.", "Este e-mail já está em uso." |
+| `panel-app.settings.member-profile.update` | `updateMemberProfile` | Dono | Áreas, Sobre, foto, cidade, idiomas e portfólio inválidos |
+| `panel-app.settings.profile-publication.store` e `.destroy` | `setProfilePublished` | Dono | Mensagem do validador ativo ao despublicar |
+| `panel-app.settings.linked-accounts.store` e `.destroy` | `connectAccount`, `disconnectAccount` | Dono | "Este GitHub já está vinculado a outra conta.", "Esta é a única forma de entrar na sua conta. Vincule outra ou crie uma senha antes." |
+| `panel-app.settings.github-suggestion.update` e `.destroy` | `resolveGithubSuggestion` | Dono | "Não há sugestão do GitHub." |
+| `panel-app.settings.trajectory.store`, `.update`, `.destroy` | `saveTrajectoryRecord`, `deleteTrajectoryRecord` | Dono | Revise o campo; evidência recusada; registro de origem não editável |
+| `panel-app.settings.trajectory.visibility.update` | `setTrajectoryVisibility` | Dono | "Escolha quem pode ver o registro." |
+| `panel-app.settings.trajectory.squad-participations.update` | `setSquadParticipationShown` | Dono | "Esta participação não existe mais." |
+| `panel-app.members.cover.update`, `panel-app.members.photo.update` | `updateProfileCover`, `updateProfilePhoto` | Dono | "Não foi possível usar esta imagem. Tente outra." |
+
+A API confere quem age: o primeiro parâmetro `userId` tem de ser o usuário logado ("Esta ação é de
+outra conta."). Nenhuma ação do perfil aceita outro usuário.
+
+### Eventos de medição
+
+`account_created`, `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
+`onboarding_completed`, `account_linked`, `profile_completed`, `profile_published`,
+`profile_unpublished`, `signup_blocked_underage`, `trajectory_record_added`, `trajectory_record_updated`,
+`trajectory_record_deleted`, `profile_cover_updated`. O catálogo completo e o que dispara de fato está em
+[`metricas.md`](./metricas.md). Os eventos só gravam numa tabela local.
+
+## Quem vê o quê
+
+O quadro completo está em [`privacidade.md`](./privacidade.md). No perfil:
+
+| Dado | Dono | Membro logado | Visitante | Staff (painel) |
+| --- | --- | --- | --- | --- |
+| Nome, foto, usuário | Sim | Sim | Só se o perfil está publicado (squads mostram "Um membro") | Sim |
+| Sobre, áreas, linguagens, idiomas, cidade, portfólio, GitHub e LinkedIn | Sim | Se publicado | Se publicado | Sim |
+| Registro da trajetória | Todos | Comunidade e público | Público | Sim |
+| Ponto de partida, objetivo, situação | Sim | Não | Não | Sim |
+| "Aberto a oportunidades" | Sim | Não | Não | Sim |
+| E-mail e data de nascimento | Sim | Não | Não | Sim (a data não aparece em tela nenhuma) |
+| Histórico da trajetória | Sim | Não | Não | Sim |
+
+## Estados e erros esperados
+
+- **Cadastro:** menor de 18 (erro no campo da data, tela limpa); e-mail com conta; usuário em uso; sem
+  aceite; senha curta.
+- **Login:** senha errada; login social de e-mail não confirmado (pede a senha); login social de e-mail
+  novo (vai ao cadastro); Discord e Google fora do debug (a API recusa com "Autentique pelo próprio
+  provedor." ou "Vincule a conta pelo próprio provedor.").
+- **GitHub:** sem configuração, `/api/github/oauth/start` mostra "GitHub não configurado". GitHub sem
+  e-mail público ou verificado: "Seu GitHub não mostra um e-mail. Crie a conta com e-mail e senha e vincule
+  o GitHub nas perguntas do perfil." GitHub de outra conta: "Este GitHub já está vinculado a outra conta."
+- **Onboarding:** pergunta pulada fora da ordem; "Pular" em pergunta obrigatória.
+- **Perfil:** nada preenchido (cartão de completude); perfil privado; perfil sem trajetória ("ainda não
+  publicou registros na trajetória"); perfil inexistente; foto ou capa grande demais; Sobre acima de 5.000
+  caracteres.
+- **Recuperação de senha:** link expirado ou já usado.
+- **Carregando e vazio:** cada tela reserva o espaço da mensagem (`<FormMessage>`).
+
+## Ações de debug
+
+Cada tela registra as suas (Alt+D): preencher conta da Basement e do Job Finder no login; menor de 18,
+sem aceite, usuário em uso e e-mail já cadastrado no cadastro; vincular GitHub simulado e recomeçar as
+perguntas no onboarding; abrir cada aba, perfil completo, sem trajetória, privado, de validador e
+inexistente, e vários cenários de trajetória no perfil público. As ações que mudam o estado direto só
+funcionam com `HUB_DEBUG=1`.
+
+## Em aberto
+
+Não são regra. Cada item diz o que o código faz hoje.
+
+- **Idade no login.** O `PRODUCT.md` fala em proteção a menores e o cadastro bloqueia menores de 18. O
+  login de conta antiga, inclusive da Basement e do Job Finder, não confere a idade. O time ainda não
+  decidiu se o 18+ vale para essas contas e como conferir.
+- **Confirmação de e-mail sem tela.** A ação e a rota existem e nenhuma tela as chama. Falta decidir onde
+  a pessoa pede e confirma, e se o e-mail confirmado muda alguma regra (hoje só a conquista "e-mail
+  confirmado" lê o campo). `verifyEmail` também não dispara `email_verified`.
+- **Excluir conta.** O Hub não tem a opção de o membro excluir a própria conta; o pedido vai por e-mail. Os
+  termos dizem que, na exclusão, as contribuições nos squads ficam no log e as validações ficam sem o nome
+  do titular. O levantamento de lacunas de 04/12 registra uma decisão do Daniel de 02/12 com outro texto
+  (as validações somem para o membro e ficam no histórico de quem registrou). Os dois não batem. A
+  exclusão pela staff está em [`staff.md`](./staff.md).
+- **Termos novos.** Os termos dizem que o membro precisa aceitar uma nova versão para continuar. O código
+  só grava o aceite do cadastro e não tem versão nem novo aceite.
+- **"Um membro".** A decisão de 04/12 diz que quem não quer aparecer deixa o perfil não publicado e
+  "aparece como Um membro". Hoje só o visitante vê "Um membro" (nas páginas públicas de squad e projeto); o
+  membro logado vê o nome e a foto de quem não publicou. O time não disse se o membro logado também deve
+  ver "Um membro".
+- **"Aberta a oportunidades".** O interruptor que só a staff vê continua? A sugestão do time é manter como
+  está. Sem decisão.
+- **Completude e squad.** O cartão "Complete seu perfil" diz que Áreas, Linguagens, GitHub e Sobre são
+  "necessários para entrar em squad", e que Cidade, Situação, LinkedIn e Foto são "necessários para se
+  candidatar a vagas". Nenhuma ação confere isso: a candidatura confere teste de entrada, GitHub e código
+  de conduta. O texto pode prometer mais do que o produto exige.
+- **Senioridade.** O onboarding pergunta o ponto de partida (Estou começando a Sênior) e a Matriz pede
+  Júnior 1 a Sênior. O `PRODUCT.md` diz competências "sem senioridade geral". Ver
+  [`competencias.md`](./competencias.md).
+- **Ponto de partida para o capitão.** O onboarding e o Perfil dizem que o capitão vê o ponto de partida ao
+  analisar a candidatura. O estado que a API manda a outras contas zera o campo (`publicUser` em
+  `server/actions.ts`; o teste de acesso confere isso), então com a API o capitão não o vê. Falta decidir se
+  a API manda o campo ao capitão do projeto ou se o texto muda.
+- **Usuário.** O código não permite trocar o usuário, que é o link do perfil. Sem decisão sobre troca.
+- **Origem da conta.** O Hub guarda a origem como um campo. Sem decisão sobre quem é a fonte oficial
+  única da identidade quando a Basement e o Job Finder existirem. Ver [`integracoes.md`](./integracoes.md).
+- **XP.** O `PRODUCT_METRICS.md` tem uma tabela de XP. O código não calcula XP, e os estágios da jornada
+  trocaram os níveis. Se o XP aparece no perfil público é pergunta aberta da spec de conquistas.
+- **Participação em squad no perfil.** A decisão de 04/12 tira o interruptor. Falta dizer o que acontece
+  com quem já escondeu uma participação (hoje isso muda o estágio público da jornada).
+- **Modelo das conquistas no perfil.** A spec de conquistas guarda três modelos em teste; o perfil mostra a
+  caixa na coluna lateral. Sem escolha final.
+
+## Ainda não implementado
+
+- **GitHub opcional.** Decidido em 04/12, consenso: o GitHub só é exigido para squad, candidatura e
+  validação. O onboarding ainda só termina com o GitHub vinculado, e o app volta ao onboarding quem o
+  desvincula.
+- **Participação em squad sempre no perfil.** Decidido em 04/12: sai a opção de esconder. O código ainda
+  tem o interruptor (`panel-app.settings.trajectory.squad-participations.update`).
+- **Enquete mensal do objetivo.** Decidido em 04/12, consenso. Não existe tela, tabela nem evento. Depende
+  do Feed e da Matriz.
+- **Idade no login.** Ver Em aberto: o código só confere no cadastro.
+- **Confirmação de e-mail na interface.** Só a ação e a rota.
+- **Exclusão de conta pelo membro.**
+- **Nova versão dos termos com novo aceite.**
+- **Regra de apuração de 44 conquistas.** Das 84 do catálogo, 44 ainda não têm regra no código
+  (`src/mocks/achievements.ts`). Também não há concessão manual: a staff não tem tela para conceder
+  "Evento He4rt" nem "Da comunidade para a comunidade".
+- **XP.** Não existe cálculo nem exibição.
+- **Login real com Discord e Google.** Hoje simulados; fora do debug a API os recusa.
+- **Troca de usuário e de data de nascimento.**
diff --git a/docs/squads.md b/docs/squads.md
index be96571..3e1fdf8 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -7,6 +7,15 @@ Spec da etapa 2 do `PRODUCT.md` (Squads e validação), parte de squads. A valid
 Toda URL, ação e evento abaixo é proposta para o protótipo mockado e para o port no Laravel. Nada
 aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fake e por ações de debug.
 
+**Decisões de 04/12/2026.** O time de produto fechou um conjunto de regras em 04/12 (Daniel e Renan
+não responderam). Este documento as incorpora assim:
+
+- **Decidido** (ou **Decidido, por maioria**) vira regra. Na maioria, a nota diz quem discordou.
+- Onde o código ainda não faz o que o time decidiu, a regra leva a marca **Decidido em 04/12, ainda
+  não implementado**, com uma frase sobre o que o código faz hoje. Sem a marca, o código já faz.
+- Quando uma regra mudou, vem a regra nova e uma linha **Mudou em 04/12: antes era …**.
+- **Proposta** e o que está **em aberto** não são regra: ficam em "Em aberto", no fim.
+
 ## Resumo
 
 - O projeto nasce no Hub, com objetivo final e critérios de aceite. Um
@@ -16,11 +25,15 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
   para leitura. Pessoas, capitão, candidaturas, entregas aceitas e log ficam no Hub.
 - Para entrar num squad são duas camadas: o **teste de entrada** (um PR merged num repositório da
   He4rt, revisado por qualquer pessoa da staff) e a **candidatura**, que o capitão aceita ou recusa
-  sempre com retorno.
+  sempre com retorno. O GitHub só é exigido daqui para a frente (04/12): para entrar em squad, se
+  candidatar e pedir validação.
 - O capitão aceita entregas contra os critérios de aceite e registra quem fez o quê. O validador lê o PR
   e o pedido de validação do membro; o capitão não escreve um contexto à parte.
 - O projeto é criado pela staff ou pelo capitão do próprio squad (decidido pela Dandan; a ADR-0003 citada antes não existe no repositório), e a staff aloca o capitão. O super admin pode tudo, e cada ação dele sobre pessoas
   entra no log do squad com autor e motivo.
+- O projeto do capitão nasce como rascunho e a staff o aprova com um checklist antes de abrir as
+  candidaturas; o da staff não passa por revisão (04/12). O squad tem um projeto ativo por vez, e só
+  encerra quando os critérios de aceite foram cumpridos.
 - O log é público na página do squad: cada nome com perfil publicado leva ao perfil, e o visitante vê
   "um membro" no lugar de quem não publicou. O motivo de uma saída ou realocação fica com o squad e
   com quem ele cita.
@@ -31,20 +44,28 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
 | --- | --- | --- |
 | Onde o projeto nasce | No Hub, com campos padronizados: objetivo e critérios de aceite | Daniel, rodada 1 |
 | Critérios de avaliação | Saem do projeto (03/12): o validador usa os focos da área. O campo fica só para ler pedidos de validação antigos | Dandan |
-| Quem segue para o projeto novo | O capitão escolhe pessoa por pessoa ao criar o projeto; quem não segue recebe um retorno privado (03/12) | Dandan |
-| Encerramento | O capitão pede, com motivo; a staff aprova ou recusa com motivo, e o capitão pede de novo só 7 dias depois (03/12) | Dandan |
+| Quem segue para o projeto novo | O capitão escolhe pessoa por pessoa ao criar o projeto; quem é levada pode recusar com "Não vou continuar" em 3 dias; quem não é levada recebe um retorno privado (03/12, confirmado em 04/12) | Dandan; time de produto, 04/12 |
+| Encerramento | O projeto só encerra com os critérios de aceite cumpridos. O capitão pede; a staff confere ou devolve dizendo o que falta. O capitão não encerra por desistência: se não quer seguir, pede para sair (04/12). Mudou em 04/12: antes era "a staff aprova ou recusa com motivo, e o capitão pede de novo só 7 dias depois" (03/12). Decidido em 04/12, ainda não implementado: o código ainda tem a regra dos 7 dias | Time de produto, 04/12 |
 | Troca de capitão | Sempre com motivo: "a troca precisa de motivo, não pode ser porque alguém da staff quer" (03/12) | Dandan |
-| GitHub | Obrigatório para todo mundo na plataforma | Daniel, rodada 1 |
-| Teste de entrada | Um PR merged num repositório da organização He4rt, revisado por uma pessoa, sem merge automático | Daniel, rodadas 1 e 2 |
+| GitHub | Exigido só para entrar em squad, se candidatar e pedir validação. Para entrar no Hub e usar Feed e Mural, não é exigido (04/12, consenso). Mudou em 04/12: antes era "obrigatório para todo mundo na plataforma" (Daniel, rodada 1). Decidido em 04/12, ainda não implementado: o onboarding ainda exige vincular o GitHub | Time de produto, 04/12 |
+| Teste de entrada | Um PR merged num repositório da organização He4rt, revisado por uma pessoa, sem merge automático. Vale para sempre e para qualquer squad, como piso; o nível do projeto fica nos critérios por função. Teste por nível de complexidade fica para depois do MVP (04/12) | Daniel, rodadas 1 e 2; time de produto, 04/12 |
 | Quem revisa o teste | Qualquer pessoa da staff da He4rt | Daniel, rodada 3 |
-| Seleção | O capitão decide 100%, pelos critérios de cada função; perguntas abertas são opcionais | Daniel, rodada 1; critérios por função, Dandan em 03/12 |
+| Seleção | O capitão decide 100%, pelos critérios de cada função; perguntas abertas são opcionais. Cada critério é "Essencial" ou "Desejável": apta é quem cumpre todos os essenciais e metade dos desejáveis, arredondando para cima (04/12). Mudou em 04/12: antes era "metade dos critérios, nenhum obrigatório". Decidido em 04/12, ainda não implementado | Daniel, rodada 1; critérios por função, Dandan em 03/12; Essencial e Desejável, time de produto, 04/12 |
 | Recusa | Sempre com motivo e retorno construtivo; um "não" sozinho não é enviado | Daniel, rodada 1 |
 | Retorno do capitão | Um retorno escrito em toda decisão (aceite, lista de espera, recusa), visível ao membro, ao capitão e à administração; substituiu as anotações e os dois campos da recusa | Daniel, rodada 2; retorno único, Dandan em 02/12 |
 | Acesso ao repositório | Dado quando o capitão aceita a candidatura | Daniel, rodada 1 |
 | Admin e super admin | Admin aloca o capitão; super admin faz tudo | Daniel, rodada 1 |
-| Quem cria o projeto | A staff ou o capitão, só no próprio squad, sem conferência da staff, os dois com lugares e critérios por função (03/12) | Dandan |
+| Quem cria o projeto | A staff ou o capitão, só no próprio squad, os dois com lugares e critérios por função (03/12). O capitão cria como rascunho e a staff aprova com um checklist antes de abrir as candidaturas; o projeto criado pela staff não passa por revisão (04/12). Mudou em 04/12: antes era "sem conferência da staff". Decidido em 04/12, ainda não implementado: o projeto do capitão já nasce ativo | Dandan; time de produto, 04/12 |
 | Regras das POCs de squads | Aprovadas como estão em "Regras aprovadas das POCs" | Dandan |
 | Grupo de código | `squads` (e `validation` para a validação) | Daniel, rodada 2 |
+| Funções do projeto | Um catálogo de áreas de desenvolvimento, definido pela staff numa tela (como Regras dos squads) e ligado às áreas da validação. Hoje: Front-end, Back-end, Mobile. O capitão escolhe as funções de que o projeto precisa; as demais ficam ocultas. Função nova entra abrindo antes a área na validação (04/12). Quais áreas entram no MVP está em aberto. Decidido em 04/12, ainda não implementado: as três funções são fixas no código (`SQUAD_ROLE_LABELS`), sem catálogo nem tela | Time de produto, 04/12 |
+| Um projeto por vez | O squad tem um projeto ativo por vez, sem exceção. O projeto pausado continua sendo o projeto do squad. A pessoa pode fazer vários projetos no mesmo squad, um depois do outro (04/12, consenso). O código já limita a um projeto ativo; decidido em 04/12, ainda não implementado o estado pausado do projeto, que não existe | Time de produto, 04/12 |
+| Squad inativo | Nunca é apagado, porque guarda o histórico das pessoas. Sem projeto ativo, sai do Explorar padrão e aparece no filtro "Inativos" ou por link direto (04/12, consenso). Decidido em 04/12, ainda não implementado: o catálogo mostra os inativos num grupo "Inativos" no fim da lista, sem esconder do padrão | Time de produto, 04/12 |
+| Brasão | O Hub sorteia um brasão ao criar o squad, evitando os que estão em uso; o capitão personaliza; a staff não escolhe (04/12, consenso). Mudou em 04/12: antes era "escolhido pela staff ao criar o squad". Decidido em 04/12, ainda não implementado: a tela Novo squad ainda deixa a staff escolher | Time de produto, 04/12 |
+| Inatividade | O capitão é avisado aos 7 dias sem atividade e pode liberar o lugar a partir de 14 dias sem atividade, contados da última atividade e não somados ao aviso; a pessoa tem 3 dias para responder (04/12). Mudou em 04/12: antes era 10 e 20 dias. Decidido em 04/12, ainda não implementado: o código usa 10 e 20 | Time de produto, 04/12 |
+| Saída do capitão | Sai na hora, sem período de transição; diz o motivo à staff, que é a única que o lê; o squad é avisado da saída e de quem assume, sem o motivo (04/12, maioria). Mudou em 04/12: antes era aviso com data, 7 dias recomendados. Decidido em 04/12, ainda não implementado | Time de produto, 04/12 |
+| Subcapitão | A votação abre sozinha 7 dias depois que o capitão assume, com 3 dias de inscrição e 3 de votação (04/12, maioria). Mudou em 04/12: antes eram 14, 7 e 7 dias. Decidido em 04/12, ainda não implementado | Time de produto, 04/12 |
+| Perfil | A participação em squad faz parte da trajetória e não sai do perfil; quem não quer aparecer deixa o perfil não publicado (04/12). Mudou em 04/12: antes a pessoa podia esconder um projeto. Decidido em 04/12, ainda não implementado: Configurações › Trajetória ainda tem o interruptor | Time de produto, 04/12 |
 
 ### Suposições que o Daniel pode vetar
 
@@ -56,23 +77,29 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
   Depois dos 3 dias, sai, e o lugar fica livre. Tirar alguém do squad é só do super admin; o capitão
   não tira. Quem saiu não abre mais Meu squad nem o Board: lê a página pública do squad (03/12).
 - A participação no squad aparece sempre no perfil público, porque é o maior feito da pessoa no Hub
-  (decidido em 03/12). Em Configurações, aba Trajetória, a pessoa pode esconder um projeto; o histórico
-  do squad não muda.
+  (decidido em 03/12). Em 04/12 o time decidiu que ela não sai do perfil: a participação em squad faz
+  parte da trajetória. Quem não quer aparecer deixa o perfil não publicado e aparece como "Um membro".
+  Mudou em 04/12: antes a pessoa podia esconder um projeto em Configurações, aba Trajetória. Decidido em 04/12, ainda não implementado: o
+  código ainda tem o interruptor (`shownOnProfile`).
 - O membro vê todo o histórico do squad: entradas, saídas, projetos, entregas, revisões creditadas e
   troca de capitão (decidido em 02/12).
 - O teste de entrada vale para sempre e para qualquer squad, como o XP "uma vez" do
-  `PRODUCT_METRICS.md`.
+  `PRODUCT_METRICS.md` (confirmado em 04/12).
 - O retorno de toda decisão de candidatura tem pelo menos 30 caracteres, para não virar "boa sorte".
 - O PR do próprio capitão é aprovado no GitHub por outra pessoa do time, escolhida pelo rodízio de
   revisores do time do squad. Quem aprovou é quem aceita a entrega; o super admin não entra no fluxo.
 
 ### Mudanças no `PRODUCT.md`
 
-O `PRODUCT.md` já traz estas decisões: GitHub obrigatório para todos, staff e super admin entre os
-papéis, projeto com objetivo e critérios, e a entrada em duas camadas. Ficam fora desta spec:
+O `PRODUCT.md` já traz estas decisões: staff e super admin entre os papéis, projeto com objetivo e
+critérios, e a entrada em duas camadas. Ficam fora desta spec:
 
+- Em 04/12 o time decidiu que o GitHub só é exigido para entrar em squad, se candidatar e pedir
+  validação. O `PRODUCT.md` ainda diz "O GitHub é obrigatório para todos" e precisa ser atualizado por
+  quem cuida dele. Nada da lista de 04/12 está no `PRODUCT.md`: a regra vale por este documento.
 - O onboarding exige vincular o GitHub na primeira pergunta; quem entrou pelo GitHub já a tem
-  respondida, e uma conta antiga sem GitHub volta a essa pergunta ao entrar no app.
+  respondida, e uma conta antiga sem GitHub volta a essa pergunta ao entrar no app. Decidido em 04/12, ainda não implementado: com a regra
+  nova, o onboarding deixa de exigir.
 - A identidade é compartilhada com a Basement e o Job Finder, e quem cuida dela precisa saber da
   nova exigência.
 
@@ -87,17 +114,22 @@ papéis, projeto com objetivo e critérios, e a entrada em duas camadas. Ficam f
 | Definir perguntas e lugares do projeto | | do próprio squad | | sim |
 | Anotar, aceitar e recusar candidaturas | | do próprio squad | | sim |
 | Aceitar ou devolver entregas | | do próprio squad | | sim |
-| Sair do squad | sim | trocando o capitão antes | | |
-| Criar projeto | | do próprio squad | sim | sim |
+| Sair do squad | sim | sim, na hora (ver "Saída e troca de capitão") | | |
+| Criar projeto | | do próprio squad, como rascunho | sim | sim |
+| Aprovar o projeto do capitão (checklist) | | | sim | sim |
 | Criar squad, alocar capitão | | | sim | sim |
 | Pedir o encerramento do projeto | | do próprio squad | | |
-| Encerrar projeto, aprovar ou recusar o pedido | | | sim | sim |
+| Encerrar projeto, conferir ou devolver o pedido | | | sim | sim |
+| Marcar issues do teste de entrada | | sim | sim | sim |
+| Sugerir issues do teste de entrada | sim | | | |
 | Trocar capitão, tirar ou realocar membro | | | | sim |
 | Sincronizar com o GitHub | | | sim | sim |
 
 O capitão é um papel por squad (`Squad.captainId`), não um valor de `User.role`. Squad sem capitão é
 uma **vacancy**.
 
+As linhas "Aprovar o projeto do capitão", "Marcar issues" e "Sugerir issues" são regra de 04/12. Decidido em 04/12, ainda não implementado.
+
 ## Integração com o GitHub
 
 ### Dono de cada informação
@@ -180,10 +212,22 @@ uma **vacancy**.
    `squad-<slug>`, dá `maintain` ao capitão e escreve objetivo e critérios no README.
 3. O webhook confirma, o projeto fica `active`, o squad fica `active` e o log ganha "Projeto
    iniciado".
-4. Um squad tem no máximo um projeto `active` por vez.
-5. O projeto criado pelo capitão não passa pela staff: as candidaturas abrem quando o GitHub cria o
-   repositório (Dandan).
+4. Um squad tem um projeto ativo por vez, sem exceção (04/12). O projeto pausado continua contando como o
+   projeto do squad. A pessoa pode fazer vários projetos no mesmo squad, um depois do outro.
+5. O projeto criado pelo capitão é um rascunho: a staff o aprova com um checklist antes de abrir as
+   candidaturas (04/12). Checklist: o que é; para quem serve e quem se beneficia; escopo; stack; funções;
+   e um campo opcional "Observação" do capitão. O projeto criado pela staff não passa por revisão. A staff
+   tem 3 dias (regra "Prazo da staff para decidir um pedido"); sem resposta no prazo, o pedido fica em
+   destaque na fila de Pedidos, com alerta, e nada é aprovado sozinho. Mudou em 04/12: antes as
+   candidaturas abriam quando o GitHub criava o repositório, sem a staff (Dandan, 03/12). Decidido em 04/12, ainda não implementado: o projeto
+   do capitão nasce `provisioning` e vira `active` sem revisão, e a fila de Pedidos não tem esse tipo.
 6. O nome do projeto é único no squad, contando os encerrados, porque cada um mantém o seu endereço.
+7. O capitão escolhe, ao criar o projeto, as funções de que precisa, do catálogo de áreas da staff (ver
+   "Funções do projeto"). As demais ficam ocultas, e a validação segue as funções configuradas no projeto.
+   Decidido em 04/12, ainda não implementado: as funções são Front-end, Back-end e Mobile, fixas no código.
+8. O projeto tem uma definição de pronto (por exemplo: PR revisado, testes, README) que vale para toda
+   tarefa, e cada tarefa tem o seu "Pronto quando", o específico dela (04/12, consenso). Decidido em 04/12, ainda não implementado: o modelo
+   do projeto e o board não têm esses campos.
 
 ### Teste de entrada
 
@@ -195,6 +239,14 @@ uma **vacancy**.
    aprova o teste. Não há merge automático.
 5. O Hub lista em **Testes de entrada** (admin) os PRs esperando revisão, do mais antigo para o mais
    novo, para nenhum ficar esquecido.
+6. O GitHub é exigido aqui, na candidatura e no pedido de validação; não para entrar no Hub (04/12).
+7. O teste vale para sempre e para qualquer squad, como piso. O nível do projeto fica nos critérios por
+   função. Teste por nível de complexidade (issues de iniciante, intermediário e avançado) fica para
+   depois do MVP.
+8. As issues do teste: a staff marca issues no GitHub com um rótulo (por exemplo "teste-de-entrada") e a
+   página do teste as lista. Capitães também marcam; membros de fora podem sugerir issues. Sem issues, a
+   página diz "Sem issues no momento" e oferece propor uma melhoria num repositório da He4rt. Decidido em 04/12, ainda não implementado: a
+   página só aponta `he4rt/primeiro-commit` e aceita qualquer repositório da organização.
 
 ### Candidatura
 
@@ -213,7 +265,8 @@ uma **vacancy**.
 5. Toda decisão (aceitar, pôr na lista de espera, recusar) leva um **retorno único** escrito, com pelo
    menos 30 caracteres: o que a pessoa já atende, o que faltou e o que fortalecer. O membro lê o retorno
    em Minhas candidaturas e, se recusado, pode se candidatar de novo. Oferecer o lugar a quem está na
-   lista não pede outro retorno.
+   lista não pede outro retorno. O Hub não cria conquista ligada a uma recusa, nem visível só para a
+   pessoa (04/12); "Segunda tentativa" e "Voltei mais forte" não existem, e já saíram do código.
 6. O retorno passa pela moderação automática antes de ser salvo, porque o membro lê.
 
 ### Entregas
@@ -234,31 +287,47 @@ uma **vacancy**.
 5. O App abre um PR que atualiza a seção "Quem fez" do README. O mesmo dado alimenta a divulgação.
 6. Entrega devolvida volta a `pending` quando o item muda de novo no board. Nada é apagado.
 
-### Indicação do capitão para validação (decidida em 02/12, sem tela)
-
-- O capitão indica alguém do squad para validação numa competência: a área (Front-end, Back-end,
-  Mobile) e os focos que a validação já usa. A indicação é um pedido feito pelo capitão, na mesma fila
-  do validador, a partir de uma entrega aceita da pessoa.
-- Na indicação, o validador marca o resultado: "confirma a competência" ou "ainda não".
-  - Confirma: o retorno vai ao capitão, e a pessoa recebe o aviso da indicação junto com a validação.
-  - Ainda não: o retorno fica só com o capitão, em particular, fora de qualquer perfil. A pessoa
-    nunca sabe que foi indicada, e o capitão usa o retorno para orientá-la no squad.
-- O capitão não aceita nem recusa: ele lê o retorno numa tela própria.
-- O membro continua podendo pedir a própria validação, como hoje. É o pedido voluntário, sem
-  resultado de "confirma".
+### Indicação do capitão para validação (02/12, revista em 04/12; sem tela)
+
+- O capitão indica alguém do squad para validação numa área (Front-end, Back-end, Mobile) e nos focos que
+  a validação já usa, a partir de uma entrega aceita da pessoa. A indicação vai para a mesma fila do
+  validador.
+- **Convite com aceite (04/12).** O capitão pergunta à pessoa: "Quero te indicar para validação em
+  Front-end. Topa?". Só vai ao validador se ela aceitar. Nada fica escondido da pessoa.
+  Mudou em 04/12: antes a pessoa nunca sabia que foi indicada quando o resultado era "ainda não", e o
+  retorno ficava só com o capitão. Decidido em 04/12, ainda não implementado: a indicação ainda não existe no código nem tem tela.
+- Pedir a própria validação continua possível. Se o capitão já indicou a pessoa na mesma área, o Hub
+  mostra a indicação e não deixa duplicar (04/12, consenso). Decidido em 04/12, ainda não implementado: sem indicação, não há o que checar.
+- Uma validação por entrega e área. Para pedir de novo, a pessoa precisa de uma entrega nova ou de um PR
+  que mostre a melhoria (04/12; 7K concorda). Decidido em 04/12, ainda não implementado: o pedido de validação limita a um aberto por projeto
+  (`docs/validation.md` tem o detalhe).
+- Validador que não pode pegar o pedido: o pedido passa para outro validador. A pessoa e o capitão veem
+  "aguardando outro validador", e o motivo fica só com a staff (04/12, consenso). O código já faz isso na
+  fila.
+- O capitão não aceita nem recusa o resultado: ele o lê numa tela própria.
+- Quem não pode validar um pedido do squad está em aberto (ver "Em aberto"): o código tira só quem é do
+  mesmo projeto.
 - Falta ajustar o PRODUCT.md, que diz que a validação "não é indicação": lá o sentido é indicação
   de contratação.
 
 ### Encerrar projeto e squad inativo
 
-1. O capitão pede o encerramento à staff, com um motivo (ao menos 10 caracteres) e a escolha do
-   repositório. O log ganha "Capitão pediu o encerramento", e o pedido aparece em Decidir agora, no
-   squad do admin e na lista de squads. Há um pedido por vez.
-2. A staff aprova (o projeto termina) ou recusa com motivo (ao menos 10 caracteres), que o capitão lê
-   em Meu squad. Depois de uma recusa, ele pede de novo só 7 dias depois.
-3. A staff e o super admin também encerram direto. O log ganha "Projeto encerrado".
-4. O repositório fica arquivado ou aberto a contribuições externas, à escolha de quem pediu ou encerrou.
-5. Sem projeto ativo, o squad fica `inactive`. Squad nunca é apagado; log e histórico ficam.
+1. O projeto só encerra quando os critérios de aceite foram cumpridos (04/12). O capitão pede o
+   encerramento à staff, com um motivo (ao menos 10 caracteres) e a escolha do repositório. O log ganha
+   "Capitão pediu o encerramento", e o pedido aparece em Decidir agora, no squad do admin e na lista de
+   squads. Há um pedido por vez.
+2. A staff confere os critérios. Aprova (o projeto termina) ou devolve, dizendo o que falta, e o capitão lê
+   em Meu squad. Mudou em 04/12: antes a staff "recusava com motivo" e o capitão pedia de novo só 7 dias
+   depois. Decidido em 04/12, ainda não implementado: o código ainda impõe os 7 dias (`end_request_retry_days`) e a recusa só pede motivo.
+3. O capitão não encerra por desistência. Se não quer seguir, pede para sair (ver "Saída e troca de
+   capitão"). Decidido em 04/12, ainda não implementado: o capitão ainda pode pedir o encerramento com qualquer motivo.
+4. A staff e o super admin também encerram direto. O log ganha "Projeto encerrado". O time não disse se a
+   staff encerra sem conferir os critérios (ver "Em aberto").
+5. O repositório fica arquivado ou aberto a contribuições externas, à escolha de quem pediu ou encerrou.
+6. Sem projeto ativo, o squad fica `inactive`. Squad nunca é apagado, porque guarda o histórico das
+   pessoas; log e histórico ficam. O squad inativo sai do Explorar padrão e aparece no filtro "Inativos" ou
+   por link direto (04/12, consenso). Decidido em 04/12, ainda não implementado: o catálogo mostra os inativos num grupo no fim da lista.
+7. Projeto encerrado com candidatura em aberto: ver "Projeto encerrado" em "Candidatura por função".
 
 ### Quem segue para o projeto novo (03/12)
 
@@ -268,19 +337,22 @@ uma **vacancy**.
 3. Quem segue ganha uma participação no projeto novo (`carried_from_id`), com a mesma função; o lugar
    conta na função. Abaixo de 8 pessoas, o projeto ainda abre ao menos 1 lugar.
 4. Quem segue lê em Meu squad que continua, com "Não vou continuar" por 3 dias (`continue_until`); sem
-   resposta, continua.
-5. Quem não segue recebe um retorno privado do capitão (ao menos 30 caracteres, com moderação),
-   gravado na participação encerrada (`exit_feedback`, `next_project_id`), e lê em Explorar squads
+   resposta, continua. O subcapitão tem o mesmo "Não vou continuar" de 3 dias (04/12; ver "Subcapitão e
+   votação"). {NI}: o subcapitão hoje segue sem confirmar.
+5. Quem não é levada sai com o fim do projeto, sem recusa. Ela recebe um retorno curto e privado do
+   capitão (ao menos 30 caracteres, com moderação), gravado na participação encerrada (`exit_feedback`, `next_project_id`), e lê em Explorar squads
    "O <projeto> terminou. Você pode se candidatar ao <próximo>." O histórico não muda.
 
 ### Ações do super admin
 
-Trocar capitão, tirar membro e realocar membro para outro squad exigem motivo. Cada uma grava uma
+A saída do capitão tem regras próprias, em "Saída e troca de capitão". Trocar capitão, tirar membro e
+realocar membro para outro squad exigem motivo. Cada uma grava uma
 entrada no log do squad com autor e motivo, e ajusta o time no GitHub. Desde a rodada 3, trocar ou
 alocar capitão é um convite (`squad_captain_invitations`): a pessoa aceita ou recusa no Hub. Ao aceitar,
 a participação do capitão anterior fecha com o motivo como `leftReason`, e o log grava a saída dele e o
 novo capitão. Alocar capitão numa vaga, ou escolher o sucessor durante o aviso de saída, não pede
-motivo. Nada do que a pessoa fez é removido do log nem do histórico dela.
+motivo. Nada do que a pessoa fez é removido do log nem do histórico dela. O "aviso de saída" do capitão
+mudou em 04/12 (o capitão sai na hora; ver "Saída e troca de capitão"); o fluxo acima é o que o código faz hoje.
 
 ## Regras aprovadas das POCs
 
@@ -308,25 +380,34 @@ números são os de "Regras dos squads" e ficam num lugar só (ver Números).
   conversa no meio. Toda extensão aprovada entra no log. Tabela `project_extensions`; ações
   `panel-app.squads.projects.extensions.store` e `panel-admin.squads.projects.extensions.update`.
 - Quem segue recebe o aviso de que continua no projeto novo, com "Não vou continuar" por 3 dias; sem
-  resposta, continua. O subcapitão segue no papel sem confirmar, e o aviso lembra que ele pode deixar
-  o papel quando quiser.
+  resposta, continua. O subcapitão segue no papel e tem o mesmo "Não vou continuar" de 3 dias, como os
+  outros (04/12). Mudou em 04/12: antes o subcapitão seguia sem confirmar, e o aviso só lembrava que ele
+  podia deixar o papel quando quisesse. Decidido em 04/12, ainda não implementado: o código ainda não pede a confirmação dele.
 - Quem não segue sai junto com o fim do projeto, sem recusa e sem motivo, e lê "O <projeto> terminou.
   Você pode se candidatar ao <próximo>." O histórico não muda.
-- O capitão só encerra o projeto com aprovação da staff.
+- O projeto só encerra com os critérios de aceite cumpridos, conferidos pela staff (ver "Encerrar projeto
+  e squad inativo"). O capitão não encerra por desistência.
 
 ### Brasão
 
-- Todo squad tem um brasão: forma, símbolo e cor, escolhidos pela staff ao criar o squad, que o
-  capitão pode trocar depois em Meu squad ("Mudar o brasão", `panel-app.squads.crest.update`). Colunas
-  `crest_shape`, `crest_symbol` e `crest_color` em `squads`; desenho em
-  `src/components/squads/squad-crest.tsx`. Aparece no squad do admin e em Meu squad; o catálogo e a
-  página pública do squad recebem `Squad.crest` e ainda não o mostram.
+- Todo squad tem um brasão: forma, símbolo e cor. O Hub sorteia um ao criar o squad, evitando os que já
+  estão em uso; o capitão o personaliza depois em Meu squad ("Mudar o brasão",
+  `panel-app.squads.crest.update`); a staff não escolhe (04/12, consenso). Mudou em 04/12: antes a staff
+  escolhia o brasão ao criar o squad. Decidido em 04/12, ainda não implementado: a tela Novo squad do admin ainda tem o seletor de brasão
+  (`CrestPicker`), e a ação `createSquad` recebe o brasão da staff; não há sorteio.
+- Colunas `crest_shape`, `crest_symbol` e `crest_color` em `squads`; desenho em
+  `src/components/squads/squad-crest.tsx`. Aparece no squad do admin e em Meu squad, e também na página
+  pública do squad, na do projeto e no catálogo (`Squad.crest`).
 
 ### Candidatura por função
 
 - **Piso da staff:** teste de entrada aprovado, GitHub vinculado e código de conduta aceito. É o mesmo em
   todo squad, eliminatório e conferido pelo Hub. O capitão vê e nunca muda.
-- **Critérios do capitão:** até 5 por função. A pessoa é apta com metade deles; nenhum é obrigatório.
+- **Critérios do capitão: Essencial e Desejável (04/12).** Até 5 critérios por função. O capitão marca
+  cada um como "Essencial" ou "Desejável"; são até 2 essenciais por função, no mínimo 1. A pessoa é apta
+  quando cumpre todos os essenciais e metade dos desejáveis, arredondando para cima. Pesos por critério
+  ficam para depois do MVP. Mudou em 04/12: antes era "apta com metade dos critérios, nenhum obrigatório".
+  Decidido em 04/12, ainda não implementado: o código tem só "metade dos critérios" (`criteriaNeeded`), sem a marca Essencial ou Desejável.
   Um critério descreve algo que dá para ver num PR ou repositório; não vale anos de experiência,
   formação, empresa ou traço pessoal. A tela de novo projeto mostra esse guia (decidido em 03/12). Cada
   critério leva um foco da validação da área da função (`src/lib/feedback-topics.ts`, os mesmos focos
@@ -337,8 +418,15 @@ números são os de "Regras dos squads" e ficam num lugar só (ver Números).
   candidatura aberta (`pending`) por projeto.
 - Em cada critério que diz atender, a pessoa dá um link (PR, commit ou repositório) e conta o que fez. O
   capitão abre o link para conferir; sem link, a candidatura não é enviada (decidido em 03/12).
-- As funções são Front-end, Back-end e Mobile, as mesmas áreas da validação. Não há função Full-stack:
-  quem faz as duas se candidata a uma e pode se candidatar de novo à outra (decidido em 03/12).
+- **Funções (04/12).** As funções do projeto vêm do catálogo de áreas da validação. A staff ajusta esse
+  catálogo numa tela parecida com a de Regras dos squads (`/admin/squads/rules`). Ao criar o projeto, o
+  capitão escolhe as funções de que precisa; as demais ficam ocultas. A validação segue as funções
+  configuradas no projeto. Função nova entra abrindo antes a área na validação. Hoje o catálogo tem
+  Front-end, Back-end e Mobile. Quais áreas entram no MVP está em aberto (ver "Em aberto").
+  Mudou em 04/12: antes as funções eram três, fixas. Decidido em 04/12, ainda não implementado: as áreas
+  são fixas no código (`SQUAD_ROLE_LABELS`), sem catálogo ajustável, sem a tela da staff e sem a escolha
+  do capitão ao criar o projeto (o projeto mostra as três). Não há função Full-stack: quem faz as duas
+  se candidata a uma e pode se candidatar de novo à outra (decidido em 03/12).
 - A janela de candidaturas fecha sozinha com 3 candidaturas por lugar livre, até 15 por projeto.
 - Reabrir (decidido em 02/12): com a janela fechada, o capitão abre outra, com nova data, só quando há
   lugar livre e ninguém na lista de espera. Primeiro se esvazia a lista; quem entra apta e sem lugar na
@@ -346,8 +434,9 @@ números são os de "Regras dos squads" e ficam num lugar só (ver Números).
 - O capitão confere critério por critério, com um clique em cada, e escreve um retorno único no fim.
   Todo mundo recebe retorno escrito, inclusive quem é escolhido.
   No protótipo (03/12): cada critério com evidência tem "Confere" e "Não confere"; sem evidência, não
-  confere. Com metade dos critérios da função conferidos, a pessoa é apta:
-  o capitão aceita ou põe na lista de espera. Abaixo disso, só recusa. A conferência fica gravada na
+  confere. Com os essenciais e metade dos desejáveis conferidos (arredondando para cima), a pessoa é
+  apta: o capitão aceita ou põe na lista de espera. Abaixo disso, só recusa. Decidido em 04/12, ainda não implementado: hoje basta metade dos
+  critérios conferidos, sem distinguir essenciais. A conferência fica gravada na
   candidatura (`squad_application_evidence.confirmed`).
 - Quem é apto e não cabe vai para a **lista de espera**: faltou lugar, não algo na pessoa.
 - Quem não atende recebe "Ainda não atende", com o retorno. Contestar fica para depois do MVP.
@@ -363,8 +452,11 @@ números são os de "Regras dos squads" e ficam num lugar só (ver Números).
 - Uma nova candidatura depois de "Ainda não atende" mostra "O que mudou" só nos critérios que faltaram; a
   anterior fica no histórico.
 - Projeto encerrado com candidatura aberta: a candidatura, a lista de espera, o lugar oferecido e o
-  convite pendente ficam "Encerrada", sem recusa e sem retorno do capitão. A pessoa lê "O projeto acabou
-  antes da decisão. Seu teste de entrada continua valendo." e pode se candidatar ao próximo (03/12).
+  convite pendente do GitHub não viram "Recusada", sem retorno do capitão. O nome na tela é "Projeto
+  encerrado", com uma curta justificativa, e o teste de entrada continua valendo: a pessoa pode se
+  candidatar ao próximo projeto (04/12). Mudou em 04/12: antes o estado se chamava "Encerrada", com o
+  texto "O projeto acabou antes da decisão. Seu teste de entrada continua valendo." (03/12). Decidido em 04/12, ainda não implementado: o
+  chip e os textos ainda dizem "Encerrada" e "O projeto acabou antes da decisão" (o estado `ended`).
 
 ### Oferta de lugar e lista de espera
 
@@ -404,41 +496,52 @@ de novo. As regras abaixo ficam para quando ela entrar.
   para capitão" em Meu squad do squad atual, ou no Meu squad do squad do convite) e precisa aceitar: ao
   aceitar, sai do squad em que estava; se recusar, o pedido volta para a staff em Pedidos ("Alocar
   capitão"), até ela convidar outra pessoa.
+- Capitão de outro squad (04/12, maioria): a staff convida, e o capitão aceita ou recusa. Se aceita, sai
+  do squad atual pela regra da "Saída do capitão". Amanda e Sther aceitaram; o 7K discorda: acha que a
+  staff não deve convidar capitão de outro squad ativo, porque desfalca o squad. Decidido em 04/12, ainda não implementado: hoje, ao aceitar, a
+  participação fecha na hora com "Transferência", sem a saída do capitão (motivo à staff, aviso ao squad,
+  sucessor).
 - O capitão não se candidata a outro squad que já tem capitão. Para trocar, ele avisa a saída e pede à
   staff um squad sem capitão, onde entra como capitão depois da data que informou. Até o pedido ter tela
-  (Pedidos), a candidatura dele é recusada.
+  (Pedidos), a candidatura dele é recusada. Mudou em 04/12: a saída do capitão passou a ser na hora (ver
+  "Saída e troca de capitão"); a "data que informou" é o que o código faz hoje.
 - Dentro de um squad, ele tem uma candidatura de transferência por vez. Confirmar o lugar no squad novo
   (convite do GitHub aceito, `inviteAccepted`) fecha a participação atual com "Transferência para
   <squad>"; o lugar livre aparece em Decidir agora para a próxima da lista de espera.
 
 ### Atividade
 
-- Não há pausa: um lugar parado é um lugar que outra pessoa poderia ocupar.
+- Não há pausa de membro: um lugar parado é um lugar que outra pessoa poderia ocupar.
 - Decidido em 03/12: o Hub não fala com a pessoa nem libera o lugar sozinho. Ele avisa o capitão, e a
   conversa acontece no Hub, entre os dois.
-- Aos 10 dias sem atividade no GitHub, só o capitão vê, em Decidir agora: "<Nome> está sem atividade há N
-  dias.", com "Mandar mensagem". O botão abre um formulário curto com um texto sugerido, que ele edita
-  ("Oi, <primeiro nome>! Percebemos que você está sem atividade no <projeto> há alguns dias. Está tudo
-  bem? Você pretende continuar no projeto?"), com ao menos 20 caracteres e moderação automática.
+- **Prazos (04/12).** Aos 7 dias sem atividade, só o capitão vê, em Decidir agora: "<Nome> está sem
+  atividade há N dias.", com "Mandar mensagem". Ele pode liberar o lugar a partir de 14 dias sem
+  atividade, contados da última atividade e não somados ao aviso. A pessoa tem 3 dias para responder à
+  mensagem do capitão. Os números ficam ajustáveis na tela Regras dos squads (`inactivity_warning_days`,
+  `inactivity_free_days`, `inactivity_answer_days`). Mudou em 04/12: antes eram 10 dias para o aviso e 20
+  para liberar. Decidido em 04/12, ainda não implementado: o código usa 10 e 20 (e 3 para a resposta, que já é o valor decidido).
+- O botão "Mandar mensagem" abre um formulário curto com um texto sugerido, que ele edita ("Oi, <primeiro
+  nome>! Percebemos que você está sem atividade no <projeto> há alguns dias. Está tudo bem? Você pretende
+  continuar no projeto?"), com ao menos 20 caracteres e moderação automática.
 - A pessoa lê a mensagem em Meu squad, como vinda do capitão (nome, foto, texto e data), com duas
   respostas: "Vou continuar" (a contagem recomeça) ou "Quero sair" (começa o aviso de saída do membro,
   o mesmo de "Sair do squad", com 3 dias para repensar). O capitão lê a resposta em Decidir agora por 7
   dias, e a saída entra no histórico do squad.
 - Prazo mínimo depois da mensagem (decidido em 03/12): o capitão ganha "Liberar o lugar", com
-  confirmação, só quando a pessoa tem 20 dias sem atividade **e** passaram 3 dias da mensagem sem
+  confirmação, só quando a pessoa tem 14 dias sem atividade (era 20) **e** passaram 3 dias da mensagem sem
   resposta (regra `inactivity_answer_days`, lida com `ruleAt` na data da mensagem). Antes disso, a
   linha dele em Decidir agora diz "Pode liberar o lugar a partir de <data>", a maior das duas datas
   (`inactivityFreeAt`). A participação fecha com "Lugar livre por inatividade", o lugar chama a lista
-  de espera e a saída entra no histórico. A ação recusa antes dos 20 dias, antes dos 3 dias da
+  de espera e a saída entra no histórico. A ação recusa antes dos 14 dias, antes dos 3 dias da
   mensagem, sem mensagem ou depois de uma resposta. Não é punição, e nada sai do histórico da pessoa.
   O capitão não entra na conta.
-- Ciclo de repetição: depois de um "Vou continuar", o próximo aviso vem com 7 dias sem atividade (regra
-  `inactivity_repeat_days`), não 10. A participação conta as respostas "Vou continuar"
-  (`inactivity_repeats`). Na repetição, a linha do capitão diz "<Nome> disse que ia continuar, mas está
-  sem atividade de novo há N dias.", e o texto sugerido só acolhe, sem prazo nem ameaça ("Oi, <nome>!
-  Sentimos sua falta no <projeto> de novo. Se a rotina apertou, tudo bem, acontece. Me conta como você
-  está e se quer seguir com a gente?"). A pessoa vê só a mensagem e os dois botões, sem prazo: sem
-  resposta, o capitão decide o que fazer. Os prazos ficam na linha do capitão.
+- **Segunda mensagem (04/12).** Depois de um "Vou continuar", a segunda mensagem tem os mesmos dois
+  botões ("Vou continuar", "Quero sair") e os mesmos prazos da primeira. O texto sugerido, que o capitão
+  edita: "Oi, Ana! Tudo certo? Você está sem atividade no Checkout há alguns dias. Me diz como prefere
+  seguir." Liberar o lugar exige retorno escrito à pessoa. Mudou em 04/12: antes o novo aviso vinha aos 7
+  dias (`inactivity_repeat_days`), o texto só acolhia, sem prazo nem ameaça, a pessoa via a mensagem e
+  os dois botões sem prazo, e sem resposta o capitão decidia. Decidido em 04/12, ainda não implementado: o código ainda usa o texto e o ciclo
+  antigos. A participação conta as respostas "Vou continuar" (`inactivity_repeats`).
 - Liberar o lugar exige um retorno do capitão para a pessoa (pelo menos 30 caracteres, moderado), guardado
   em `exit_feedback`. Só a pessoa lê: em Explorar squads ("Seu lugar no <squad> ficou livre…", com o
   retorno) e no sino de notificações. A mensagem do capitão também chega pelo sino.
@@ -449,38 +552,75 @@ de novo. As regras abaixo ficam para quando ela entrar.
   liberado (`inactivityCases`). A lista de squads marca "N sem atividade" (sem mensagem ou esperando
   resposta).
 - A mensagem não entra no histórico do squad; "Quero sair" e o lugar liberado entram.
-- Atividade (protótipo): a maior data entre `memberships.last_active_at` (entrada ou "Vou continuar"),
-  os itens do board e PRs da pessoa no projeto e as entregas com crédito dela (`lastActivity`). A
-  mensagem fica na participação (`inactivity_message`, `inactivity_message_at`, `inactivity_message_by`,
+- **O que conta como atividade (04/12).** Commits da pessoa no projeto, com ou sem PR, em rascunho ou
+  não; reviews; comentários dela em PR ou issue. Abrir um PR conta uma vez. Mexer em card do board não
+  conta. Decidido em 04/12, ainda não implementado: o código (`lastActivity`) usa a maior data entre `memberships.last_active_at` (entrada ou
+  "Vou continuar"), os itens do board e PRs da pessoa no projeto e as entregas com crédito dela; não conta
+  review nem comentário, e conta item do board.
+- A mensagem fica na participação (`inactivity_message`, `inactivity_message_at`, `inactivity_message_by`,
   `inactivity_answer`, `inactivity_answered_at`, `inactivity_repeats`, no lugar do antigo
   `inactivity_notice_at`) e só a pessoa, o capitão, o super admin e a staff a leem. Ela vale para o
-  trecho atual sem atividade: depois de uma atividade nova, o capitão é avisado de novo (aos 10 dias, ou
-  aos 7 depois de um "Vou continuar") e uma mensagem nova apaga a resposta anterior.
-  Regras em `needsInactivityMessage`, `awaitsInactivityAnswer` e `freeSeatBlocker`; nada roda sozinho.
-
-### Subcapitão e sucessão
-
-- Quando um capitão assume, o Hub avisa que ele abre a votação para subcapitão em até 14 dias. Ele
-  pode abrir antes; se não abrir até a data, a votação abre sozinha.
-- Aberta a votação, quem quer ser subcapitão se inscreve em 7 dias. Depois, o squad vota sim ou não em
-  cada inscrito em 7 dias, sem placar. Sem ninguém inscrito, o capitão convida.
+  trecho atual sem atividade: depois de uma atividade nova, o capitão é avisado de novo e uma mensagem
+  nova apaga a resposta anterior. Regras em `needsInactivityMessage`, `awaitsInactivityAnswer` e
+  `freeSeatBlocker`; nada roda sozinho.
+
+### Subcapitão e votação
+
+- Quando um capitão assume, a votação para subcapitão abre sozinha 7 dias depois (04/12, maioria: Sther,
+  Amanda e Dandan; o 7K pediu 1 a 2 dias). O capitão pode abrir antes. Mudou em 04/12: antes eram 14 dias.
+- Aberta a votação, quem quer ser subcapitão se inscreve em 3 dias. Depois, o squad vota sim ou não em
+  cada inscrito em 3 dias, sem placar. Sem ninguém inscrito, o capitão convida. Mudou em 04/12: antes eram
+  7 dias de inscrição e 7 de votação. Os prazos são ajustáveis na tela Regras dos squads.
+- Quando o subcapitão deixa o papel ou vira capitão, abre outra votação sozinha (04/12).
+- No projeto novo, quem era subcapitão segue no papel, com o mesmo "Não vou continuar" de 3 dias dos
+  outros (04/12). Mudou em 04/12: antes seguia sem confirmar.
+- Decidido em 04/12, ainda não implementado: o código usa 14, 7 e 7 dias. Ao deixar o papel, nenhuma votação nova abre; ao assumir como
+  capitão, a votação abre depois do prazo contado de novo da posse (como para qualquer capitão). O
+  subcapitão levado ao projeto novo segue sem confirmar.
 - O subcapitão deixa o papel quando quiser, sem sair do squad nem do lugar.
 - A votação é só para subcapitão. Não há votação para capitão.
-- Ninguém segura o capitão. Ele avisa a saída e informa a data em que sai, a partir do dia seguinte. A
-  tela sugere o aviso recomendado (7 dias), sem bloquear uma data mais próxima, e pede confirmação. O
-  aviso é definitivo: a data não muda e não há desistência. Se mudar de ideia, ele fala com a staff, que
-  pode alocá-lo de novo como capitão na data. O aviso entra no log, e o squad inteiro vê um card com a
-  data.
-- Até a data, ele continua capitão e ninguém é alocado no lugar dele, nem pela staff: o prazo é dele.
-- Na data, o capitão sai do squad. Durante o aviso, a staff pode escolher o sucessor ("Escolher
-  sucessor"); ele aceita e assume na data. Sem sucessor, o subcapitão assume e o squad elege um
-  subcapitão novo. Sem os dois, a staff aloca o capitão a partir desse dia; até ele assumir, o squad
-  fica `inactive` e o projeto fica parado, sem candidaturas e sem aceitar entregas. Nada é encerrado.
 - No protótipo (rodada 3): `squads.subcaptain_id`, `subcaptain_invitee_id` e `captain_since`; tabelas
   `squad_subcaptain_votes`, `squad_subcaptain_candidates` e `squad_subcaptain_ballots`. Cada membro só
   lê o próprio voto; o eleito é quem tem mais "sim" que "não" (empate: quem se inscreveu antes).
-  `settleSubcaptainVotes` abre a votação no prazo e a apura. O subcapitão levado ao projeto novo segue
-  no papel.
+  `settleSubcaptainVotes` abre a votação no prazo e a apura.
+
+### Saída e troca de capitão (04/12)
+
+Sair é direito do voluntário, e o squad não pode parar. Decidido por maioria; o registro das decisões
+não diz quem divergiu.
+
+- **O capitão sai na hora, sem período de transição.** Diz o motivo à staff: é obrigatório, e só a staff o
+  lê. Todo o squad é avisado da saída e de quem assume, sem o motivo. A staff responde ao capitão,
+  confirma a saída e agradece. A staff não aprova nem recusa a saída.
+- **Quem assume, nesta ordem:** o subcapitão, na hora; sem subcapitão, alguém do squad convidado pelo
+  capitão que sai, que aceita ou recusa; só em último caso, a staff aloca um capitão temporário. Cada passo
+  tem prazo curto. Enquanto isso, o super admin cobre entregas e candidaturas, e as pessoas seguem
+  trabalhando.
+- Mudou em 04/12: antes o capitão avisava a saída com uma data (7 dias recomendados), o aviso era
+  definitivo, até a data ninguém era alocado no lugar dele, e sem sucessor nem subcapitão o squad ficava
+  `inactive` com o projeto parado, sem candidaturas e sem aceitar entregas.
+- Decidido em 04/12, ainda não implementado: o código ainda tem o aviso com data (`captainLeavesAt`, `announceCaptainExit`,
+  `settleCaptainExits`, regra `captain_exit_notice_days`). Quem assume na data é o sucessor escolhido pela
+  staff ou o subcapitão. Sem os dois, o squad fica `inactive` e o projeto parado. Não há motivo à staff,
+  aviso ao squad com o sucessor, convite a alguém do squad pelo capitão que sai, capitão temporário nem
+  resposta da staff.
+- **Acompanhamento do capitão.** O motivo da saída fica só com a staff. Ao alocar um capitão, a staff vê o
+  histórico dele: projetos que conduziu, quantos concluiu e de quantos saiu antes, diferenciando quem
+  passou o bastão de quem saiu sem aviso. O Hub não bloqueia ninguém sozinho. Quem saiu antes de concluir
+  duas vezes seguidas conversa com a staff antes de assumir de novo. Não é punição. Decidido em 04/12, ainda não implementado: não existe essa
+  visão na tela de alocar capitão.
+- **Afastamento temporário.** O subcapitão assume como interino. Sem subcapitão, a staff convida um
+  interino, que aceita ou recusa. Só se ninguém assumir, o projeto pausa. Decidido em 04/12, ainda não implementado: não existe interino nem
+  o estado pausado do projeto.
+- **Projeto que não tem como seguir (maioria; 7K e Dandan concordam).** Depois de 14 dias sem capitão
+  (ajustável), o projeto aparece em Acompanhamento para a staff. A staff analisa: se a estrutura não faz
+  sentido, um novo capitão reorganiza o projeto e pode indicar sucessor; se o projeto perdeu o sentido,
+  ele é descartado, e as entregas aceitas e validadas continuam na trajetória de quem participou, abrindo
+  espaço para as pessoas tentarem outro projeto. "Pausado", com motivo, é o último recurso. Falta a Dandan
+  confirmar o estado "descartado" (ver "Em aberto"). Decidido em 04/12, ainda não implementado: o Acompanhamento só lista inatividade, e não há
+  regra de 14 dias sem capitão.
+- Trocar o capitão pela staff continua como nas "Ações do super admin" (03/12): com motivo, em convite. A
+  proposta de registrar no histórico só a troca e a data (em vez do motivo) está em "Em aberto".
 
 ### Números (Regras dos squads)
 
@@ -500,22 +640,24 @@ valem desde a rodada 3.
 | Candidaturas por lugar livre | 3 |
 | Teto de candidaturas por janela | 15 |
 | Critérios do capitão por função | 5 |
+| Critérios essenciais por função | No mínimo 1, no máximo 2 (04/12). Ainda não implementado |
+| Projeto sem capitão vai ao Acompanhamento | 14 dias (04/12, maioria). Ainda não implementado |
 | Tamanho máximo, com o capitão | 8 pessoas |
 | Prazo do convite do GitHub | 7 dias |
 | Reenvios do convite do GitHub | 1 |
 | Extensões sem a staff | 2 |
-| Capitão é avisado da inatividade | 10 dias |
-| Capitão pode liberar o lugar | 20 dias (sem resposta à mensagem) |
+| Capitão é avisado da inatividade | 7 dias (04/12). Ainda não implementado: o código usa 10 |
+| Capitão pode liberar o lugar | 14 dias sem atividade, sem resposta à mensagem (04/12). Ainda não implementado: o código usa 20 |
 | Prazo para responder ao capitão | 3 dias (o lugar só é liberado depois dele) |
-| Novo aviso depois de 'Vou continuar' | 7 dias |
-| Aviso recomendado de saída do capitão | 7 dias |
-| Capitão abre a votação de subcapitão | 14 dias |
-| Inscrição para subcapitão | 7 dias |
-| Votação de subcapitão | 7 dias |
+| Novo aviso depois de 'Vou continuar' | 7 dias hoje. Em 04/12 o aviso passou a ser aos 7 dias para todos e a segunda mensagem a ter os mesmos prazos; a regra perde a função própria (ver "Em aberto") |
+| Aviso recomendado de saída do capitão | Sai em 04/12: o capitão sai na hora. Ainda não implementado: o código mantém a regra de 7 dias |
+| Capitão abre a votação de subcapitão | 7 dias, depois a votação abre sozinha (04/12). Ainda não implementado: o código usa 14 |
+| Inscrição para subcapitão | 3 dias (04/12). Ainda não implementado: o código usa 7 |
+| Votação de subcapitão | 3 dias (04/12). Ainda não implementado: o código usa 7 |
 | Contestar e responder | 3 dias cada |
 | Prazo para dizer "Não vou continuar" | 3 dias |
-| Novo pedido de encerramento depois de uma recusa | 7 dias |
-| Prazo da staff para decidir um pedido | 3 dias |
+| Novo pedido de encerramento depois de uma recusa | Sai em 04/12. Ainda não implementado: o código mantém a regra de 7 dias |
+| Prazo da staff para decidir um pedido | 3 dias (vale também para aprovar o projeto do capitão, 04/12) |
 | Duração máxima da janela de candidaturas | 30 dias |
 | Aviso de saída do membro | 3 dias |
 
@@ -529,7 +671,11 @@ valem desde a rodada 3.
   a fila é uma visão (`staffRequests`) sobre as tabelas de cada tipo, e a contestação entra nela quando
   tiver tela. O prazo conta da data do pedido pela
   regra "Prazo da staff para decidir um pedido".
-- Recusar o pedido de encerramento (03/12): a staff recusa com motivo, e o capitão pede de novo 7 dias depois.
+- Devolver o pedido de encerramento: a staff devolve dizendo o que falta dos critérios de aceite (04/12).
+  Mudou em 04/12: antes (03/12) a staff recusava com motivo e o capitão pedia de novo 7 dias depois.
+  Decidido em 04/12, ainda não implementado: o código ainda impõe os 7 dias.
+- Projeto novo do capitão (04/12): entra na fila com o checklist de aprovação. Pedido sem resposta em 3
+  dias fica em destaque, com alerta, e nada é aprovado sozinho. Decidido em 04/12, ainda não implementado: este tipo não existe na fila.
 
 ## Modelo de dados
 
@@ -575,7 +721,7 @@ type SquadMembership = {
   projectId: string
   userId: string
   responsibilities: string
-  shownOnProfile: boolean
+  shownOnProfile: boolean // decidido em 04/12: a participação não sai do perfil; o campo some quando o código seguir a regra
   joinedAt: string
   leftAt: string | null
   leftReason: string | null
@@ -685,7 +831,7 @@ type GithubSync = {
 
 | Página | URL | Arquivo | Conteúdo |
 | --- | --- | --- | --- |
-| Squads | `/squads` | `landing/features/squads/squads/pages/index.tsx` | Ativos e inativos (filtro na URL), projeto atual, stack, capitão ou "vacancy", lugares abertos |
+| Squads | `/squads` | `landing/features/squads/squads/pages/index.tsx` | Ativos (filtro "abertas" na URL) e, no fim, os inativos; projeto atual, stack, capitão ou "vacancy", lugares abertos. Em 04/12: inativos só no filtro "Inativos" ou por link direto (ainda não implementado) |
 | Detalhe do squad | `/squads/:squad` | `.../squads/pages/show.tsx` | Objetivo e critérios de aceite do projeto atual, capitão, membros, log do squad, botão Candidatar-se |
 | Projeto | `/squads/:squad/projects/:project` | `.../squads/projects/pages/show.tsx` | Objetivo, critérios de aceite, membros com o que cada um fez, entregas aceitas, link do repositório |
 
@@ -696,7 +842,7 @@ junto. A URL do squad não muda depois de publicada.
 
 | Página | URL | Arquivo | Conteúdo e estados |
 | --- | --- | --- | --- |
-| Teste de entrada | `/app/squads/entry-test` | `panel-app/features/squads/entry-test/pages/show.tsx` | Instruções; estado: sem PR, PR aberto esperando a staff, aprovado, fechado sem merge (link para os comentários) |
+| Teste de entrada | `/app/squads/entry-test` | `panel-app/features/squads/entry-test/pages/show.tsx` | Instruções; estado: sem PR, PR aberto esperando a staff, aprovado, fechado sem merge (link para os comentários). Em 04/12: lista as issues marcadas, ou "Sem issues no momento" com a opção de propor uma melhoria; sugerir issue (ainda não implementado) |
 | Candidatura | `/app/squads/:squad/projects/:project/applications/create` | `.../squads/squads/applications/pages/create.tsx` | Perguntas do capitão; bloqueada sem teste aprovado, sem lugar ou com candidatura pendente |
 | Minhas candidaturas | `/app/squads/applications` | `.../squads/applications/pages/index.tsx` | Estado de cada uma, retorno do capitão, convite do GitHub pendente |
 | Meu squad | `/app/squads/:squad` | `.../squads/squads/pages/show.tsx` | Visão geral: pessoas, entregas do projeto, card do projeto (duração e "Termina em"), convite para capitão (quem só foi convidado, sem estar no squad, vê o convite como a página inteira: "Convite para capitão do <squad>", brasão, descrição, quem convidou e quando, motivo, Aceitar e Recusar), mensagem do capitão sobre atividade, subcapitão e votação, Pedir validação, Sair do squad |
@@ -708,7 +854,7 @@ junto. A URL do squad não muda depois de publicada.
 | Seção | URL | Arquivo | Conteúdo |
 | --- | --- | --- | --- |
 | Candidaturas | `/app/squads/:squad/applications` | `.../squads/squads/applications/pages/index.tsx` | Lista por projeto; painel com evidências, perfil, PR do teste; retorno único com Aceitar, Lista de espera e Recusar |
-| Novo projeto | `/app/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Só sem projeto ativo: objetivo, critérios, lugares por função (até 8 pessoas), até 5 critérios por função, prazo das candidaturas e repositório |
+| Novo projeto | `/app/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Só sem projeto ativo: objetivo, critérios, lugares por função (até 8 pessoas), até 5 critérios por função, prazo das candidaturas e repositório. Em 04/12: cria um rascunho que a staff aprova, escolhe as funções do catálogo e marca cada critério como Essencial ou Desejável (ainda não implementado) |
 | Formulário de candidatura (antes "Perguntas e lugares") | `/app/squads/:squad/projects/:project/edit` | `.../squads/squads/projects/pages/edit.tsx` | Lugares por função (até 8 pessoas com o capitão; nenhuma função abaixo de quem já ocupa ou tem lugar reservado), perguntas opcionais, encerrar projeto |
 | Entregas para aceitar | `/app/squads/:squad/deliveries` | `.../squads/squads/deliveries/pages/index.tsx` | Pendentes, com critério, crédito pré-preenchido e evidências; Aceitar e Devolver |
 | ~~Membros~~ | `/app/squads/:squad/members` | (removida) | Aba removida em 03/12: repetia a lista Pessoas da Visão geral. A URL redireciona para `/app/squads/:squad`; o botão Formulário de candidatura foi para o card do projeto, na coluna da direita de Meu squad |
@@ -718,14 +864,21 @@ junto. A URL do squad não muda depois de publicada.
 | Página | URL | Arquivo | Conteúdo |
 | --- | --- | --- | --- |
 | Squads | `/admin/squads` | `panel-admin/features/squads/squads/pages/index.tsx` | Todos os squads, estado, capitão, projeto atual ("N sem atividade" quando há casos de inatividade), pendências do capitão |
-| Novo squad | `/admin/squads/create` | `.../squads/squads/pages/create.tsx` | Nome, descrição, brasão, capitão (convidado) |
+| Novo squad | `/admin/squads/create` | `.../squads/squads/pages/create.tsx` | Nome, descrição, brasão, capitão (convidado). Em 04/12: o brasão é sorteado pelo Hub e a staff não o escolhe (ainda não implementado) |
 | Squad | `/admin/squads/:squad` | `.../squads/squads/pages/show.tsx` | Brasão; inativo numa linha ("Inativo, sem projeto." + Novo projeto, "Inativo, sem capitão." + Alocar capitão); convite de capitão com Cancelar; Escolher sucessor durante o aviso; subcapitão; lista "Pessoas" com a função sob o nome; "Acompanhamento" (quem está sem atividade, dias, estado da mensagem e quando o lugar pode ser liberado); log; ações de super admin com motivo |
 | Novo projeto | `/admin/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Campos padronizados, criar ou vincular repositório |
 | Testes de entrada | `/admin/squads/entry-tests` | `.../squads/entry-tests/pages/index.tsx` | PRs esperando revisão, mais antigos primeiro, com link para o GitHub |
-| Pedidos | `/admin/squads/requests` | `.../squads/squads/requests/pages/index.tsx` | Fila única de decisões da staff: tipo, squad, projeto, quem pediu, prazo, estado e decisão; Decidir abre a decisão |
+| Pedidos | `/admin/squads/requests` | `.../squads/squads/requests/pages/index.tsx` | Fila única de decisões da staff: tipo, squad, projeto, quem pediu, prazo, estado e decisão; Decidir abre a decisão. Em 04/12: ganha o projeto novo do capitão, com checklist (ainda não implementado) |
 | Regras dos squads | `/admin/squads/rules` | `.../squads/rules/pages/index.tsx` | Os números dos squads, histórico de mudanças; Alterar só para o super admin |
+| Áreas dos projetos (catálogo de funções) | a definir, parecida com Regras dos squads | a criar | Decidido em 04/12, ainda não implementado: a staff ajusta as áreas da validação que viram funções de projeto |
 | Integração GitHub | `/admin/system/github` | `.../system/github/pages/show.tsx` | App instalado, último webhook, última varredura, divergências, Sincronizar agora |
 
+### Avisos
+
+O sino na barra lateral mostra as notificações não lidas, as mais recentes num popover, e uma página lista
+todas (já no código). É por ele que chegam a mensagem do capitão sobre inatividade e o lugar liberado. Ao
+despausar um projeto, o Hub notificaria quem estava no squad; isso é só proposta (ver "Em aberto").
+
 ### Estados que toda tela cobre
 
 Vazio, carregando (latência de 3000 ms), erro esperado (`MockError`) e muitos dados. Botões que
@@ -771,7 +924,7 @@ o prefixo `/app/squads/` com `{squad}`.
 | `PUT /app/squads/{squad}/applications/{application}/notes` | `panel-app.squads.applications.notes.update` | `saveApplicationNotes` | Capitão, super admin | Candidatura do squad; moderação aprova o texto |
 | `PATCH /app/squads/{squad}/applications/{application}` | `panel-app.squads.applications.update` | `acceptApplication`, `declineApplication` | Capitão, super admin | `pending`; aceitar exige lugar livre; recusar exige `reason` e `nextSteps` com pelo menos 30 caracteres cada e aprovados pela moderação |
 | `PATCH /app/squads/{squad}/projects/{project}` | `panel-app.squads.projects.update` | `updateProjectSettings`, `endProject` | Capitão (lugares), staff (encerrar) | Lugares por função, até 8 pessoas, nenhuma função abaixo de quem ocupa ou tem lugar reservado; encerrar é da staff e exige projeto `active` |
-| `POST /app/squads/{squad}/projects/{project}/end-requests` | `panel-app.squads.projects.end-requests.store` | `requestProjectEnd` | Capitão | Projeto `active`; motivo com ao menos 10 caracteres; nenhum pedido pendente; 7 dias depois da última recusa |
+| `POST /app/squads/{squad}/projects/{project}/end-requests` | `panel-app.squads.projects.end-requests.store` | `requestProjectEnd` | Capitão | Projeto `active`; motivo com ao menos 10 caracteres; nenhum pedido pendente; 7 dias depois da última recusa (sai em 04/12; o capitão só pede com os critérios de aceite cumpridos, ainda não implementado) |
 | `DELETE /app/squads/{squad}/projects/{project}/continuation` | `panel-app.squads.projects.continuation.destroy` | `declineContinuation` | Quem seguiu | Participação levada pelo capitão, ainda dentro dos 3 dias |
 | `PATCH /admin/squads/{squad}/projects/{project}` | `panel-admin.squads.projects.update` | `closeProject` | Staff | Projeto `active`; aprova um pedido pendente |
 | `PATCH /admin/squads/{squad}/end-requests/{request}` | `panel-admin.squads.projects.end-requests.update` | `decideProjectEnd` | Staff | Pedido `pending`; aprovar encerra; recusar exige motivo com ao menos 10 caracteres |
@@ -781,7 +934,7 @@ o prefixo `/app/squads/` com `{squad}`.
 | `DELETE /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.destroy` | `cancelLeaveSquad` | O próprio membro | Aviso dado e ainda dentro dos 3 dias |
 | `POST /admin/squads` | `panel-admin.squads.store` | `createSquad` | Staff | Nome e slug únicos |
 | `POST /admin/squads/{squad}/projects` | `panel-admin.squads.projects.store` | `createProject` | Staff | Squad sem projeto ativo; objetivo e ao menos um critério de aceite; capitão com GitHub vinculado; repositório inexistente (criar) ou da organização (vincular) |
-| `POST /app/squads/{squad}/projects` | `panel-app.squads.projects.store` | `createSquadProject` | Capitão do squad | Os mesmos campos do admin; decisão sobre cada pessoa do projeto anterior, com retorno de ao menos 30 caracteres a quem não segue; ao menos um lugar, até 8 pessoas com o capitão; de 1 a 5 critérios por função aberta; candidaturas fechando numa data futura; nome inédito no squad |
+| `POST /app/squads/{squad}/projects` | `panel-app.squads.projects.store` | `createSquadProject` | Capitão do squad | Os mesmos campos do admin; decisão sobre cada pessoa do projeto anterior, com retorno de ao menos 30 caracteres a quem não segue; ao menos um lugar, até 8 pessoas com o capitão; de 1 a 5 critérios por função aberta (em 04/12: de 1 a 2 essenciais, ainda não implementado); candidaturas fechando numa data futura; nome inédito no squad |
 | `PATCH /admin/squads/{squad}/captain` | `panel-admin.squads.captain.update` | `changeCaptain` | Staff para alocar em vaga ou escolher sucessor no aviso; super admin para trocar | Cria um convite; motivo obrigatório ao trocar (ao menos 10 caracteres); um convite aberto por squad; novo capitão com GitHub vinculado; lugar livre no projeto |
 | `DELETE /admin/squads/captain-invitations/{invitation}` | `panel-admin.squads.captain-invitations.destroy` | `cancelCaptainInvitation` | Staff | Convite pendente ou agendado |
 | `PATCH /app/squads/captain-invitations/{invitation}` | `panel-app.squads.captain-invitations.update` | `acceptCaptainInvitation`, `declineCaptainInvitation` | Convidado | Convite pendente dele; aceitar fecha a participação atual e assume (ou agenda para a data de saída); recusar volta a Pedidos |
@@ -794,9 +947,9 @@ o prefixo `/app/squads/` com `{squad}`.
 | `POST /app/squads/{squad}/subcaptain-invitations` | `panel-app.squads.subcaptain-invitations.store` | `inviteSubcaptain` | Capitão | Votação fechada sem eleito; convidado do squad |
 | `PATCH /app/squads/{squad}/subcaptain-invitations` | `panel-app.squads.subcaptain-invitations.update` | `answerSubcaptainInvitation` | Convidado | Convite dele |
 | `DELETE /app/squads/{squad}/subcaptain` | `panel-app.squads.subcaptain.destroy` | `leaveSubcaptainRole` | Subcapitão | É o subcapitão |
-| `POST /app/squads/{squad}/members/{membership}/inactivity-messages` | `panel-app.squads.members.inactivity-messages.store` | `sendInactivityMessage` | Capitão ou super admin | 10 dias sem atividade (7 depois de um "Vou continuar") e nenhuma mensagem esperando resposta; não para o capitão nem para quem avisou a saída; texto com ao menos 20 caracteres aprovado pela moderação |
+| `POST /app/squads/{squad}/members/{membership}/inactivity-messages` | `panel-app.squads.members.inactivity-messages.store` | `sendInactivityMessage` | Capitão ou super admin | 10 dias sem atividade (7 depois de um "Vou continuar"; em 04/12 passa a 7 para todos, ainda não implementado) e nenhuma mensagem esperando resposta; não para o capitão nem para quem avisou a saída; texto com ao menos 20 caracteres aprovado pela moderação |
 | `PATCH /app/squads/{squad}/members/inactivity-message` | `panel-app.squads.members.inactivity-messages.update` | `answerInactivityMessage` | O próprio membro | Mensagem do capitão sem resposta; "Vou continuar" recomeça a contagem e soma uma repetição, "Quero sair" começa o aviso de saída |
-| `DELETE /app/squads/{squad}/members/{membership}` | `panel-app.squads.members.destroy` | `freeInactiveSeat` | Capitão ou super admin | 20 dias sem atividade; mensagem mandada no trecho atual e sem resposta há 3 dias; sem aviso de saída. Fecha com "Lugar livre por inatividade" |
+| `DELETE /app/squads/{squad}/members/{membership}` | `panel-app.squads.members.destroy` | `freeInactiveSeat` | Capitão ou super admin | 20 dias sem atividade (em 04/12 passa a 14, ainda não implementado); mensagem mandada no trecho atual e sem resposta há 3 dias; sem aviso de saída. Fecha com "Lugar livre por inatividade" |
 | `DELETE /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.destroy` | `removeMember` | Super admin | Motivo obrigatório |
 | `PATCH /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.update` | `reassignMember` | Super admin | Motivo; squad de destino com projeto ativo |
 | `PATCH /admin/squads/rules/{rule}` | `panel-admin.squads.rules.update` | `updateSquadRule` | Super admin | Regra com efeito no Hub; inteiro dentro do limite; valor diferente do atual; motivo com ao menos 10 caracteres |
@@ -969,3 +1122,66 @@ Funcionalidade: Squad nunca é apagado
     Então o log registra a saída com autor e motivo
     E as entregas aceitas de "Bruno" continuam no log e no histórico dele
 ```
+
+## Em aberto
+
+Nada aqui é regra. Cada item é proposta, ou o time ainda não decidiu. O que cada um respondeu em 04/12 está
+junto.
+
+**Teste de entrada**
+
+- O que é "mudar a natureza do teste" (por exemplo, o teste por nível de complexidade depois do MVP) e quem
+  decide.
+- Quem aprova a sugestão de issue feita por um membro de fora.
+
+**Projeto e funções**
+
+- Quais áreas do catálogo entram no MVP. O 7K sugeriu Análise de Dados, Infraestrutura, QA, DevOps,
+  Cybersecurity e PO (se o capitão não for o PO). Como a validação trata PO e QA.
+- O estado "descartado" do projeto que não tem como seguir contradiz "o projeto só encerra concluído". Falta
+  a Dandan confirmar.
+- O que acontece com a candidatura e a lista de espera quando o projeto é pausado. O 7K respondeu "Sim", sem
+  dizer a quê.
+- Se a staff encerra um projeto direto, sem conferir os critérios de aceite. O código deixa.
+
+**Saída, troca e afastamento do capitão**
+
+- O prazo de cada passo da sucessão do capitão. A sugestão é 2 dias; o time só decidiu "prazo curto".
+- Troca de capitão (proposta, em discussão): o motivo é obrigatório e fica só com a staff, e o histórico do
+  squad registra só a troca e a data ("Júlia assumiu como capitã em 04/12"). Ninguém do time contestou.
+- Capitão que pausou (Amanda, a única que respondeu): fica bloqueado de ser capitão de outro projeto, salvo
+  justificativa plausível.
+- Afastamento temporário, proposta da Dandan sem confirmação: quem pode ser interino (o subcapitão, alguém do
+  squad ou alguém que não está em nenhum squad; capitão ou membro de outro squad não pode); o prazo do
+  afastamento (por exemplo 30 dias, com uma prorrogação pela staff); no fim, a staff convida o interino para
+  ser capitão; o interino não pede encerramento por conclusão, espera o capitão.
+- Pausa e quem espera (Amanda, a única que respondeu): com o projeto pausado, as pessoas ficam livres para
+  participar de outro projeto da mesma área e perdem a vaga reservada no pausado; quem não achar pode esperar
+  a retomada; ao despausar, o Hub notifica quem estava no squad.
+
+**Inatividade**
+
+- A regra "Novo aviso depois de 'Vou continuar'" (7 dias): com o aviso em 7 dias para todos e a segunda
+  mensagem com os mesmos prazos, ela continua como regra à parte ou sai? Esta é uma lacuna deste documento, não
+  uma resposta do time.
+
+**Validação**
+
+- Quem não pode validar um pedido: `docs/validation.md` diz "ninguém do squad", e o código tira só quem é do
+  mesmo projeto. O 7K perguntou se um membro do squad pode validar outro ou se os validadores devem ser de
+  fora do squad.
+- "Retorno para crescer" no lugar de "ainda não" no resultado da indicação. Ninguém respondeu. Com a regra de
+  que nada fica escondido da pessoa, falta dizer quem lê esse retorno (esta segunda parte é lacuna deste
+  documento).
+
+**Perfil**
+
+- "Aberta a oportunidades": o selo público fica para depois do MVP. O interruptor que só a staff vê, já no
+  código, continua? A sugestão é continuar como está.
+
+**Interface**
+
+- Central de ajuda (ideia da Dandan, sem tela): ícone ao lado do sino e uma página com perguntas por tópico
+  (Squads, Candidatura, Inatividade, Validação, Perfil), com imagens e "Copiar como Markdown"; no fim,
+  "Ainda com dúvida?" manda para a fila de Pedidos. Descrições curtas; a explicação longa vai para um FAQ com
+  ícone de ajuda, só onde explica uma regra que a pessoa precisa entender para agir.
diff --git a/docs/staff.md b/docs/staff.md
new file mode 100644
index 0000000..d4aba54
--- /dev/null
+++ b/docs/staff.md
@@ -0,0 +1,283 @@
+# Staff e painel de administração
+
+Spec do painel `/admin` e dos papéis de staff do `PRODUCT.md` ("Papéis: membro, capitão de squad,
+validador, staff (administração) e super admin"). É o "documento complementar de administração" do domínio
+"Comunidade" (Administração: moderação, vagas, squads, validadores e conquistas manuais). Squads e validação
+têm as regras em [`squads.md`](./squads.md) e [`validation.md`](./validation.md); aqui está o painel, os
+papéis e o que cada tela faz. O que cada dado mostra a quem está em [`privacidade.md`](./privacidade.md).
+
+Conferido no código em 04/12/2026. Toda URL, ação e evento abaixo é do protótipo mockado e vale para o
+port no Laravel.
+
+**Decisões de 04/12/2026.** Onde o código ainda não faz o que o time decidiu, a regra leva a marca
+**Decidido em 04/12, ainda não implementado**. Proposta e o que não foi decidido ficam em
+[Em aberto](#em-aberto) e não valem como regra.
+
+## Resumo
+
+- A administração tem entrada própria, `/admin/login`, com sessão e cookie separados dos do membro. Entrar
+  em um nunca entra no outro. Só `admin` (staff) e `super-admin` entram.
+- Há três papéis de conta: **membro**, **staff** (`admin`) e **super admin**. Capitão e validador não são
+  papéis de conta: o capitão é por squad e o validador é uma habilitação.
+- Um quarto poder fica dentro da staff: **aprovar validadores**. Só o super admin e a staff que ele
+  qualificou o têm.
+- O painel tem seis grupos de telas: Visão geral e Usuários, Squads, Validação, Comunidade (Moderação) e
+  Sistema (GitHub e Configurações).
+- Toda decisão sobre pessoas leva motivo registrado, e o super admin sempre registra o dele no log do squad.
+- O painel não mostra uma linha do tempo geral de atividade, nem e-mails, nem papéis editáveis. Ver
+  [Ainda não implementado](#ainda-não-implementado).
+
+## Decisões
+
+| Tema | Decisão | Origem |
+| --- | --- | --- |
+| Entrada separada | Guard `admin` com sessão e cookie próprios. A sessão fica 14 dias sem uso | Código |
+| Quem entra | Só staff e super admin: "Esta entrada é só da administração. Membros entram pelo Hub." | Código |
+| Quem aprova validadores | O super admin e a staff que ele qualificou. Ser staff não basta | `PRODUCT.md`; código |
+| O super admin pode tudo | Inclusive trocar o capitão e tirar ou realocar membros, sempre com motivo no log do squad | `PRODUCT.md`; código |
+| Revisão do teste de entrada | Qualquer pessoa da staff. Vale para sempre e para qualquer squad | Time de produto, 04/12 |
+| Revisão do projeto do capitão | A staff aprova com um checklist antes de abrir as candidaturas, em 3 dias. Decidido em 04/12, ainda não implementado (ver [`squads.md`](./squads.md)) | Time de produto, 04/12 |
+| Prazo da staff para decidir um pedido | 3 dias, ajustável em Regras dos squads. Sem resposta, o pedido fica em destaque, e nada é aprovado sozinho | Time de produto, 04/12; código (`staff_request_days`) |
+| Motivo da saída do capitão | Fica só com a staff | Time de produto, 04/12 |
+| Canal de denúncias | Grupo pequeno designado da staff (2 ou 3 pessoas). O capitão nunca vê. Decidido em 04/12, sem tela (ver [`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md)) | Time de produto, 04/12 |
+| Remoção de publicação | Sempre com motivo. O autor vê o motivo; quem removeu fica só para a staff | `PRODUCT.md`; código |
+| Conquistas manuais | A staff concede, com motivo. Ainda não implementado | `PRODUCT.md`; `docs/achievements/spec.md` |
+| Vagas | A staff cadastra as vagas exclusivas. Ainda não implementado | `PRODUCT.md` |
+
+## Papéis
+
+| Papel | O que é | Como se torna |
+| --- | --- | --- |
+| Membro | Conta comum | Cadastro |
+| Capitão | Conduz um squad. Responde só pelo próprio squad | A staff o convida; ele aceita |
+| Validador | Habilitado por área para validar trabalho de fora do squad | Pedido aprovado por quem aprova validadores |
+| Staff | Administração da comunidade | Papel `admin` da conta. Hoje só vem do seed |
+| Staff qualificada | Staff que também aprova validadores | O super admin liga "Aprova validadores" em Validadores |
+| Super admin | Pode tudo | Papel `super-admin` da conta. Hoje só vem do seed |
+
+### O que cada papel faz
+
+| Ação | Staff | Staff qualificada | Super admin |
+| --- | --- | --- | --- |
+| Ver a lista de usuários, criar usuário de teste | Sim | Sim | Sim |
+| Remover usuário que não é staff | Sim (ver [Em aberto](#em-aberto)) | Sim | Sim |
+| Criar squad e projeto, alocar capitão de uma vaga ou sucessor | Sim | Sim | Sim |
+| Trocar um capitão em exercício | Não | Não | Sim, com motivo |
+| Tirar membro, realocar membro entre squads | Não | Não | Sim, com motivo |
+| Cancelar convite de capitão | Sim | Sim | Sim |
+| Decidir extensão de prazo e pedido de encerramento de projeto | Sim | Sim | Sim |
+| Encerrar um projeto direto | Sim | Sim | Sim |
+| Mudar as Regras dos squads | Não | Não | Sim, com motivo |
+| Merge do PR do teste de entrada (no GitHub) | Sim | Sim | Sim |
+| Aprovar ou recusar pedido de habilitação de validador, e mudança de área | Não | Sim | Sim |
+| Aprovar pausa ou saída de validador | Sim | Sim | Sim |
+| Mandar um pedido de validação a outro validador | Sim | Sim | Sim |
+| Suspender e reintegrar validador | Não | Não | Sim |
+| Qualificar ou tirar a qualificação de uma staff | Não | Não | Sim |
+| Abrir contestação de uma validação | Sim | Sim | Sim |
+| Decidir a segunda rodada de uma contestação | Não | Não | Sim |
+| Remover publicação e comentário do Feed | Sim | Sim | Sim |
+| Trocar o convite do WhatsApp | Sim | Sim | Sim |
+| Sincronizar com o GitHub | Sim | Sim | Sim |
+| Conceder conquista manual, cadastrar vaga | Sem tela | Sem tela | Sem tela |
+
+O super admin também é tratado como gestor de qualquer squad: lê candidaturas, entregas e o log com os
+motivos que só o squad lê. Cada ação dele sobre pessoas entra no log do squad com autor e motivo.
+
+## Telas
+
+| Rota | Tela | O que faz |
+| --- | --- | --- |
+| `/admin/login` | Entrar | Login da staff. Parâmetro `redirect` volta à tela de onde veio |
+| `/admin` | Visão geral | Conta os usuários cadastrados, a staff e os membros. Link para Usuários |
+| `/admin/users` | Usuários | Tabela de nome, e-mail, papel, "Aberto a oportunidades" e data de criação. "Novo usuário" cria um usuário de teste. "Remover" aparece só para quem não é staff |
+| `/admin/squads` | Squads | Lista os squads. Link para criar |
+| `/admin/squads/create` | Novo squad | Nome, descrição, capitão e brasão. Só aparecem contas com GitHub vinculado |
+| `/admin/squads/:squad` | Squad | Capitão, projetos, pessoas, inatividade, convites e ações do super admin |
+| `/admin/squads/:squad/projects/create` | Novo projeto | Projeto criado pela staff, sem revisão |
+| `/admin/squads/entry-tests` | Testes de entrada | PRs esperando revisão, os mais antigos primeiro, com aviso a partir de 7 dias. A revisão e o merge acontecem no GitHub |
+| `/admin/squads/requests` | Pedidos | Fila única: encerramento de projeto, extensão de prazo e alocação de capitão. Pendentes primeiro. O menu mostra o número de pendentes |
+| `/admin/squads/rules` | Regras dos squads | Os números dos squads, com histórico (autor, motivo e data). Só o super admin muda |
+| `/admin/validation/validators` | Validadores | Pedidos de habilitação, quem aprova, habilitados, pausa, saída e mudança de área |
+| `/admin/validation/queue` | Fila de validação | Capacidade, pedidos com validadores e fila |
+| `/admin/validation/records` | Validações registradas | Todos os registros. A rota antiga `/admin/validation/reviews` leva para cá |
+| `/admin/validation/contestations` | Contestações | Abrir e decidir contestações |
+| `/admin/community/moderation` | Moderação | Remove publicação e comentário do Feed, com motivo |
+| `/admin/system/github` | Integração GitHub | Estado do GitHub App, último webhook, última varredura e divergências. "Sincronizar agora" |
+| `/admin/system/settings` | Configurações | Convite do grupo do WhatsApp |
+
+A API também tem, só em modo debug e com a sessão da staff, `/api` (explorador das tabelas), `/api/tables`,
+`/api/github/manifest` e `/api/debug/mail`.
+
+### Usuários
+
+- Mostra todas as contas, de qualquer origem (Hub, Basement ou Job Finder).
+- "Aberto a oportunidades" é a opção que só a staff vê. Ela não aparece no perfil.
+- "Novo usuário" chama `createUsers` e cria uma conta de teste: nome sorteado, e-mail e usuário com um id,
+  e-mail confirmado, onboarding feito, área Full-stack e linguagem JavaScript. É atalho de desenvolvimento.
+- "Remover" chama `deleteUser`. A regra é: staff não é removida ("Pessoas da staff não podem ser
+  removidas."). Com a API, a ação não funciona (ver [Em aberto](#em-aberto)).
+
+### Squads, validação e comunidade
+
+As regras de cada tela estão nos documentos de domínio. O que vale para o painel:
+
+- **Squads e projetos:** `createSquad`, `createProject`, `changeCaptain`, `cancelCaptainInvitation`,
+  `decideProjectExtension`, `closeProject`, `decideProjectEnd`, `removeMember`, `reassignMember`,
+  `updateSquadRule`. O capitão chega por convite: a pessoa aceita ou recusa, e a recusa vira pedido na fila.
+  O motivo da troca de um capitão em exercício tem ao menos 10 caracteres.
+- **Regras dos squads:** os números configuráveis ficam todos nesta tela (por exemplo, prazo da staff,
+  tamanho do squad, janela de candidaturas, prazos de inatividade e de votação). Mudar um número vale só
+  para processos que começam depois e exige motivo de ao menos 10 caracteres. Algumas regras ainda não têm
+  efeito e a ação recusa: "Esta regra ainda não tem efeito no Hub."
+- **Validadores:** `approveValidator` (por área), `declineValidator` (com motivo, justificativa e como
+  melhorar; a pessoa pode pedir de novo em 30 dias), `decideAreaChange`, `approveValidatorStepBack`
+  (pausa ou saída), `suspendValidator`, `reinstateValidator`, `setValidatorApprover`.
+- **Fila:** `reassignValidationRequest` manda um pedido já atribuído a outro validador elegível.
+- **Contestações:** `openContestation` e `decideContestation` (manter o registro ou corrigi-lo; só o super
+  admin decide).
+- **Moderação:** `removePost` e `removeComment`. O motivo tem ao menos 20 caracteres porque o autor o lê. A
+  publicação já removida não sai de novo: "Esta publicação já saiu do Feed."
+
+### Integração GitHub
+
+- Mostra o selo "Ativo" ou "Não configurado", a organização, o último webhook, a última varredura e as
+  divergências (mudanças feitas à mão no GitHub que o Hub não pediu). "Atrasado" aparece quando o último
+  webhook é mais de um dia mais velho que a última varredura.
+- "Sincronizar agora" (`syncGithub`) pede uma varredura. A API a enfileira; com o App configurado ela
+  reconcilia repositórios, cartões, acessos e PRs de teste. O resultado fica na página: "Varredura
+  agendada. As divergências somem quando ela reaplicar o que o Hub decidiu."
+- Como o GitHub funciona por dentro está em [`integracoes.md`](./integracoes.md).
+
+### Configurações
+
+- Hoje só o convite do grupo do WhatsApp. Aceita um link que comece com `https://chat.whatsapp.com/`, ou
+  vazio para tirar o convite do Hub. Mostra quando e por quem foi a última troca.
+- Erros: "Use um convite de grupo do WhatsApp, que começa com https://chat.whatsapp.com/" e "Só a staff
+  troca o convite."
+
+## Rotas e ações
+
+| Ação (nome) | Função | Quem |
+| --- | --- | --- |
+| `panel-admin.session.store` | `login` | Visitante da administração |
+| `panel-admin.session.destroy` | `logout` | Staff |
+| `panel-admin.users.store` | `createUsers` | Staff |
+| `panel-admin.users.destroy` | `deleteUser` | Staff |
+| `panel-admin.squads.store` | `createSquad` | Staff |
+| `panel-admin.squads.projects.store` | `createProject` | Staff |
+| `panel-admin.squads.captain.update` | `changeCaptain` | Staff; o super admin para trocar capitão em exercício |
+| `panel-admin.squads.captain-invitations.destroy` | `cancelCaptainInvitation` | Staff |
+| `panel-admin.squads.projects.extensions.update` | `decideProjectExtension` | Staff |
+| `panel-admin.squads.projects.update` | `closeProject` | Staff |
+| `panel-admin.squads.projects.end-requests.update` | `decideProjectEnd` | Staff |
+| `panel-admin.squads.members.destroy` | `removeMember` | Super admin |
+| `panel-admin.squads.members.update` | `reassignMember` | Super admin |
+| `panel-admin.squads.rules.update` | `updateSquadRule` | Super admin |
+| `panel-admin.validator-applications.update` | `approveValidator`, `declineValidator` | Quem aprova validadores |
+| `panel-admin.validators.update` | `suspendValidator`, `reinstateValidator` | Super admin |
+| `panel-admin.validators.pause.update` e `panel-admin.validators.exit.update` | `approveValidatorStepBack` | Staff |
+| `panel-admin.validators.area-change.update` | `decideAreaChange` | Quem aprova validadores |
+| `panel-admin.users.validator-approval.store` e `.destroy` | `setValidatorApprover` | Super admin |
+| `panel-admin.validation-requests.update` | `reassignValidationRequest` | Staff |
+| `panel-admin.contestations.store` | `openContestation` | Staff |
+| `panel-admin.contestations.update` | `decideContestation` | Super admin |
+| `panel-admin.posts.destroy` e `panel-admin.posts.comments.destroy` | `removePost`, `removeComment` | Staff |
+| `panel-admin.system.github.sync.store` | `syncGithub` | Staff |
+| `panel-admin.community-settings.update` | `updateWhatsappInvite` | Staff |
+
+A API confere o guard: toda ação de `panel-admin` exige a sessão `admin` de uma conta de staff (401 "Entre na
+administração.", 403 "Só a administração."). Depois confere que o primeiro parâmetro `userId`, `actorId`,
+`memberId` ou `validatorId` é o usuário logado (403 "Esta ação é de outra conta."). Cada ação refaz a
+checagem de papel e devolve `MockError` com a mensagem ("Só a staff faz isso.", "Só o super admin faz
+isso.", "Só quem o super admin qualificou aprova validadores.").
+
+### Eventos de medição
+
+`squad_created`, `squad_captain_invited`, `squad_captain_changed`, `squad_member_removed`,
+`squad_member_reassigned`, `squad_rule_updated`, `squad_project_extension_decided`,
+`squad_project_end_approved`, `squad_project_end_refused`, `squad_project_closed`,
+`validator_application_decided`, `validator_approver_updated`, `validation_contestation_decided`,
+`feed_post_removed`, `feed_comment_removed`. Os de squad e validação estão em [`squads.md`](./squads.md) e
+[`validation.md`](./validation.md); o catálogo está em [`metricas.md`](./metricas.md).
+
+## Quem vê o quê
+
+- A sessão `admin` recebe o estado inteiro da API: todos os usuários (com e-mail e data de nascimento), as
+  matrizes, os eventos de medição, as revisões do perfil e o log completo de squads, com os motivos. Nenhuma
+  tela do painel mostra a data de nascimento, as matrizes nem os eventos.
+- O membro nunca recebe o que a staff recebe a mais. Ver o quadro em [`privacidade.md`](./privacidade.md).
+- Quem removeu uma publicação fica só para a staff. O motivo da saída de um capitão é só da staff.
+- As notificações são de quem as recebe, até as da staff: ninguém lê o sino de outra pessoa.
+
+## Estados e erros esperados
+
+- **Sem sessão de staff:** o painel redireciona para `/admin/login?redirect=`.
+- **Login de membro no `/admin`:** "Esta entrada é só da administração. Membros entram pelo Hub." Senha
+  errada: "E-mail ou senha inválidos."
+- **Perde o papel de staff:** o painel fecha para a conta logo que o papel muda.
+- **Lista vazia:** "Nenhum usuário cadastrado.", "Nenhum PR esperando revisão.", "Nenhuma divergência.",
+  "Nenhum convite cadastrado ainda."
+- **Remover staff:** o botão não aparece. Chamada direta devolve "Pessoas da staff não podem ser removidas."
+- **Papel insuficiente:** a tela esconde o botão e a ação recusa com a mensagem do papel.
+- **GitHub não configurado:** selo "Não configurado".
+- **Pedido sem resposta no prazo da staff:** fica em destaque na fila de Pedidos; nada é aprovado sozinho.
+
+## Ações de debug
+
+Visão geral: "Zerar usuários" (estado vazio). Usuários: "Criar 10 usuários" e "Remover um admin (erro
+esperado)". Configurações: preencher convite válido, link que não é do WhatsApp (erro esperado) e esvaziar
+o campo. Integração GitHub: "Gerar divergência de acesso" e "Webhook atrasado 2 dias". Testes de entrada:
+abrir um PR de teste e fazer o merge do mais antigo. As demais telas registram as próprias ações.
+
+## Em aberto
+
+Não são regra. Cada item diz o que o código faz hoje.
+
+- **Excluir usuário falha.** Conferido numa API local em modo debug: `deleteUser(userId)` devolve "Esta
+  ação é de outra conta." mesmo para uma conta recém-criada e sem registros, porque o primeiro parâmetro se
+  chama `userId` e a API o trata como a conta de quem age. Sem a API, no navegador puro, a ação remove da
+  lista. O levantamento de lacunas diz ainda que a exclusão falha por chave estrangeira em quem tem
+  registros. Em qualquer caso, a exclusão não pede motivo e não anonimiza as validações. Falta decidir como
+  a staff exclui uma conta (motivo, anonimização, o que fica no log do squad) e como o pedido do membro por
+  e-mail chega até ela.
+- **"Novo usuário".** Cria uma conta de teste com e-mail confirmado. É atalho de desenvolvimento, mas está na
+  tela de Usuários. Falta decidir se sai do painel antes do lançamento.
+- **Como alguém vira staff ou super admin.** Hoje só o seed define o papel; nenhuma tela o troca. Falta
+  decidir quem promove e como, e quem qualifica quem aprova validadores além do toggle em Validadores.
+- **Quem concede conquista manual** e com que limite (pergunta aberta da spec de conquistas). Hoje ninguém.
+- **Grupo da staff do canal de denúncias.** O time decidiu 2 ou 3 pessoas designadas. O código não tem como
+  designá-las nem uma tela.
+- **"Aberta a oportunidades".** O interruptor que só a staff vê, e a coluna em Usuários, continuam? A
+  sugestão do time é manter como está. Sem decisão.
+- **Personificar um usuário.** `PRODUCT.md` e o levantamento de lacunas tratam como ideia. Existe só como
+  atalho de debug ("Entrar como …"), que muda o store direto e só funciona com `HUB_DEBUG=1`. Sem decisão
+  sobre existir em produção, com quais limites e com que registro.
+- **Moderação além do Feed.** Hoje cobre só o Feed. Ficam de fora o Showcase, os retornos e a publicação
+  mostrada só no perfil.
+- **Advertência e suspensão de membro.** Os termos descrevem advertência, suspensão e exclusão por conduta.
+  Não há ação para as duas primeiras. O código só suspende validador.
+- **Quem aprova a sugestão de issue de um membro de fora** (teste de entrada). Em aberto na decisão de 04/12.
+- **Staff e validadores.** `docs/validation.md` diz que um membro do squad não pode validar ninguém do
+  squad; o código tira só quem é do mesmo projeto. Pergunta do 7K sem decisão.
+- **Staff vê tudo pela API.** A sessão `admin` recebe o estado inteiro, incluindo a data de nascimento e as
+  matrizes, e nenhuma tela mostra isso. Falta decidir se a API deve cortar o que o painel não usa.
+- **Confirmação do prazo de 3 dias.** O número existe em Regras dos squads (`staff_request_days`), mas a
+  revisão do projeto do capitão, que é o pedido que mais depende dele, ainda não existe.
+
+## Ainda não implementado
+
+- **Atividade.** Uma tela de atividade da administração (linha do tempo do que a staff fez). Hoje só há os
+  eventos de medição, legíveis no explorador `/api` em modo debug, e o log de cada squad.
+- **E-mails.** Uma tela das mensagens enviadas e pendentes. Hoje só `/api/debug/mail`, em modo debug.
+- **Papéis e times.** Uma tela para ver e mudar papéis. O `AGENTS.md` lista `roles` e `teams` entre as
+  features da administração do Laravel, mas o protótipo não as tem.
+- **Docs.** Uma tela de documentação na administração, também listada no `AGENTS.md`. O protótipo não a tem.
+- **Excluir usuário** com motivo e anonimização das validações, funcionando com a API.
+- **Conceder conquistas manuais** ("Evento He4rt" e "Da comunidade para a comunidade"), com motivo.
+- **Cadastrar vagas exclusivas.**
+- **Revisão do projeto do capitão** com checklist e prazo de 3 dias. Decidido em 04/12.
+- **Canal de denúncias e pedidos** da pessoa, com a fila só do grupo da staff. Decidido em 04/12.
+- **Lista "Para publicar"** do Mural na staff e anúncio automático de reabertura de candidaturas. São
+  anotações da Dandan de 04/12, não regra (ver [`mural.md`](./mural.md)).
+- **Trocar o convite do WhatsApp com registro de histórico.** Hoje só guarda a última troca.
````
