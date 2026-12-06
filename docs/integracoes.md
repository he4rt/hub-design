# Integrações

| | |
| --- | --- |
| Status | Parcial na main |
| Último registro | 2026_12_06_204854_integracoes_webhooks_e_oauth |
| Conferido com a main | 2026-12-06, commit a89bf4f |
| Orb responsável | Backend relacional com autenticação |

## Resumo

Login com Discord/Google deve permanecer disponível como opção. Há OAuth real
escrito, mas configuração e teste com os provedores continuam pendentes do MVP, assim como PostHog e
Clarity. Integração escrita não equivale a serviço configurado. Ver [`pendencias-mvp.md`](./pendencias-mvp.md).

Spec das integrações do `PRODUCT.md` ("A identidade tem uma fonte oficial única", "Integrações preservam
origem, integridade e histórico dos dados"). É o "documento complementar de integrações" que o
`PRODUCT.md` cita. Para cada integração: o que é real, o que é simulado e o que não existe. O login e o
perfil estão em [`identidade-e-perfil.md`](./identidade-e-perfil.md), o painel do GitHub em
[`staff.md`](./staff.md) e o fluxo de squads sobre o GitHub em [`squads.md`](./squads.md).

As URLs, ações e eventos descrevem a API exploratória e servem de contrato para o port no Laravel.
Decisões sem entrega completa são distinguidas do código presente em [Estado na main](#estado-na-main).
Propostas e pontos sem decisão ficam em [Em aberto](#em-aberto), sem valer como regra.

| Integração | Hoje no código |
| --- | --- |
| GitHub App da He4rt (repositórios, boards, convites, webhooks) | **Real**, quando as credenciais do App existem. Sem elas, nada acontece no GitHub e os webhooks só são simulados no modo debug |
| Login e vínculo com GitHub (OAuth) | **Real**, quando há OAuth App ou GitHub App configurado. Sem configuração, a rota avisa que o GitHub não está configurado |
| Discord e Google (login e vínculo) | **OAuth real implementado, sem credenciais**. Cada botão vai ao provedor (`/api/oauth/<provedor>/start`) e volta pelo callback. Sem as credenciais o botão mostra "login não configurado". Ainda não testado contra um provedor real |
| LinkedIn | **Simulado**. O vínculo é declarado, sem OAuth |
| Basement | **Só a origem da conta**, simulada no seed. Cursos concluídos entram como registros de exemplo |
| Job Finder (Vagalupa) | **Só a origem da conta**, simulada no seed |
| E-mail (recuperar senha, confirmar e-mail) | **Real**, com caixa local; envio externo só com Resend configurado |
| PostHog e Clarity | **Não integrados**. Os eventos só gravam numa tabela local |
| WhatsApp e demais canais | Links. O convite do WhatsApp é cadastrado pela staff |
| dev.to | Só o formato do link do artigo. Nenhuma leitura |

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Identidade única | Hub, Basement e Job Finder usam o mesmo cadastro; a conta criada em qualquer um entra nos outros; os dados ficam sincronizados nos três | `PRODUCT.md` |
| Indisponibilidade de parceiro | Não compromete registros já consolidados | `PRODUCT.md` |
| Produtos separados | Basement dá os cursos e o Job Finder prepara candidaturas; o Hub não é dono de nenhum dos dois | `PRODUCT.md` |
| GitHub | Só para entrar em squad, se candidatar e pedir validação. O onboarding não exige o vínculo; a exigência geral anterior foi substituída | Time de produto, 04/12; `PRODUCT.md` |
| Ambiente de trabalho dos squads | O GitHub App da He4rt cria o repositório e o board na organização; os webhooks trazem as tarefas de volta | `docs/squads.md` |
| Falha no GitHub | Nunca desfaz uma ação do Hub: vira divergência na página de integração da staff | Código |
| Identidade do GitHub | A conta é reconhecida pelo id numérico. Um nome de usuário antigo nunca transfere evidência ao novo dono | Código |
| Login social | O provedor devolve a identidade; só o e-mail confirmado pelo provedor vincula sozinho | Código |
| E-mail | Link com validade de 60 minutos e uso único; o provedor aceitar a mensagem não prova a entrega | Código |
| Medição | PostHog e Clarity desde o primeiro dia, com dados pessoais mascarados | `PRODUCT.md`; `PRODUCT_METRICS.md` |

## Fluxos

### GitHub

#### O que é real

- **GitHub App da He4rt.** Criado pelo fluxo de manifest (`/api/github/manifest`, só no modo debug e com
  sessão da staff). O GitHub devolve as credenciais, a API as guarda em
  `~/.config/he4rt-hub/github-app.json` (ou nas variáveis `GITHUB_APP_ID`, `GITHUB_CLIENT_ID`,
  `GITHUB_CLIENT_SECRET`, `GITHUB_PRIVATE_KEY`, `GITHUB_WEBHOOK_SECRET`) e a pessoa instala o App na
  organização. O App é privado à organização.
- **Organização.** `VITE_GITHUB_ORG`, padrão `he4rt`. O teste de entrada usa `<organização>/primeiro-commit`
  como exemplo, mas o Hub varre todos os repositórios da organização atrás de PRs de teste.
- **Permissões do App:** administração, conteúdo e pull requests (escrita), membros (escrita), projetos da
  organização (escrita), issues e metadados (leitura) e e-mails (leitura).
- **Ao criar um projeto** o Hub enfileira o provisionamento: cria o repositório a partir de
  `<organização>/template-squad` quando existe (senão, um repositório vazio) ou vincula um repositório
  existente, e cria o board (GitHub Projects v2) com as colunas e os campos do Hub. Um repositório
  vinculado que não existe não é recriado.
- **Ao aceitar uma candidatura** o Hub convida a pessoa para a organização e para o time do squad. Quando
  a pessoa aceita, o webhook ativa a participação.
- **Ao aceitar uma entrega** o Hub abre um PR para atualizar a seção de créditos do README do projeto; não grava diretamente na branch principal.
- **Webhooks** (`POST /api/github/webhook`): aceitos só com assinatura HMAC SHA-256 válida
  (`X-Hub-Signature-256`). A API grava a entrega na fila antes de responder 202, então um reinício não perde
  entrega aceita. Eventos tratados em `server/github-sync.ts::handleWebhook`: `pull_request` (teste de entrada e entregas),
  `pull_request_review` (reviews e releitura de PR com merge), `organization.member_added` e `membership.added`/`removed`
  (convites e saídas), `projects_v2_item` (cartões do board), `push` (atividade de commits),
  `issue_comment.created` e `pull_request_review_comment.created` (atividade de comentários), e `repository`,
  `installation` e `installation_repositories` (releitura dos repositórios).
  Uma participação removida à mão no GitHub vira divergência.
- **Subscrição não é handler.** O manifest também pede `projects_v2`, mas não há ramo próprio para esse evento no dispatcher.
  `issues` não está na lista atual do manifest nem tem ramo no dispatcher; a função simulada `entryTestIssueLabeled`
  não comprova processamento real de `issues.labeled`. A integração das sugestões de issues continua parcial em `squads.md`.
- **Fila e varredura.** Os trabalhos (`provision`, `access`, `readme`, `webhook`, `sweep`) ficam na tabela
  `github_jobs`, com tentativas e retentativa. Uma varredura periódica reconcilia o que o webhook perdeu:
  repositórios, cartões, acessos e PRs de teste. A staff pode pedir uma varredura em "Sincronizar agora".
- **Login com GitHub.** `/api/github/oauth/start` manda a pessoa ao GitHub, e o callback roda as mesmas
  ações do login social (`socialLogin`, `connectAccount`) com a identidade que o GitHub devolveu. Usa um
  OAuth App próprio (`GITHUB_OAUTH_CLIENT_ID` e `GITHUB_OAUTH_CLIENT_SECRET`) ou o GitHub App. Só aceita
  retornos de um fluxo que esta API começou, no mesmo navegador, em até 10 minutos, e só volta a caminhos
  de `/app`.
- **E-mail do GitHub.** Conta com o mesmo e-mail e confirmado pelo GitHub entra e vincula. Sem e-mail
  verificado, o login recusa: "Seu GitHub não mostra um e-mail. Crie a conta com e-mail e senha e vincule o
  GitHub nas perguntas do perfil." Esse texto de erro ainda menciona a etapa antiga; hoje o vínculo fica em Configurações.
  Conta antiga com o mesmo nome de usuário do GitHub só entra se o GitHub
  confirmou o e-mail dela; senão: "Entre com sua senha e vincule novamente o GitHub."
- **Um GitHub, uma conta.** "Este GitHub já está vinculado a outra conta."

#### O que é simulado

- **Sem credenciais do App** o worker não roda e nada é criado no GitHub. As ações de debug da tela
  simulam os webhooks (`src/mocks/github.ts`); fora do modo debug a API os recusa: "Os webhooks do GitHub só
  são simulados no modo debug."
- **Sugestão de áreas e linguagens.** Ao vincular o GitHub o Hub sugere Back-end e DevOps, e Go, Python e
  Shell, sempre os mesmos. Não lê os repositórios da pessoa.
- **Leitura de repositório** no Feed (projeto pessoal) e no Showcase usa uma lista fixa de repositórios
  (`src/mocks/repositories.ts`), não a API do GitHub.
- **Sincronizar agora** no navegador, sem API, é uma varredura simulada. Com a API, enfileira a varredura
  real e não reabre trabalho devolvido.

#### Onde o GitHub aparece para a pessoa

- Onboarding: não pergunta. A última pergunta só avisa que o GitHub é opcional.
- Configurações › Contas vinculadas: "Conectar" e "Desconectar". Validador ativo não desconecta.
- Teste de entrada, candidatura, lugar oferecido e pedido de validação conferem o vínculo, e sem ele a tela troca o botão por "Vincular o GitHub" (ver
  [`squads.md`](./squads.md) e [`validation.md`](./validation.md)).
- Evidência técnica: só entrega aceita num squad. Commit fora da He4rt não conta.

### Discord e Google

- **Login e cadastro (decidido em 04/12: o login com Discord e Google existe).** Cada botão leva ao provedor
  (`GET /api/oauth/{discord|google}/start?mode=login|link&redirect=/app/...`, em `server/social-oauth.ts`) e o
  provedor devolve a pessoa em `/api/oauth/{provedor}/callback`. O callback roda as mesmas ações do GitHub
  (`socialLogin`, `connectAccount`) com a identidade que o provedor devolveu, então as regras ficam nas ações:
  e-mail de conta existente e confirmado vincula e entra; não confirmado pede a senha; e-mail novo segue ao
  cadastro. O estado do fluxo fica preso a um cookie do navegador, e o `redirect` só aceita caminhos de `/app`.
- **Credenciais.** `DISCORD_OAUTH_CLIENT_ID`, `DISCORD_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_CLIENT_ID` e
  `GOOGLE_OAUTH_CLIENT_SECRET`, mais `HUB_PUBLIC_URL`. A URL de retorno a cadastrar em cada provedor é
  `<HUB_PUBLIC_URL>/api/oauth/discord/callback` e `<HUB_PUBLIC_URL>/api/oauth/google/callback`. Sem as
  credenciais, o botão abre uma página dizendo que o login não foi configurado. Ainda não testado contra um
  provedor real.
- **Fora do modo debug** a API recusa a ação `socialLogin` chamada pelo navegador ("Autentique pelo próprio
  provedor."): só o callback do provedor a executa.
- **Vínculo em Configurações.** "Conectar" também vai ao provedor. O diálogo simulado saiu.
- **Canal da comunidade.** O Discord também é um link: a landing tem "Entrar no Discord"
  (`discord.gg/he4rt`) e o Mural e a landing mostram os canais da He4rt (Instagram, Twitch, Discord, X, DEV
  e LinkedIn). O Discord mantém as calls diárias; nada no código lê mensagem, voz ou presença dele.

### LinkedIn

- Aparece em Configurações › Contas vinculadas e vale 8 pontos da completude do perfil.
- O vínculo é **declarado**: no debug, "Conectar" grava o nome de usuário do Hub como `linkedin`; na
  adesão de validador, a pessoa informa `https://linkedin.com/in/seu-perfil` e o Hub extrai o nome do
  endereço. Não há OAuth nem conferência de que a conta é da pessoa.
- Fora do modo debug o vínculo de LinkedIn é o único que a API deixa passar sem o provedor.
- O link aparece no cabeçalho do perfil público como `linkedin.com/in/<nome>`.
- O `PRODUCT.md` exige LinkedIn e GitHub vinculados para o validador. O código trata o LinkedIn como
  requisito, e o vínculo é simulado. Ver [Em aberto](#em-aberto).
- O LinkedIn da He4rt (`linkedin.com/company/he4rt`) é só um link nos canais da comunidade.

### Basement

- Produto de cursos da comunidade. Compartilha o cadastro com o Hub.
- **No código:** a conta tem `origin: 'basement'` (no seed, `carla@basement.dev`). Ela entra no Hub com a
  mesma senha, e o onboarding mostra "Sua conta He4rt foi criada na Basement. Faltam só algumas perguntas
  para o Hub." e abre na primeira pergunta sem resposta. O login mostra "Já tem conta na Basement ou no
  Job Finder? Entre com ela."
- **Cursos concluídos** entram na trajetória como curso ou certificação com origem "Basement" (selo
  "Basement", "Concluído na Basement"). O conteúdo vem da origem e não se edita nem se remove; muda só a
  visibilidade. Hoje são registros do seed. Nenhuma integração os cria.
- O Hub não vende curso. Dois textos do onboarding e do cadastro apontam para a Basement ("Para estudar, a
  Basement tem os cursos da comunidade"); os links são âncoras vazias.
- **Não existe:** chamada à API da Basement, sincronização de dados entre os produtos, criação de conta no
  Hub quando a pessoa se cadastra na Basement, nem eventos de curso. A conquista "Aluno da Basement" lê
  só esses registros do seed.

### Job Finder (Vagalupa)

- Produto de preparação para candidaturas externas. Compartilha o cadastro com o Hub.
- **No código:** a conta tem `origin: 'job-finder'` (no seed, `pedro@jobfinder.dev`, que já respondeu o
  objetivo e as áreas). O onboarding abre onde ela parou.
- O nome Vagalupa não aparece no código nem no `PRODUCT.md`. Só o levantamento de lacunas de 04/12 chama o
  Job Finder de "Job Finder (Vagalupa)".
- **Não existe:** chamada à API do Job Finder, vagas exclusivas, candidatura com consentimento (`job_viewed`
  e `job_applied` não disparam), a conquista "Pronto para candidatura" (sem regra) e qualquer envio de
  perfil a empresa.
- O texto "Para se candidatar, o Job Finder ajuda a preparar currículo e entrevistas" tem a mesma âncora
  vazia da Basement.

### E-mail

- **Mensagens de conta:** recuperar senha e confirmar e-mail. Cada pedido gera um link novo e invalida o
  anterior do mesmo tipo. A tabela de tokens guarda só o resumo (`sha256`); o link vale 60 minutos e é de uso único.
  A mensagem na outbox contém o link completo para envio e inspeção restrita no debug; não é um armazenamento
  composto apenas de hashes. Recuperar a senha encerra as sessões `web` da pessoa.
- **Caixa local.** As mensagens ficam numa caixa SQLite separada (`<banco>.mail.sqlite`), com permissão só
  do dono, que `/api/state` e o explorador não mostram. No modo debug, a staff lê as mensagens em
  `/api/debug/mail`.
- **Envio externo.** Só com `MAIL_TRANSPORT=resend`, `MAIL_RESEND_API_KEY`, `MAIL_FROM` e `APP_URL` HTTPS.
  A API tenta até cinco vezes, com espera crescente, e nunca guarda o corpo da resposta do provedor. O
  provedor aceitar a mensagem não prova que ela chegou à caixa da pessoa. Sem essa configuração, nenhuma
  mensagem sai.
- **Falha.** Se a caixa não está disponível: "Não foi possível registrar a mensagem. Tente novamente mais
  tarde." Link expirado ou usado: "Este link expirou ou já foi usado. Peça um novo."
- **Resposta igual.** O formulário "Esqueci a senha" responde o mesmo para conta que existe e que não
  existe.
- **Confirmação de e-mail.** A ação e a rota existem; nenhuma tela as chama (ver
  [`identidade-e-perfil.md`](./identidade-e-perfil.md)).
- **Notificações.** O sino do Hub é interno (tabela `notifications`) e não manda e-mail. As do Mural gravam a
  preferência e não enviam nada (ver [`mural.md`](./mural.md) e
  [`notificacoes-e-ajuda.md`](./notificacoes-e-ajuda.md)).

### Medição de uso

- `track()` grava cada evento na tabela `analytics_events` e no log de debug. Nenhum evento sai do Hub.
- **PostHog e Clarity não estão integrados**: sem biblioteca, sem chave, sem mascaramento de gravação de
  sessão. O aviso de coleta (`/app/usage-data`) e os termos dizem que a coleta é ativa e mascarada. Ver
  [`metricas.md`](./metricas.md) e [Em aberto](#em-aberto).

### Outras integrações

- **WhatsApp.** O convite do grupo oficial é cadastrado pela staff em `/admin/system/settings`. Precisa
  começar com `https://chat.whatsapp.com/`. Aparece nos links do Mural e no fim do cadastro. Sem convite, some.
- **dev.to.** Artigos da trajetória aceitam só `https://dev.to/<autor>/<artigo>`. O Hub não lê o artigo.
- **Redes da He4rt.** Instagram, Twitch, Discord, X, DEV e LinkedIn são links fixos em
  `src/components/community-channels.tsx`.

## Telas e rotas

| Rota (API) | O que faz | Quem |
| --- | --- | --- |
| `GET /api/github/oauth/start` e `/api/github/oauth/callback` | Login e vínculo com GitHub | Visitante ou membro |
| `GET /api/oauth/:provider/start` e `/api/oauth/:provider/callback` | Login e vínculo com Discord ou Google | Visitante ou membro |
| `POST /api/github/webhook` (e `POST /webhooks/github`) | Recebe os webhooks assinados | O GitHub |
| `GET /api/github/manifest`, `/api/github/manifest/callback` | Cria o GitHub App | Staff, só no debug |
| `GET /api/github/jobs` | Lista os trabalhos da fila | Staff |
| `GET /api/auth/email/verify`, `POST /api/auth/email/verify` | Confirma o e-mail pelo link | Quem tem o link |
| `GET /api/debug/mail` | Lê a caixa local | Staff, só no debug |

## Regras

### Quem vê o quê

| Dado | Dono | Outros membros | Visitante | Staff |
| --- | --- | --- | --- | --- |
| Contas vinculadas (provedor e usuário) | Todas | Só de perfil publicado | Só de perfil publicado | Todas |
| Link do GitHub e do LinkedIn | Sim | Perfil publicado | Perfil publicado | Sim |
| Estado do GitHub App, divergências, repositórios | Não | Não | Não | Sim |
| Caixa de e-mail | Só o próprio link | Não | Não | Só no debug |
| Segredos do App e do OAuth | Nunca | Nunca | Nunca | Nunca. Ficam no servidor |

## Ações e erros

| Ação (nome) | Função | Quem |
| --- | --- | --- |
| `panel-app.social-session.store` | `socialLogin` | Callback do provedor; recusada no navegador fora do debug |
| `panel-app.settings.linked-accounts.store` e `.destroy` | `connectAccount`, `disconnectAccount` | Dono da conta |
| `panel-app.settings.github-suggestion.update` e `.destroy` | `resolveGithubSuggestion` | Dono da conta |
| `panel-admin.system.github.sync.store` | `syncGithub` | Staff |
| `panel-admin.community-settings.update` | `updateWhatsappInvite` | Staff |
| `github.webhook.*` | `src/mocks/github.ts` | O worker; no debug, a tela |

### Estados e erros esperados

- **GitHub não configurado:** "GitHub não configurado. O GitHub App do Hub ainda não foi criado." na rota
  de login; o painel da staff mostra "Não configurado".
- **Login com GitHub expirado ou de outro navegador:** "Este login com GitHub expirou."
- **GitHub sem confirmar a identidade:** "O GitHub não confirmou o login."
- **Webhook inválido:** 401 "Assinatura inválida.", 400 sem identificação ou com JSON inválido; repetido,
  responde `duplicate`.
- **GitHub atrasado:** "Atrasado" quando o último webhook é mais antigo que a última varredura em mais de 1
  dia.
- **Divergência:** mudança feita à mão no GitHub que o Hub não pediu; "Sincronizar agora" reaplica o que o
  Hub decidiu.
- **Provedor falhou:** a ação do Hub permanece, e o trabalho tenta de novo.

## Eventos

`account_linked` (com o provedor). Os de squad que dependem do GitHub (`squad_test_submitted`,
`squad_test_approved`, `squad_joined`, `delivery_accepted`) estão em [`squads.md`](./squads.md).

## Ações de debug

Login: "Preencher conta da Basement" e "Preencher conta do Job Finder". Onboarding: sem ações
sobre o GitHub. Integração GitHub (staff): "Gerar divergência de acesso" e "Webhook atrasado 2 dias".
Testes de entrada (staff) e telas de squad: ações que simulam `pull_request`, `organization.member_added` e
`projects_v2_item`. As que mudam o estado direto só funcionam com `HUB_DEBUG=1`.

## Estado na main

O quadro de Resumo distingue implementação, simulação e ausência. A fila durável, os recibos e as migrações estão em [`api.md`](./api.md).
Ainda não estão entregues:

- **Fonte única de identidade e sincronização entre Hub, Basement e Job Finder.**
- **Cursos da Basement e preparação do Job Finder** vindos de fora. Hoje só do seed.
- **Vagas exclusivas e envio de dados a empresas,** com consentimento.
- **Credenciais e teste de Discord e Google** contra um provedor real (o OAuth está escrito).
- **LinkedIn por OAuth.**
- **PostHog e Clarity.**
- **Tela do app para solicitar confirmação de e-mail.** A página GET de confirmação da API e o POST já existem.
- **Leitura real de repositórios** no Feed e no Showcase.
- **Notificação por e-mail** de qualquer tipo além de recuperar a senha e confirmar o e-mail.

## Em aberto

Não são regra. Cada item diz o que o código faz hoje.

- **Fonte oficial única da identidade.** O `PRODUCT.md` diz que há uma fonte oficial compartilhada, sem
  cópia divergente. O Hub guarda a conta numa tabela própria e a origem é um campo. Falta decidir quem é a
  fonte (um serviço de identidade, ou o Hub) e como a conta de um produto chega aos outros.
- **Aplicação do 18+ a contas externas.** A regra foi confirmada: também vale para Basement e Job Finder.
  Falta completar a aplicação no fluxo; não há base antiga de produção a migrar.
- **Complemento da conta.** O `PRODUCT.md` fala em "pequenas complementações quando necessário". Hoje o
  onboarding pergunta objetivo, áreas, ponto de partida e linguagens a quem veio de fora. Falta dizer quais
  campos viram obrigatórios na identidade comum.
- **Basement e Job Finder: contrato.** Sem API, evento, fila ou formato de dados definidos. Falta decidir o
  que cada um manda ao Hub (cursos concluídos, preparação concluída) e o que o Hub devolve.
- **Job Finder (Vagalupa).** Dandan confirmou que Job Finder é o nome fantasia do Vagalupa. Não é mais
  dúvida de identidade do produto.
- **LinkedIn do validador.** O `PRODUCT.md` o exige como prova técnica. O vínculo é declarado e qualquer
  pessoa pode informar o perfil de outra. Falta decidir se haverá OAuth ou outra conferência.
- **Discord e Google.** O OAuth está escrito e falta criar o app em cada provedor, cadastrar a URL de retorno e
  definir as credenciais na API. Sem isso o botão mostra "login não configurado".
- **GitHub opcional.** A entrada no Hub já não exige vínculo. A prévia de repositório no Feed continua
  exigindo a conta vinculada como fonte; ajustar orientação sem voltar a obrigar GitHub no onboarding.
- **Canal oficial.** O `PRODUCT.md` diz que o WhatsApp é a comunidade oficial. A landing mostra o botão
  "Entrar no Discord" e só mostra o convite do WhatsApp quando a staff o cadastra. Ver
  [`landing.md`](./landing.md).
- **PostHog e Clarity.** Integração já aprovada para o MVP. Faltam configuração, mascaramento e teste;
  o aviso de coleta deve refletir a operação real, sem prometer uma ferramenta inativa.
- **Envio de e-mail.** Sem Resend configurado, nenhuma mensagem sai; o desenvolvimento lê a caixa local.
  Falta decidir o provedor de produção e quem recebe falha de envio.
- **Notificações do Mural.** Gravam a preferência e não enviam nada. Falta decidir o canal (sino, e-mail).
- **Sugestão do GitHub.** É fixa. Falta decidir como ler repositórios de verdade, com o consentimento da
  pessoa.
