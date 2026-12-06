---
area: integracoes
tipo: Correção da spec
orb: Backend relacional com autenticação
specs: [docs/integracoes.md]
commit_conferido: a7857738b51c1530d561e4335ab823bfe6409f3e
---

# Login e vínculo com Discord e Google pelo OAuth do provedor

## O que mudou

O commit publicou a versão de `docs/integracoes.md` identificada pelo patch integral abaixo. Adições, exclusões, decisões e pendências estão preservadas literalmente, inclusive textos depois corrigidos. A spec já existia nesta data; este arquivo apenas reconstrói seu registro.

## Por quê

Reconstrução histórica a partir do Git, sem atribuir uma nova decisão ao time. O timestamp do nome é a data de autoria real (`%ad`) do commit, convertida para Brasília: 2026-12-04T21:06:24-03:00. A data de commit (`%cI`) é 2026-12-05T00:06:25Z; não substitui a data de autoria nem a data de uma reunião. A reconstrução foi feita em 2026-12-06.

Fonte: [`a785773`](https://github.com/he4rt/hub-design/commit/a7857738b51c1530d561e4335ab823bfe6409f3e). O conteúdo abaixo retrata aquela revisão, não garante que a regra histórica continue vigente; o estado atual está nas specs.

## Specs atualizadas

- `docs/integracoes.md`

## Evidência preservada

````diff
diff --git a/docs/integracoes.md b/docs/integracoes.md
index 7246b7f..7873a49 100644
--- a/docs/integracoes.md
+++ b/docs/integracoes.md
@@ -22 +22 @@ port no Laravel.
-| Discord e Google (login e vínculo) | **Simulado**. A tela abre uma janela que finge o consentimento. Fora do modo debug a API recusa |
+| Discord e Google (login e vínculo) | **OAuth real implementado, sem credenciais**. Cada botão vai ao provedor (`/api/oauth/<provedor>/start`) e volta pelo callback. Sem `DISCORD_OAUTH_CLIENT_ID/SECRET` ou `GOOGLE_OAUTH_CLIENT_ID/SECRET`, a API mostra "login não configurado". Não testado com um provedor de verdade |
@@ -107,161 +107,12 @@ port no Laravel.
-- **Login e cadastro.** Os botões abrem um diálogo "Discord (simulado)" ou "Google (simulado)": "Este
-  protótipo não fala com o Discord de verdade. Escolha a conta que ele devolve." A pessoa escolhe um
-  e-mail novo, uma conta existente com e-mail confirmado ou uma conta cujo e-mail o provedor não confirmou,
-  para exercitar os três casos do login social.
-- **Fora do modo debug** a API recusa `socialLogin` ("Autentique pelo próprio provedor.") e o vínculo de
-  Discord e Google em Configurações ("Vincule a conta pelo próprio provedor."). Os botões continuam na
-  tela.
-- **Vínculo em Configurações.** No debug, "Conectar" grava o nome de usuário do Hub como login do
-  provedor. Não há OAuth real.
-- **Canal da comunidade.** O Discord também é um link: a landing tem "Entrar no Discord"
-  (`discord.gg/he4rt`) e o Mural e a landing mostram os canais da He4rt (Instagram, Twitch, Discord, X, DEV
-  e LinkedIn). O Discord mantém as calls diárias; nada no código lê mensagem, voz ou presença dele.
-
-## LinkedIn
-
-- Aparece em Configurações › Contas vinculadas e vale 8 pontos da completude do perfil.
-- O vínculo é **declarado**: no debug, "Conectar" grava o nome de usuário do Hub como `linkedin`; na
-  adesão de validador, a pessoa informa `https://linkedin.com/in/seu-perfil` e o Hub extrai o nome do
-  endereço. Não há OAuth nem conferência de que a conta é da pessoa.
-- Fora do modo debug o vínculo de LinkedIn é o único que a API deixa passar sem o provedor.
-- O link aparece no cabeçalho do perfil público como `linkedin.com/in/<nome>`.
-- O `PRODUCT.md` exige LinkedIn e GitHub vinculados para o validador. O código trata o LinkedIn como
-  requisito, e o vínculo é simulado. Ver [Em aberto](#em-aberto).
-- O LinkedIn da He4rt (`linkedin.com/company/he4rt`) é só um link nos canais da comunidade.
-
-## Basement
-
-- Produto de cursos da comunidade. Compartilha o cadastro com o Hub.
-- **No código:** a conta tem `origin: 'basement'` (no seed, `carla@basement.dev`). Ela entra no Hub com a
-  mesma senha, e o onboarding mostra "Sua conta He4rt foi criada na Basement. Faltam só algumas perguntas
-  para o Hub." e abre na primeira pergunta sem resposta. O login mostra "Já tem conta na Basement ou no
-  Job Finder? Entre com ela."
-- **Cursos concluídos** entram na trajetória como curso ou certificação com origem "Basement" (selo
-  "Basement", "Concluído na Basement"). O conteúdo vem da origem e não se edita nem se remove; muda só a
-  visibilidade. Hoje são registros do seed. Nenhuma integração os cria.
-- O Hub não vende curso. Dois textos do onboarding e do cadastro apontam para a Basement ("Para estudar, a
-  Basement tem os cursos da comunidade"); os links são âncoras vazias.
-- **Não existe:** chamada à API da Basement, sincronização de dados entre os produtos, criação de conta no
-  Hub quando a pessoa se cadastra na Basement, nem eventos de curso. A conquista "Aluno da Basement" lê
-  só esses registros do seed.
-
-## Job Finder (Vagalupa)
-
-- Produto de preparação para candidaturas externas. Compartilha o cadastro com o Hub.
-- **No código:** a conta tem `origin: 'job-finder'` (no seed, `pedro@jobfinder.dev`, que já respondeu o
-  objetivo e as áreas). O onboarding abre onde ela parou.
-- O nome Vagalupa não aparece no código nem no `PRODUCT.md`. Só o levantamento de lacunas de 04/12 chama o
-  Job Finder de "Job Finder (Vagalupa)".
-- **Não existe:** chamada à API do Job Finder, vagas exclusivas, candidatura com consentimento (`job_viewed`
-  e `job_applied` não disparam), a conquista "Pronto para candidatura" (sem regra) e qualquer envio de
-  perfil a empresa.
-- O texto "Para se candidatar, o Job Finder ajuda a preparar currículo e entrevistas" tem a mesma âncora
-  vazia da Basement.
-
-## E-mail
-
-- **Mensagens de conta:** recuperar senha e confirmar e-mail. Cada pedido gera um link novo e invalida o
-  anterior do mesmo tipo. O link guarda só o resumo do token (`sha256`), vale 60 minutos e é de uso único.
-  Recuperar a senha encerra as sessões `web` da pessoa.
-- **Caixa local.** As mensagens ficam numa caixa SQLite separada (`<banco>.mail.sqlite`), com permissão só
-  do dono, que `/api/state` e o explorador não mostram. No modo debug, a staff lê as mensagens em
-  `/api/debug/mail`.
-- **Envio externo.** Só com `MAIL_TRANSPORT=resend`, `MAIL_RESEND_API_KEY`, `MAIL_FROM` e `APP_URL` HTTPS.
-  A API tenta até cinco vezes, com espera crescente, e nunca guarda o corpo da resposta do provedor. O
-  provedor aceitar a mensagem não prova que ela chegou à caixa da pessoa. Sem essa configuração, nenhuma
-  mensagem sai.
-- **Falha.** Se a caixa não está disponível: "Não foi possível registrar a mensagem. Tente novamente mais
-  tarde." Link expirado ou usado: "Este link expirou ou já foi usado. Peça um novo."
-- **Resposta igual.** O formulário "Esqueci a senha" responde o mesmo para conta que existe e que não
-  existe.
-- **Confirmação de e-mail.** A ação e a rota existem; nenhuma tela as chama (ver
-  [`identidade-e-perfil.md`](./identidade-e-perfil.md)).
-- **Notificações.** O sino do Hub é interno (tabela `notifications`) e não manda e-mail. As do Mural gravam a
-  preferência e não enviam nada (ver [`mural.md`](./mural.md) e
-  [`notificacoes-e-ajuda.md`](./notificacoes-e-ajuda.md)).
-
-## Medição de uso
-
-- `track()` grava cada evento na tabela `analytics_events` e no log de debug. Nenhum evento sai do Hub.
-- **PostHog e Clarity não estão integrados**: sem biblioteca, sem chave, sem mascaramento de gravação de
-  sessão. O aviso de coleta (`/app/usage-data`) e os termos dizem que a coleta é ativa e mascarada. Ver
-  [`metricas.md`](./metricas.md) e [Em aberto](#em-aberto).
-
-## Outras integrações
-
-- **WhatsApp.** O convite do grupo oficial é cadastrado pela staff em `/admin/system/settings`. Precisa
-  começar com `https://chat.whatsapp.com/`. Aparece nos links do Mural e no fim do cadastro. Sem convite, some.
-- **dev.to.** Artigos da trajetória aceitam só `https://dev.to/<autor>/<artigo>`. O Hub não lê o artigo.
-- **Redes da He4rt.** Instagram, Twitch, Discord, X, DEV e LinkedIn são links fixos em
-  `src/components/community-channels.tsx`.
-
-## Rotas e ações
-
-| Rota (API) | O que faz | Quem |
-| --- | --- | --- |
-| `GET /api/github/oauth/start` e `/api/github/oauth/callback` | Login e vínculo com GitHub | Visitante ou membro |
-| `POST /api/github/webhook` (e `POST /webhooks/github`) | Recebe os webhooks assinados | O GitHub |
-| `GET /api/github/manifest`, `/api/github/manifest/callback` | Cria o GitHub App | Staff, só no debug |
-| `GET /api/github/jobs` | Lista os trabalhos da fila | Staff |
-| `GET /api/auth/email/verify`, `POST /api/auth/email/verify` | Confirma o e-mail pelo link | Quem tem o link |
-| `GET /api/debug/mail` | Lê a caixa local | Staff, só no debug |
-
-| Ação (nome) | Função | Quem |
-| --- | --- | --- |
-| `panel-app.social-session.store` | `socialLogin` | Callback do provedor; recusada no navegador fora do debug |
-| `panel-app.settings.linked-accounts.store` e `.destroy` | `connectAccount`, `disconnectAccount` | Dono da conta |
-| `panel-app.settings.github-suggestion.update` e `.destroy` | `resolveGithubSuggestion` | Dono da conta |
-| `panel-admin.system.github.sync.store` | `syncGithub` | Staff |
-| `panel-admin.community-settings.update` | `updateWhatsappInvite` | Staff |
-| `github.webhook.*` | `src/mocks/github.ts` | O worker; no debug, a tela |
-
-Eventos: `account_linked` (com o provedor). Os de squad que dependem do GitHub (`squad_test_submitted`,
-`squad_test_approved`, `squad_joined`, `delivery_accepted`) estão em [`squads.md`](./squads.md).
-
-## Quem vê o quê
-
-| Dado | Dono | Outros membros | Visitante | Staff |
-| --- | --- | --- | --- | --- |
-| Contas vinculadas (provedor e usuário) | Todas | Só de perfil publicado | Só de perfil publicado | Todas |
-| Link do GitHub e do LinkedIn | Sim | Perfil publicado | Perfil publicado | Sim |
-| Estado do GitHub App, divergências, repositórios | Não | Não | Não | Sim |
-| Caixa de e-mail | Só o próprio link | Não | Não | Só no debug |
-| Segredos do App e do OAuth | Nunca | Nunca | Nunca | Nunca. Ficam no servidor |
-
-## Estados e erros esperados
-
-- **GitHub não configurado:** "GitHub não configurado. O GitHub App do Hub ainda não foi criado." na rota
-  de login; o painel da staff mostra "Não configurado".
-- **Login com GitHub expirado ou de outro navegador:** "Este login com GitHub expirou."
-- **GitHub sem confirmar a identidade:** "O GitHub não confirmou o login."
-- **Webhook inválido:** 401 "Assinatura inválida.", 400 sem identificação ou com JSON inválido; repetido,
-  responde `duplicate`.
-- **GitHub atrasado:** "Atrasado" quando o último webhook é mais antigo que a última varredura em mais de 1
-  dia.
-- **Divergência:** mudança feita à mão no GitHub que o Hub não pediu; "Sincronizar agora" reaplica o que o
-  Hub decidiu.
-- **Provedor falhou:** a ação do Hub permanece, e o trabalho tenta de novo.
-
-## Ações de debug
-
-Login: "Preencher conta da Basement" e "Preencher conta do Job Finder". Onboarding: sem ações
-sobre o GitHub. Integração GitHub (staff): "Gerar divergência de acesso" e "Webhook atrasado 2 dias".
-Testes de entrada (staff) e telas de squad: ações que simulam `pull_request`, `organization.member_added` e
-`projects_v2_item`. As que mudam o estado direto só funcionam com `HUB_DEBUG=1`.
-
-## Em aberto
-
-Não são regra. Cada item diz o que o código faz hoje.
-
-- **Fonte oficial única da identidade.** O `PRODUCT.md` diz que há uma fonte oficial compartilhada, sem
-  cópia divergente. O Hub guarda a conta numa tabela própria e a origem é um campo. Falta decidir quem é a
-  fonte (um serviço de identidade, ou o Hub) e como a conta de um produto chega aos outros.
-- **18+ para contas da Basement e do Job Finder.** O cadastro do Hub confere a idade; o login de uma conta
-  vinda de lá não confere (levantamento de lacunas).
-- **Complemento da conta.** O `PRODUCT.md` fala em "pequenas complementações quando necessário". Hoje o
-  onboarding pergunta objetivo, áreas, ponto de partida e linguagens a quem veio de fora. Falta dizer quais
-  campos viram obrigatórios na identidade comum.
-- **Basement e Job Finder: contrato.** Sem API, evento, fila ou formato de dados definidos. Falta decidir o
-  que cada um manda ao Hub (cursos concluídos, preparação concluída) e o que o Hub devolve.
-- **Job Finder (Vagalupa).** O nome só aparece no levantamento de lacunas. Falta confirmar se é o nome do
-  Job Finder.
+- **Login e cadastro (decidido em 04/12: o login com Discord e Google existe).** Cada botão leva ao provedor
+  (`GET /api/oauth/{discord|google}/start?mode=login|link&redirect=/app/...`, em `server/social-oauth.ts`) e o
+  provedor devolve a pessoa em `/api/oauth/{provedor}/callback`. O callback roda as mesmas ações do GitHub
+  (`socialLogin`, `connectAccount`) com a identidade que o provedor devolveu, então as regras ficam nas ações:
+  e-mail de conta existente e confirmado vincula e entra; não confirmado pede a senha; e-mail novo segue ao
+  cadastro. O estado do fluxo fica preso a um cookie do navegador, e o `redirect` só aceita caminhos de `/app`.
+- **Credenciais.** `DISCORD_OAUTH_CLIENT_ID`, `DISCORD_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_CLIENT_ID` e
+  `GOOGLE_OAUTH_CLIENT_SECRET`, mais `HUB_PUBLIC_URL`. A URL de retorno a cadastrar em cada provedor é
+  `<HUB_PUBLIC_URL>/api/oauth/discord/callback` e `<HUB_PUBLIC_URL>/api/oauth/google/callback`. Sem as
+  credenciais, o botão abre uma página dizendo que o login não foi configurado. Ainda não testado contra um
+  provedor real.
+- **Vínculo em Configurações.** "Conectar" também vai ao provedor. O diálogo simulado saiu.
@@ -270,2 +121,2 @@ Não são regra. Cada item diz o que o código faz hoje.
-- **Discord e Google.** Aparecem nas telas de login e cadastro e falham fora do modo debug. Falta decidir se
-  os botões saem até existir OAuth real, ou se o OAuth entra antes do lançamento.
+- **Discord e Google.** O OAuth está escrito e falta criar o app em cada provedor, cadastrar a URL de retorno e
+  definir as credenciais na API. Sem isso o botão mostra "login não configurado".
````
