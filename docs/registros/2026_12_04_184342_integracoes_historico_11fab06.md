---
area: integracoes
tipo: Criação
orb: Backend relacional com autenticação
specs: [docs/integracoes.md]
commit_conferido: 11fab06d83a0905fb9589f22dd87f3b45638b57b
---

# Documentação por domínio e decisões do time de 04/12

## O que mudou

O commit publicou a versão de `docs/integracoes.md` identificada pelo patch integral abaixo. Adições, exclusões, decisões e pendências estão preservadas literalmente, inclusive textos depois corrigidos. A spec já existia nesta data; este arquivo apenas reconstrói seu registro.

## Por quê

Reconstrução histórica a partir do Git, sem atribuir uma nova decisão ao time. O timestamp do nome é a data de autoria real (`%ad`) do commit, convertida para Brasília: 2026-12-04T18:43:42-03:00. A data de commit (`%cI`) é 2026-12-04T21:43:42Z; não substitui a data de autoria nem a data de uma reunião. A reconstrução foi feita em 2026-12-06.

Fonte: [`11fab06`](https://github.com/he4rt/hub-design/commit/11fab06d83a0905fb9589f22dd87f3b45638b57b). O conteúdo abaixo retrata aquela revisão, não garante que a regra histórica continue vigente; o estado atual está nas specs.

## Specs atualizadas

- `docs/integracoes.md`

## Evidência preservada

````diff
diff --git a/docs/integracoes.md b/docs/integracoes.md
new file mode 100644
index 0000000..34302cc
--- /dev/null
+++ b/docs/integracoes.md
@@ -0,0 +1,298 @@
+# Integrações
+
+Spec das integrações do `PRODUCT.md` ("A identidade tem uma fonte oficial única", "Integrações preservam
+origem, integridade e histórico dos dados"). É o "documento complementar de integrações" que o
+`PRODUCT.md` cita. Para cada integração: o que é real, o que é simulado e o que não existe. O login e o
+perfil estão em [`identidade-e-perfil.md`](./identidade-e-perfil.md), o painel do GitHub em
+[`staff.md`](./staff.md) e o fluxo de squads sobre o GitHub em [`squads.md`](./squads.md).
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
+| Integração | Hoje no código |
+| --- | --- |
+| GitHub App da He4rt (repositórios, boards, convites, webhooks) | **Real**, quando as credenciais do App existem. Sem elas, nada acontece no GitHub e os webhooks só são simulados no modo debug |
+| Login e vínculo com GitHub (OAuth) | **Real**, quando há OAuth App ou GitHub App configurado. Sem configuração, a rota avisa que o GitHub não está configurado |
+| Discord e Google (login e vínculo) | **Simulado**. A tela abre uma janela que finge o consentimento. Fora do modo debug a API recusa |
+| LinkedIn | **Simulado**. O vínculo é declarado, sem OAuth |
+| Basement | **Só a origem da conta**, simulada no seed. Cursos concluídos entram como registros de exemplo |
+| Job Finder (Vagalupa) | **Só a origem da conta**, simulada no seed |
+| E-mail (recuperar senha, confirmar e-mail) | **Real**, com caixa local; envio externo só com Resend configurado |
+| PostHog e Clarity | **Não integrados**. Os eventos só gravam numa tabela local |
+| WhatsApp e demais canais | Links. O convite do WhatsApp é cadastrado pela staff |
+| dev.to | Só o formato do link do artigo. Nenhuma leitura |
+
+## Decisões
+
+| Tema | Decisão | Origem |
+| --- | --- | --- |
+| Identidade única | Hub, Basement e Job Finder usam o mesmo cadastro; a conta criada em qualquer um entra nos outros; os dados ficam sincronizados nos três | `PRODUCT.md` |
+| Indisponibilidade de parceiro | Não compromete registros já consolidados | `PRODUCT.md` |
+| Produtos separados | Basement dá os cursos e o Job Finder prepara candidaturas; o Hub não é dono de nenhum dos dois | `PRODUCT.md` |
+| GitHub | Obrigatório no `PRODUCT.md` para todos. Decidido em 04/12 (consenso): só para entrar em squad, se candidatar e pedir validação. Ainda não implementado: o onboarding exige o vínculo | Time de produto, 04/12 |
+| Ambiente de trabalho dos squads | O GitHub App da He4rt cria o repositório e o board na organização; os webhooks trazem as tarefas de volta | `docs/squads.md` |
+| Falha no GitHub | Nunca desfaz uma ação do Hub: vira divergência na página de integração da staff | Código |
+| Identidade do GitHub | A conta é reconhecida pelo id numérico. Um nome de usuário antigo nunca transfere evidência ao novo dono | Código |
+| Login social | O provedor devolve a identidade; só o e-mail confirmado pelo provedor vincula sozinho | Código |
+| E-mail | Link com validade de 60 minutos e uso único; o provedor aceitar a mensagem não prova a entrega | Código |
+| Medição | PostHog e Clarity desde o primeiro dia, com dados pessoais mascarados | `PRODUCT.md`; `PRODUCT_METRICS.md` |
+
+## GitHub
+
+### O que é real
+
+- **GitHub App da He4rt.** Criado pelo fluxo de manifest (`/api/github/manifest`, só no modo debug e com
+  sessão da staff). O GitHub devolve as credenciais, a API as guarda em
+  `~/.config/he4rt-hub/github-app.json` (ou nas variáveis `GITHUB_APP_ID`, `GITHUB_CLIENT_ID`,
+  `GITHUB_CLIENT_SECRET`, `GITHUB_PRIVATE_KEY`, `GITHUB_WEBHOOK_SECRET`) e a pessoa instala o App na
+  organização. O App é privado à organização.
+- **Organização.** `VITE_GITHUB_ORG`, padrão `he4rt`. O teste de entrada usa `<organização>/primeiro-commit`
+  como exemplo, mas o Hub varre todos os repositórios da organização atrás de PRs de teste.
+- **Permissões do App:** administração, conteúdo e pull requests (escrita), membros (escrita), projetos da
+  organização (escrita), issues e metadados (leitura) e e-mails (leitura).
+- **Ao criar um projeto** o Hub enfileira o provisionamento: cria o repositório a partir de
+  `<organização>/template-squad` quando existe (senão, um repositório vazio) ou vincula um repositório
+  existente, e cria o board (GitHub Projects v2) com as colunas e os campos do Hub. Um repositório
+  vinculado que não existe não é recriado.
+- **Ao aceitar uma candidatura** o Hub convida a pessoa para a organização e para o time do squad. Quando
+  a pessoa aceita, o webhook ativa a participação.
+- **Ao aceitar uma entrega** o Hub atualiza o README do projeto com o crédito de quem fez.
+- **Webhooks** (`POST /api/github/webhook`): aceitos só com assinatura HMAC SHA-256 válida
+  (`X-Hub-Signature-256`). A API grava a entrega na fila antes de responder 202, então um reinício não perde
+  entrega aceita. Eventos tratados: `pull_request` (teste de entrada e entregas), `pull_request_review`,
+  `organization` e `membership` (convites e saídas), `projects_v2_item` (cartões do board) e `repository`.
+  Uma participação removida à mão no GitHub vira divergência.
+- **Fila e varredura.** Os trabalhos (`provision`, `access`, `readme`, `webhook`, `sweep`) ficam na tabela
+  `github_jobs`, com tentativas e retentativa. Uma varredura periódica reconcilia o que o webhook perdeu:
+  repositórios, cartões, acessos e PRs de teste. A staff pode pedir uma varredura em "Sincronizar agora".
+- **Login com GitHub.** `/api/github/oauth/start` manda a pessoa ao GitHub, e o callback roda as mesmas
+  ações do login simulado (`socialLogin`, `connectAccount`) com a identidade que o GitHub devolveu. Usa um
+  OAuth App próprio (`GITHUB_OAUTH_CLIENT_ID` e `GITHUB_OAUTH_CLIENT_SECRET`) ou o GitHub App. Só aceita
+  retornos de um fluxo que esta API começou, no mesmo navegador, em até 10 minutos, e só volta a caminhos
+  de `/app`.
+- **E-mail do GitHub.** Conta com o mesmo e-mail e confirmado pelo GitHub entra e vincula. Sem e-mail
+  verificado, o login recusa: "Seu GitHub não mostra um e-mail. Crie a conta com e-mail e senha e vincule o
+  GitHub nas perguntas do perfil." Conta antiga com o mesmo nome de usuário do GitHub só entra se o GitHub
+  confirmou o e-mail dela; senão: "Entre com sua senha e vincule novamente o GitHub."
+- **Um GitHub, uma conta.** "Este GitHub já está vinculado a outra conta."
+
+### O que é simulado
+
+- **Sem credenciais do App** o worker não roda e nada é criado no GitHub. As ações de debug da tela
+  simulam os webhooks (`src/mocks/github.ts`); fora do modo debug a API os recusa: "Os webhooks do GitHub só
+  são simulados no modo debug."
+- **"Vincular GitHub simulado"** (debug do onboarding) vincula o usuário do Hub como GitHub, sem passar
+  pelo GitHub.
+- **Sugestão de áreas e linguagens.** Ao vincular o GitHub o Hub sugere Back-end e DevOps, e Go, Python e
+  Shell, sempre os mesmos. Não lê os repositórios da pessoa.
+- **Leitura de repositório** no Feed (projeto pessoal) e no Showcase usa uma lista fixa de repositórios
+  (`src/mocks/repositories.ts`), não a API do GitHub.
+- **Sincronizar agora** no navegador, sem API, é uma varredura simulada. Com a API, enfileira a varredura
+  real e não reabre trabalho devolvido.
+
+### Onde o GitHub aparece para a pessoa
+
+- Onboarding: primeira pergunta, "Vincule o seu GitHub". Hoje obrigatória.
+- Configurações › Contas vinculadas: "Conectar" e "Desconectar". Validador ativo não desconecta.
+- Teste de entrada, candidatura, entrega e pedido de validação conferem o vínculo (ver
+  [`squads.md`](./squads.md) e [`validation.md`](./validation.md)).
+- Evidência técnica: só entrega aceita num squad. Commit fora da He4rt não conta.
+
+## Discord e Google
+
+- **Login e cadastro.** Os botões abrem um diálogo "Discord (simulado)" ou "Google (simulado)": "Este
+  protótipo não fala com o Discord de verdade. Escolha a conta que ele devolve." A pessoa escolhe um
+  e-mail novo, uma conta existente com e-mail confirmado ou uma conta cujo e-mail o provedor não confirmou,
+  para exercitar os três casos do login social.
+- **Fora do modo debug** a API recusa `socialLogin` ("Autentique pelo próprio provedor.") e o vínculo de
+  Discord e Google em Configurações ("Vincule a conta pelo próprio provedor."). Os botões continuam na
+  tela.
+- **Vínculo em Configurações.** No debug, "Conectar" grava o nome de usuário do Hub como login do
+  provedor. Não há OAuth real.
+- **Canal da comunidade.** O Discord também é um link: a landing tem "Entrar no Discord"
+  (`discord.gg/he4rt`) e o Mural e a landing mostram os canais da He4rt (Instagram, Twitch, Discord, X, DEV
+  e LinkedIn). O Discord mantém as calls diárias; nada no código lê mensagem, voz ou presença dele.
+
+## LinkedIn
+
+- Aparece em Configurações › Contas vinculadas e vale 8 pontos da completude do perfil.
+- O vínculo é **declarado**: no debug, "Conectar" grava o nome de usuário do Hub como `linkedin`; na
+  adesão de validador, a pessoa informa `https://linkedin.com/in/seu-perfil` e o Hub extrai o nome do
+  endereço. Não há OAuth nem conferência de que a conta é da pessoa.
+- Fora do modo debug o vínculo de LinkedIn é o único que a API deixa passar sem o provedor.
+- O link aparece no cabeçalho do perfil público como `linkedin.com/in/<nome>`.
+- O `PRODUCT.md` exige LinkedIn e GitHub vinculados para o validador. O código trata o LinkedIn como
+  requisito, e o vínculo é simulado. Ver [Em aberto](#em-aberto).
+- O LinkedIn da He4rt (`linkedin.com/company/he4rt`) é só um link nos canais da comunidade.
+
+## Basement
+
+- Produto de cursos da comunidade. Compartilha o cadastro com o Hub.
+- **No código:** a conta tem `origin: 'basement'` (no seed, `carla@basement.dev`). Ela entra no Hub com a
+  mesma senha, e o onboarding mostra "Sua conta He4rt foi criada na Basement. Faltam só algumas perguntas
+  para o Hub." e abre na primeira pergunta sem resposta. O login mostra "Já tem conta na Basement ou no
+  Job Finder? Entre com ela."
+- **Cursos concluídos** entram na trajetória como curso ou certificação com origem "Basement" (selo
+  "Basement", "Concluído na Basement"). O conteúdo vem da origem e não se edita nem se remove; muda só a
+  visibilidade. Hoje são registros do seed. Nenhuma integração os cria.
+- O Hub não vende curso. Dois textos do onboarding e do cadastro apontam para a Basement ("Para estudar, a
+  Basement tem os cursos da comunidade"); os links são âncoras vazias.
+- **Não existe:** chamada à API da Basement, sincronização de dados entre os produtos, criação de conta no
+  Hub quando a pessoa se cadastra na Basement, nem eventos de curso. A conquista "Aluno da Basement" lê
+  só esses registros do seed.
+
+## Job Finder (Vagalupa)
+
+- Produto de preparação para candidaturas externas. Compartilha o cadastro com o Hub.
+- **No código:** a conta tem `origin: 'job-finder'` (no seed, `pedro@jobfinder.dev`, que já respondeu o
+  objetivo e as áreas). O onboarding abre onde ela parou.
+- O nome Vagalupa não aparece no código nem no `PRODUCT.md`. Só o levantamento de lacunas de 04/12 chama o
+  Job Finder de "Job Finder (Vagalupa)".
+- **Não existe:** chamada à API do Job Finder, vagas exclusivas, candidatura com consentimento (`job_viewed`
+  e `job_applied` não disparam), a conquista "Pronto para candidatura" (sem regra) e qualquer envio de
+  perfil a empresa.
+- O texto "Para se candidatar, o Job Finder ajuda a preparar currículo e entrevistas" tem a mesma âncora
+  vazia da Basement.
+
+## E-mail
+
+- **Mensagens de conta:** recuperar senha e confirmar e-mail. Cada pedido gera um link novo e invalida o
+  anterior do mesmo tipo. O link guarda só o resumo do token (`sha256`), vale 60 minutos e é de uso único.
+  Recuperar a senha encerra as sessões `web` da pessoa.
+- **Caixa local.** As mensagens ficam numa caixa SQLite separada (`<banco>.mail.sqlite`), com permissão só
+  do dono, que `/api/state` e o explorador não mostram. No modo debug, a staff lê as mensagens em
+  `/api/debug/mail`.
+- **Envio externo.** Só com `MAIL_TRANSPORT=resend`, `MAIL_RESEND_API_KEY`, `MAIL_FROM` e `APP_URL` HTTPS.
+  A API tenta até cinco vezes, com espera crescente, e nunca guarda o corpo da resposta do provedor. O
+  provedor aceitar a mensagem não prova que ela chegou à caixa da pessoa. Sem essa configuração, nenhuma
+  mensagem sai.
+- **Falha.** Se a caixa não está disponível: "Não foi possível registrar a mensagem. Tente novamente mais
+  tarde." Link expirado ou usado: "Este link expirou ou já foi usado. Peça um novo."
+- **Resposta igual.** O formulário "Esqueci a senha" responde o mesmo para conta que existe e que não
+  existe.
+- **Confirmação de e-mail.** A ação e a rota existem; nenhuma tela as chama (ver
+  [`identidade-e-perfil.md`](./identidade-e-perfil.md)).
+- **Notificações.** O sino do Hub é interno (tabela `notifications`) e não manda e-mail. As do Mural gravam a
+  preferência e não enviam nada (ver [`mural.md`](./mural.md) e
+  [`notificacoes-e-ajuda.md`](./notificacoes-e-ajuda.md)).
+
+## Medição de uso
+
+- `track()` grava cada evento na tabela `analytics_events` e no log de debug. Nenhum evento sai do Hub.
+- **PostHog e Clarity não estão integrados**: sem biblioteca, sem chave, sem mascaramento de gravação de
+  sessão. O aviso de coleta (`/app/usage-data`) e os termos dizem que a coleta é ativa e mascarada. Ver
+  [`metricas.md`](./metricas.md) e [Em aberto](#em-aberto).
+
+## Outras integrações
+
+- **WhatsApp.** O convite do grupo oficial é cadastrado pela staff em `/admin/system/settings`. Precisa
+  começar com `https://chat.whatsapp.com/`. Aparece nos links do Mural e no fim do cadastro. Sem convite, some.
+- **dev.to.** Artigos da trajetória aceitam só `https://dev.to/<autor>/<artigo>`. O Hub não lê o artigo.
+- **Redes da He4rt.** Instagram, Twitch, Discord, X, DEV e LinkedIn são links fixos em
+  `src/components/community-channels.tsx`.
+
+## Rotas e ações
+
+| Rota (API) | O que faz | Quem |
+| --- | --- | --- |
+| `GET /api/github/oauth/start` e `/api/github/oauth/callback` | Login e vínculo com GitHub | Visitante ou membro |
+| `POST /api/github/webhook` (e `POST /webhooks/github`) | Recebe os webhooks assinados | O GitHub |
+| `GET /api/github/manifest`, `/api/github/manifest/callback` | Cria o GitHub App | Staff, só no debug |
+| `GET /api/github/jobs` | Lista os trabalhos da fila | Staff |
+| `GET /api/auth/email/verify`, `POST /api/auth/email/verify` | Confirma o e-mail pelo link | Quem tem o link |
+| `GET /api/debug/mail` | Lê a caixa local | Staff, só no debug |
+
+| Ação (nome) | Função | Quem |
+| --- | --- | --- |
+| `panel-app.social-session.store` | `socialLogin` | Callback do provedor; recusada no navegador fora do debug |
+| `panel-app.settings.linked-accounts.store` e `.destroy` | `connectAccount`, `disconnectAccount` | Dono da conta |
+| `panel-app.settings.github-suggestion.update` e `.destroy` | `resolveGithubSuggestion` | Dono da conta |
+| `panel-admin.system.github.sync.store` | `syncGithub` | Staff |
+| `panel-admin.community-settings.update` | `updateWhatsappInvite` | Staff |
+| `github.webhook.*` | `src/mocks/github.ts` | O worker; no debug, a tela |
+
+Eventos: `account_linked` (com o provedor). Os de squad que dependem do GitHub (`squad_test_submitted`,
+`squad_test_approved`, `squad_joined`, `delivery_accepted`) estão em [`squads.md`](./squads.md).
+
+## Quem vê o quê
+
+| Dado | Dono | Outros membros | Visitante | Staff |
+| --- | --- | --- | --- | --- |
+| Contas vinculadas (provedor e usuário) | Todas | Só de perfil publicado | Só de perfil publicado | Todas |
+| Link do GitHub e do LinkedIn | Sim | Perfil publicado | Perfil publicado | Sim |
+| Estado do GitHub App, divergências, repositórios | Não | Não | Não | Sim |
+| Caixa de e-mail | Só o próprio link | Não | Não | Só no debug |
+| Segredos do App e do OAuth | Nunca | Nunca | Nunca | Nunca. Ficam no servidor |
+
+## Estados e erros esperados
+
+- **GitHub não configurado:** "GitHub não configurado. O GitHub App do Hub ainda não foi criado." na rota
+  de login; o painel da staff mostra "Não configurado".
+- **Login com GitHub expirado ou de outro navegador:** "Este login com GitHub expirou."
+- **GitHub sem confirmar a identidade:** "O GitHub não confirmou o login."
+- **Webhook inválido:** 401 "Assinatura inválida.", 400 sem identificação ou com JSON inválido; repetido,
+  responde `duplicate`.
+- **GitHub atrasado:** "Atrasado" quando o último webhook é mais antigo que a última varredura em mais de 1
+  dia.
+- **Divergência:** mudança feita à mão no GitHub que o Hub não pediu; "Sincronizar agora" reaplica o que o
+  Hub decidiu.
+- **Provedor falhou:** a ação do Hub permanece, e o trabalho tenta de novo.
+
+## Ações de debug
+
+Login: "Preencher conta da Basement" e "Preencher conta do Job Finder". Onboarding: "Vincular GitHub
+simulado". Integração GitHub (staff): "Gerar divergência de acesso" e "Webhook atrasado 2 dias".
+Testes de entrada (staff) e telas de squad: ações que simulam `pull_request`, `organization.member_added` e
+`projects_v2_item`. As que mudam o estado direto só funcionam com `HUB_DEBUG=1`.
+
+## Em aberto
+
+Não são regra. Cada item diz o que o código faz hoje.
+
+- **Fonte oficial única da identidade.** O `PRODUCT.md` diz que há uma fonte oficial compartilhada, sem
+  cópia divergente. O Hub guarda a conta numa tabela própria e a origem é um campo. Falta decidir quem é a
+  fonte (um serviço de identidade, ou o Hub) e como a conta de um produto chega aos outros.
+- **18+ para contas da Basement e do Job Finder.** O cadastro do Hub confere a idade; o login de uma conta
+  vinda de lá não confere (levantamento de lacunas).
+- **Complemento da conta.** O `PRODUCT.md` fala em "pequenas complementações quando necessário". Hoje o
+  onboarding pergunta objetivo, áreas, ponto de partida e linguagens a quem veio de fora. Falta dizer quais
+  campos viram obrigatórios na identidade comum.
+- **Basement e Job Finder: contrato.** Sem API, evento, fila ou formato de dados definidos. Falta decidir o
+  que cada um manda ao Hub (cursos concluídos, preparação concluída) e o que o Hub devolve.
+- **Job Finder (Vagalupa).** O nome só aparece no levantamento de lacunas. Falta confirmar se é o nome do
+  Job Finder.
+- **LinkedIn do validador.** O `PRODUCT.md` o exige como prova técnica. O vínculo é declarado e qualquer
+  pessoa pode informar o perfil de outra. Falta decidir se haverá OAuth ou outra conferência.
+- **Discord e Google.** Aparecem nas telas de login e cadastro e falham fora do modo debug. Falta decidir se
+  os botões saem até existir OAuth real, ou se o OAuth entra antes do lançamento.
+- **GitHub opcional.** O `PRODUCT.md` o exige de todos; o time decidiu exigir só para squad, candidatura e
+  validação. Falta decidir quando a pessoa vincula, por exemplo, para publicar um projeto pessoal.
+- **Canal oficial.** O `PRODUCT.md` diz que o WhatsApp é a comunidade oficial. A landing mostra o botão
+  "Entrar no Discord" e só mostra o convite do WhatsApp quando a staff o cadastra. Ver
+  [`landing.md`](./landing.md).
+- **PostHog e Clarity.** Os eventos só gravam na tabela local, e o aviso de coleta diz que a coleta é ativa.
+  Falta decidir se o aviso muda ou se a integração entra antes do lançamento.
+- **Envio de e-mail.** Sem Resend configurado, nenhuma mensagem sai; o desenvolvimento lê a caixa local.
+  Falta decidir o provedor de produção e quem recebe falha de envio.
+- **Notificações do Mural.** Gravam a preferência e não enviam nada. Falta decidir o canal (sino, e-mail).
+- **Sugestão do GitHub.** É fixa. Falta decidir como ler repositórios de verdade, com o consentimento da
+  pessoa.
+
+## Ainda não implementado
+
+- **GitHub opcional para usar o Hub.** Decidido em 04/12; o onboarding exige o vínculo.
+- **Fonte única de identidade e sincronização entre Hub, Basement e Job Finder.**
+- **Cursos da Basement e preparação do Job Finder** vindos de fora. Hoje só do seed.
+- **Vagas exclusivas e envio de dados a empresas,** com consentimento.
+- **Login real com Discord e Google.**
+- **LinkedIn por OAuth.**
+- **PostHog e Clarity.**
+- **Tela de confirmação de e-mail.**
+- **Leitura real de repositórios** no Feed e no Showcase.
+- **Notificação por e-mail** de qualquer tipo além de recuperar a senha e confirmar o e-mail.
````
