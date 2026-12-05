# Integrações

Spec das integrações do `PRODUCT.md` ("A identidade tem uma fonte oficial única", "Integrações preservam
origem, integridade e histórico dos dados"). É o "documento complementar de integrações" que o
`PRODUCT.md` cita. Para cada integração: o que é real, o que é simulado e o que não existe. O login e o
perfil estão em [`identidade-e-perfil.md`](./identidade-e-perfil.md), o painel do GitHub em
[`staff.md`](./staff.md) e o fluxo de squads sobre o GitHub em [`squads.md`](./squads.md).

Conferido no código em 04/12/2026. Toda URL, ação e evento abaixo é do protótipo mockado e vale para o
port no Laravel.

**Decisões de 04/12/2026.** Onde o código ainda não faz o que o time decidiu, a regra leva a marca
**Decidido em 04/12, ainda não implementado**. Proposta e o que não foi decidido ficam em
[Em aberto](#em-aberto) e não valem como regra.

## Resumo

| Integração | Hoje no código |
| --- | --- |
| GitHub App da He4rt (repositórios, boards, convites, webhooks) | **Real**, quando as credenciais do App existem. Sem elas, nada acontece no GitHub e os webhooks só são simulados no modo debug |
| Login e vínculo com GitHub (OAuth) | **Real**, quando há OAuth App ou GitHub App configurado. Sem configuração, a rota avisa que o GitHub não está configurado |
| Discord e Google (login e vínculo) | **OAuth real implementado, sem credenciais**. Cada botão vai ao provedor (`/api/oauth/<provedor>/start`) e volta pelo callback. Sem `DISCORD_OAUTH_CLIENT_ID/SECRET` ou `GOOGLE_OAUTH_CLIENT_ID/SECRET`, a API mostra "login não configurado". Não testado com um provedor de verdade |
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
| GitHub | Obrigatório no `PRODUCT.md` para todos. Decidido em 04/12 (consenso): só para entrar em squad, se candidatar e pedir validação. Implementado: o onboarding não exige o vínculo | Time de produto, 04/12 |
| Ambiente de trabalho dos squads | O GitHub App da He4rt cria o repositório e o board na organização; os webhooks trazem as tarefas de volta | `docs/squads.md` |
| Falha no GitHub | Nunca desfaz uma ação do Hub: vira divergência na página de integração da staff | Código |
| Identidade do GitHub | A conta é reconhecida pelo id numérico. Um nome de usuário antigo nunca transfere evidência ao novo dono | Código |
| Login social | O provedor devolve a identidade; só o e-mail confirmado pelo provedor vincula sozinho | Código |
| E-mail | Link com validade de 60 minutos e uso único; o provedor aceitar a mensagem não prova a entrega | Código |
| Medição | PostHog e Clarity desde o primeiro dia, com dados pessoais mascarados | `PRODUCT.md`; `PRODUCT_METRICS.md` |

## GitHub

### O que é real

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
- **Ao aceitar uma entrega** o Hub atualiza o README do projeto com o crédito de quem fez.
- **Webhooks** (`POST /api/github/webhook`): aceitos só com assinatura HMAC SHA-256 válida
  (`X-Hub-Signature-256`). A API grava a entrega na fila antes de responder 202, então um reinício não perde
  entrega aceita. Eventos tratados: `pull_request` (teste de entrada e entregas), `pull_request_review`,
  `organization` e `membership` (convites e saídas), `projects_v2_item` (cartões do board) e `repository`.
  Uma participação removida à mão no GitHub vira divergência.
- **Fila e varredura.** Os trabalhos (`provision`, `access`, `readme`, `webhook`, `sweep`) ficam na tabela
  `github_jobs`, com tentativas e retentativa. Uma varredura periódica reconcilia o que o webhook perdeu:
  repositórios, cartões, acessos e PRs de teste. A staff pode pedir uma varredura em "Sincronizar agora".
- **Login com GitHub.** `/api/github/oauth/start` manda a pessoa ao GitHub, e o callback roda as mesmas
  ações do login simulado (`socialLogin`, `connectAccount`) com a identidade que o GitHub devolveu. Usa um
  OAuth App próprio (`GITHUB_OAUTH_CLIENT_ID` e `GITHUB_OAUTH_CLIENT_SECRET`) ou o GitHub App. Só aceita
  retornos de um fluxo que esta API começou, no mesmo navegador, em até 10 minutos, e só volta a caminhos
  de `/app`.
- **E-mail do GitHub.** Conta com o mesmo e-mail e confirmado pelo GitHub entra e vincula. Sem e-mail
  verificado, o login recusa: "Seu GitHub não mostra um e-mail. Crie a conta com e-mail e senha e vincule o
  GitHub nas perguntas do perfil." Conta antiga com o mesmo nome de usuário do GitHub só entra se o GitHub
  confirmou o e-mail dela; senão: "Entre com sua senha e vincule novamente o GitHub."
- **Um GitHub, uma conta.** "Este GitHub já está vinculado a outra conta."

### O que é simulado

- **Sem credenciais do App** o worker não roda e nada é criado no GitHub. As ações de debug da tela
  simulam os webhooks (`src/mocks/github.ts`); fora do modo debug a API os recusa: "Os webhooks do GitHub só
  são simulados no modo debug."
- **Sugestão de áreas e linguagens.** Ao vincular o GitHub o Hub sugere Back-end e DevOps, e Go, Python e
  Shell, sempre os mesmos. Não lê os repositórios da pessoa.
- **Leitura de repositório** no Feed (projeto pessoal) e no Showcase usa uma lista fixa de repositórios
  (`src/mocks/repositories.ts`), não a API do GitHub.
- **Sincronizar agora** no navegador, sem API, é uma varredura simulada. Com a API, enfileira a varredura
  real e não reabre trabalho devolvido.

### Onde o GitHub aparece para a pessoa

- Onboarding: não pergunta. A última pergunta só avisa que o GitHub é opcional.
- Configurações › Contas vinculadas: "Conectar" e "Desconectar". Validador ativo não desconecta.
- Teste de entrada, candidatura, lugar oferecido e pedido de validação conferem o vínculo, e sem ele a tela troca o botão por "Vincular o GitHub" (ver
  [`squads.md`](./squads.md) e [`validation.md`](./validation.md)).
- Evidência técnica: só entrega aceita num squad. Commit fora da He4rt não conta.

## Discord e Google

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
- **Vínculo em Configurações.** "Conectar" também vai ao provedor. O diálogo simulado saiu.
- **LinkedIn do validador.** O `PRODUCT.md` o exige como prova técnica. O vínculo é declarado e qualquer
  pessoa pode informar o perfil de outra. Falta decidir se haverá OAuth ou outra conferência.
- **Discord e Google.** O OAuth está escrito e falta criar o app em cada provedor, cadastrar a URL de retorno e
  definir as credenciais na API. Sem isso o botão mostra "login não configurado".
- **GitHub opcional.** O `PRODUCT.md` o exige de todos; o time decidiu exigir só para squad, candidatura e
  validação. Falta decidir quando a pessoa vincula, por exemplo, para publicar um projeto pessoal.
- **Canal oficial.** O `PRODUCT.md` diz que o WhatsApp é a comunidade oficial. A landing mostra o botão
  "Entrar no Discord" e só mostra o convite do WhatsApp quando a staff o cadastra. Ver
  [`landing.md`](./landing.md).
- **PostHog e Clarity.** Os eventos só gravam na tabela local, e o aviso de coleta diz que a coleta é ativa.
  Falta decidir se o aviso muda ou se a integração entra antes do lançamento.
- **Envio de e-mail.** Sem Resend configurado, nenhuma mensagem sai; o desenvolvimento lê a caixa local.
  Falta decidir o provedor de produção e quem recebe falha de envio.
- **Notificações do Mural.** Gravam a preferência e não enviam nada. Falta decidir o canal (sino, e-mail).
- **Sugestão do GitHub.** É fixa. Falta decidir como ler repositórios de verdade, com o consentimento da
  pessoa.

## Ainda não implementado

- **Fonte única de identidade e sincronização entre Hub, Basement e Job Finder.**
- **Cursos da Basement e preparação do Job Finder** vindos de fora. Hoje só do seed.
- **Vagas exclusivas e envio de dados a empresas,** com consentimento.
- **Login real com Discord e Google.**
- **LinkedIn por OAuth.**
- **PostHog e Clarity.**
- **Tela de confirmação de e-mail.**
- **Leitura real de repositórios** no Feed e no Showcase.
- **Notificação por e-mail** de qualquer tipo além de recuperar a senha e confirmar o e-mail.
