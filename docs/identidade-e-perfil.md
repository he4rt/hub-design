# Identidade e perfil

**Revisão de 05/12:** este documento reúne regras e a conferência anterior do protótipo. O estado de
entrega atualizado está em [`pendencias-mvp.md`](./pendencias-mvp.md): perfil e enquete têm alterações
parciais, enquanto conta, senha e OAuth já têm código registrado. Não confundir isso com release verificado.

Spec do domínio "Identidade e trajetória" do `PRODUCT.md`: cadastro, login, onboarding, perfil, trajetória
e perfil público. É o "documento complementar de identidade" que o `PRODUCT.md` cita. A Matriz e as
competências estão em [`competencias.md`](./competencias.md), o que cada dado mostra a quem está em
[`privacidade.md`](./privacidade.md), as integrações em [`integracoes.md`](./integracoes.md) e o painel da
staff em [`staff.md`](./staff.md).

Conferido no código em 04/12/2026. Toda URL, ação e evento abaixo é do protótipo mockado e vale para o
port no Laravel.

**Decisões de 04/12/2026.** O time de produto fechou regras em 04/12 (Daniel e Renan não responderam).
Este documento as incorpora assim:

- **Decidido** vira regra.
- Onde o código ainda não faz o que o time decidiu, a regra leva a marca **Decidido em 04/12, ainda não
  implementado**, com o que o código faz hoje. Sem a marca, o código já faz.
- Proposta e o que não foi decidido ficam em [Em aberto](#em-aberto) e não valem como regra.

## Resumo

- A conta vem de login social (Discord, GitHub, Google) ou de cadastro com e-mail e senha. A identidade é
  única e compartilhada com a Basement e o Job Finder. No protótipo, a conta mora na tabela `users` do
  Hub e a origem (`hub`, `basement`, `job-finder`) é só um campo.
- O cadastro é a partir de 18 anos. Quem informa menos não ganha conta, e nada do que digitou é guardado.
- Depois do cadastro vêm as perguntas do perfil (onboarding): objetivo, áreas, ponto de partida
  e linguagens. O GitHub não é pergunta do onboarding: é opcional para entrar no Hub e só é exigido para squad,
  candidatura e validação.
- Todo perfil nasce privado. O membro publica o perfil, e só então qualquer pessoa com o link o lê, em
  `/members/:username`.
- A trajetória tem cinco tipos de registro. Cada registro tem a própria visibilidade: privado,
  comunidade ou público.
- Conquistas e jornada são calculadas pela plataforma a partir de fatos. O membro não as edita.

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Idade mínima | 18 anos, conferida no cadastro. Abaixo disso, não cria conta e não guarda nada | Código; `PRODUCT.md` (LGPD, menores) |
| Termos e aviso de coleta | Um só aceite no cadastro, com os dois textos linkados | Código |
| GitHub | Só é exigido para entrar em squad, se candidatar e pedir validação. Para entrar no Hub e usar Feed e Mural, não. Implementado: o onboarding não pede o GitHub, e as ações de squad, candidatura e validação recusam sem ele | Time de produto, 04/12 (consenso) |
| Perfil | Nasce privado. O membro publica | Código; `PRODUCT.md` ("O membro controla a vitrine") |
| Visibilidade dos registros | Três níveis por registro: privado, comunidade (membros logados) e público. O formulário começa em privado | Código |
| Projeto de squad no perfil | A participação em squad faz parte da trajetória e não sai do perfil. Sai a opção de esconder. Quem não quer aparecer deixa o perfil não publicado (aparece como "Um membro"). Decidido em 04/12, ainda não implementado: o código tem o interruptor em Configurações › Trajetória | Time de produto, 04/12 (7K, Amanda, Dandan) |
| "Aberta a oportunidades" | O selo público fica fora do MVP e será decidido depois. Hoje só a staff vê a opção, e ela não aparece no perfil | Time de produto, 04/12 (7K) |
| Conquistas de recusa | "Segunda tentativa" e "Voltei mais forte" não existem. O Hub não cria conquista ligada a uma recusa. Já saíram do código | Time de produto, 04/12 (maioria) |
| Enquete mensal do objetivo | Substitui a pergunta obrigatória "quanto isso aproximou você do objetivo" no Feed. A resposta é só da pessoa e a staff vê só números agregados. Decidido em 04/12, ainda não implementado: não existe no código; depende do Feed e da Matriz | Time de produto, 04/12 (consenso) |
| O que a plataforma apura | Métricas, progresso, validações e conquistas não se editam à mão | `PRODUCT.md` |
| Conquista e acesso | Conquista e XP são reconhecimento. Nada libera acesso | `PRODUCT.md`; `docs/achievements/spec.md` |

## Cadastro

Rota `/app/register`. Quem já tem sessão vai para o app, ou para o onboarding se ele não terminou.

Campos: nome, usuário, e-mail, senha, data de nascimento e um aceite ("Li e aceito os termos de uso e o
aviso de coleta de dados").

| Campo | Regra | Mensagem quando falha |
| --- | --- | --- |
| Data de nascimento | Obrigatória, entre 0 e 120 anos | "Informe sua data de nascimento." |
| Idade | 18 anos ou mais, contados na data de hoje | "O He4rt Hub está disponível a partir dos 18 anos." (no campo da data) |
| Nome | Ao menos 2 caracteres depois de aparar | "Informe seu nome." |
| E-mail | Formato válido; não pode ter conta | "Informe um e-mail válido." / "Este e-mail já tem conta. Entre com ela." |
| Usuário | 3 a 30 letras minúsculas, números ou hífens; sem hífen nas pontas; único | "O usuário tem de 3 a 30 letras minúsculas, números ou hífens." / "Este usuário já está em uso. Escolha outro." |
| Senha | Ao menos 8 caracteres. Não é pedida quando o cadastro vem de um login social | "A senha precisa ter ao menos 8 caracteres." |
| Aceite | Obrigatório | "Para criar a conta, leia e aceite os termos de uso e o aviso de coleta de dados." |

- O usuário começa igual ao nome, em minúsculas e com hífens, até a pessoa digitar outro. Ele vira o link
  do perfil (`/members/<usuário>`). O código não tem tela para trocá-lo depois.
- O e-mail é guardado em minúsculas. A senha é guardada com bcrypt.
- Com um login social à espera (e-mail novo), o nome vem do provedor, o e-mail é o do provedor e não há
  senha. O provedor vincula-se à conta criada. Se ele confirmou o e-mail, a conta nasce com o e-mail
  confirmado. "Usar outro jeito" descarta a identidade que esperava.
- Menor de 18: a conta não é criada, a identidade social que esperava é descartada, e o evento
  `signup_blocked_underage` sai sem nome, e-mail ou data. A tela apaga o que a pessoa digitou.
- Depois de criada, a sessão abre e a pessoa segue para o onboarding. O evento é `account_created`.
- A data de nascimento nunca é pública (ver [`privacidade.md`](./privacidade.md)).

## Login

Rota `/app/login`. Parâmetro `redirect` volta a pessoa à tela de onde ela veio. Quem já tem sessão vai
para o app, ou para o onboarding se ele não terminou.

- **E-mail e senha.** Vale para conta criada no Hub, na Basement ou no Job Finder: a identidade é
  compartilhada. Erro único e genérico: "E-mail ou senha inválidos."
- **Limite de tentativas.** Depois de 5 senhas erradas seguidas para o mesmo e-mail, esse e-mail espera 15
  minutos: "Muitas tentativas. Tente de novo em N minutos." A mensagem sai já na quinta senha errada e vale
  também para a senha certa durante a espera. O contador é por e-mail digitado (sem diferenciar maiúsculas) e
  por entrada, `/app/login` e `/admin/login` contam à parte, e existe ou não conta com aquele e-mail: a
  resposta é a mesma, para a tela não revelar quem tem cadastro. Zera no login correto e quando a espera
  termina. Mora na API, na tabela `login_attempts` (`guard`, `email`, `attempts`, `locked_until`,
  `last_attempt_at`), fora do modelo: as ações a leem pelo `loginThrottle` de `src/mocks/login-throttle.ts`,
  que a API instala, e `replaceRows` não a apaga. Os números são constantes nomeadas (`LOGIN_MAX_ATTEMPTS`,
  `LOGIN_LOCK_MINUTES`), aprovados pela Dandan: 5 erros e 15 minutos. Configuração pelo super admin
  fica para próximos passos. Evento:
  `login_locked`, com `guard`, sem e-mail. A senha certa de um membro na entrada da administração não conta
  como erro. Login social e a troca de senha logada não passam por este limite.
- **Login social.** Discord, GitHub e Google, nas telas de entrar e de cadastrar. O resultado depende do
  e-mail que o provedor devolve:

| Caso | O que acontece |
| --- | --- |
| E-mail de uma conta, confirmado pelo provedor | Vincula o provedor e entra. Se a conta ainda não tinha o e-mail confirmado, passa a ter |
| E-mail de uma conta, não confirmado pelo provedor | Nada é vinculado. A pessoa entra com a senha da conta, e aí o provedor é vinculado |
| E-mail sem conta | A identidade espera na sessão e a pessoa vai ao formulário de cadastro |

- Cada guard tem sessão e cookie próprios: `web` (`hub_session`) para `/app` e `admin`
  (`hub_admin_session`) para `/admin`. Entrar em um nunca entra no outro. O cookie é `HttpOnly` e
  `SameSite=Lax`, e a sessão expira depois de 14 dias sem uso.
- **Esqueci a senha** (`/app/forgot-password`): manda um link por e-mail se a conta existe. A resposta é a
  mesma com ou sem conta, para a tela não revelar quem tem cadastro. O link vale 60 minutos e só pode ser
  usado uma vez (`/app/reset-password/:token`). A nova senha tem ao menos 8 caracteres e confirmação.
  Redefinir a senha encerra as sessões `web` da pessoa e não toca na sessão da staff.
- **Confirmação de e-mail.** A ação `sendEmailVerification` e a rota `/api/auth/email/verify` existem e
  funcionam (o link vale 60 minutos, uso único; o GET só mostra o botão e o POST confirma). Nenhuma tela
  chama a ação, então hoje a confirmação só vem de um provedor social que confirmou o e-mail. Trocar o
  e-mail em Configurações limpa a confirmação.
- **Sair** encerra a sessão `web`.

## Onboarding

Rota `/app/onboarding`, uma pergunta por tela, com "Pergunta N de 4". Abre na primeira pergunta ainda sem
resposta. Quem criou a conta na Basement ou no Job Finder vê "Sua conta He4rt foi criada na Basement. Faltam
só algumas perguntas para o Hub." e começa onde parou.

| # | Pergunta | Opções | Obrigatória |
| --- | --- | --- | --- |
| 1 | O que você quer agora? | Aprender; Conseguir trabalho; Evoluir onde estou | Sim |
| 2 | Quais áreas te interessam? | Front-end, Back-end, Full-stack, Mobile, QA, DevOps, Dados/IA, Cybersec; ao menos uma | Sim |
| 3 | Qual é o seu ponto de partida? | Estou começando; Júnior; Pleno; Sênior | Sim |
| 4 | Quais linguagens te interessam? | Até 5, de uma lista fixa de 23 | Não: tem "Pular" |

- Só se avança depois de responder as anteriores: "Responda às etapas anteriores antes de continuar."
- A última resposta (ou o "Pular" das linguagens) termina o onboarding (`onboardedAt`) e dispara
  `onboarding_completed`. Antes, `onboarding_started` e `onboarding_step_completed` ou `onboarding_skipped`.
- No fim, se a staff cadastrou o convite do WhatsApp, aparece uma linha opcional com o link.
- O ponto de partida não aparece no perfil público. O texto da tela promete que o capitão o vê ao analisar
  uma candidatura, mas a API não manda o campo a outras contas (ver [Em aberto](#em-aberto)).
- O objetivo pode ser mudado depois em Configurações.
- O app só abre com o onboarding terminado. O GitHub não conta: quem não o vinculou usa o Feed e o Mural
  normalmente. A última pergunta avisa que o GitHub é opcional e que é preciso para entrar num squad, se
  candidatar ou pedir validação.
- **GitHub nas ações.** Sem o GitHub, estas ações recusam com uma mensagem que diz para quê ele serve, e a
  tela troca o botão por "Vincular o GitHub" (que leva a Configurações › Contas vinculadas): se candidatar
  a um projeto ("Vincule o GitHub para participar de squads."), confirmar o lugar oferecido, pedir validação
  ("Vincule o GitHub para pedir validação.") e pedir para ser validador ("Vincule o seu GitHub para
  validar."). O teste de entrada acha o PR pela conta do GitHub: sem o vínculo a página leva a vinculá-lo e o
  webhook é ignorado. Cada recusa dispara `github_required_refused`, com a ação que pediu.
- Ao vincular o GitHub, o Hub deixa uma sugestão de áreas e linguagens para a pessoa adicionar ao perfil ou
  descartar (em Contas vinculadas). A sugestão é fixa no protótipo (ver [`integracoes.md`](./integracoes.md)).

## Idade mínima

- O cadastro confere a idade: 18 anos ou mais. É a única conferência.
- O login de uma conta já existente (e-mail e senha, ou provedor social com e-mail de uma conta) não
  confere a idade, inclusive nas contas vindas da Basement e do Job Finder. **Regra confirmada:** 18+
  também vale para essas contas. A integração precisa impedir entrada abaixo da idade; não há base antiga
  de produção a migrar. O estado atual do código não é uma exceção à regra.
- Os termos e o aviso de coleta dizem a mesma coisa: abaixo de 18 a conta não é criada e nenhum dado é
  guardado.

## Termos e aviso de coleta

- `/app/terms`: termos de uso. O texto é o modelo aprovado pela staff, com os pontos de 02/12/2026
  decididos, e ainda precisa de revisão jurídica antes de ir ao ar.
- `/app/usage-data`: aviso de coleta de dados de uso (PostHog e Clarity, dados mascarados).
- O aceite é um só, no cadastro, e grava `termsAcceptedAt` e `usageNoticeAcceptedAt`.
- O aceite do Showcase (diretrizes) e o do código de conduta (primeira candidatura a um squad) são pedidos
  uma vez, no momento da ação. Estão em [`showcase.md`](./showcase.md) e [`squads.md`](./squads.md).
- Pedidos de acesso, correção ou exclusão de dados vão pelo e-mail da He4rt, com resposta em até 15 dias
  (texto dos termos). O membro também baixa os próprios dados e exclui a conta em Configurações (ver
  [Perfil](#perfil)).

## Perfil

Rota `/app/settings/profile`, em quatro abas: **Perfil**, **Trajetória**, **Publicação** e **Notificações**
(as do Mural, ver [`mural.md`](./mural.md)). A aba abre pelo parâmetro `?aba=`.

### Aba Perfil

- **Sobre você:** foto, Sobre (texto de até 5.000 caracteres), cidade (lista de municípios), situação
  (Trabalhando, Procurando trabalho, Estudando), "Aberto a oportunidades", idiomas falados com nível
  (Básico, Intermediário, Avançado, Fluente, Nativo), áreas, linguagens (até 5), ponto de partida,
  objetivo e link do portfólio (`https://`).
- **Contas vinculadas:** GitHub, Discord, Google e LinkedIn. "Desconectar" some quando a conta é o único
  login (aparece "Único login"). Validador ativo não desconecta GitHub nem LinkedIn.
- **Senha** (cartão logo abaixo de Conta). Conta com senha: "Trocar senha", com senha atual, nova senha (ao
  menos 8 caracteres, o mesmo mínimo do cadastro) e confirmação; senha atual errada, nova igual à atual e
  confirmação diferente são recusadas. Conta que veio só de login social (sem senha): "Criar senha", sem
  senha atual. Nos dois casos a API encerra as outras sessões `web` da conta (como a recuperação de senha) e
  mantém a de quem trocou; a sessão da staff não é tocada. A tela sabe qual dos dois mostrar pelo campo
  `hasPassword`, que a API calcula do hash e só manda ao dono e à staff. Eventos: `password_changed` e
  `password_created`, só com `userId`.
- **Conta:** nome e e-mail. O e-mail não pode estar em uso por outra conta. O nome passa pela moderação
  automática.
- **Seus dados** (cartão abaixo de Senha). "Baixar meus dados" baixa um arquivo JSON
  (`he4rt-meus-dados-AAAA-MM-DD.json`) com o que a API devolve à própria pessoa: conta (sem senha), perfil,
  trajetória com o histórico, publicações (Feed, comentários, discussões, Showcase, coleções e salvos),
  teste de entrada, candidaturas e participações em squad, créditos de entrega, validações recebidas e dadas
  com os pedidos e contestações, e notificações. Nunca vai o hash de senha, nem o que só a staff lê (quem
  removeu uma publicação, conflitos declarados por validadores), nem texto ou dado de outra pessoa. Ler os
  próprios dados não é uma mudança: a ação não deixa recibo de idempotência na API. Evento: `data_exported`.
- **Excluir conta** (cartão abaixo de Seus dados). Segue a seção 5 dos termos. O cartão avisa que não tem volta
  e o botão "Excluir minha conta" abre uma confirmação que lista o que sai e o que fica e pede a senha (ou o
  e-mail digitado, em conta só de login social). A conta fica **anonimizada**: a linha do usuário permanece, com
  o nome "Um membro", e-mail `<id>@conta-excluida.invalid`, usuário `membro-<id>` e `deletedAt`; o login e todas
  as sessões da conta caem.
  - Sai: nome, e-mail, data de nascimento, bio, objetivo, situação, ponto de partida, cidade, foto, redes
    vinculadas, senha e sessões; o perfil e a trajetória com o histórico, a Matriz, as candidaturas, o teste de
    entrada, as notificações, os salvos, as coleções e as reações; as publicações do Feed não compartilhadas com
    a comunidade (o diário); os rascunhos do Showcase; as validações pedidas e ainda sem validador (canceladas);
    a pessoa sai dos squads em que estava (o log registra a saída).
  - Fica, assinado por "Um membro": o que era público e coletivo (publicações compartilhadas no Feed,
    comentários, discussões, projetos publicados no Showcase e o retorno que a pessoa deu); o log dos squads, as
    entregas e os créditos (as contribuições); as validações recebidas e dadas, sem o nome do titular (o nome do
    validador no registro vira "Um membro"; o perfil publicado some, então nada leva à pessoa).
  - Recusa, com o que fazer antes: capitão de squad (avise a saída em Meu squad e passe o squad), validador
    ativo ou com validação aceita em andamento (pause ou saia do time em Validador › Configurações) e conta da
    staff (a exclusão da staff é do super admin, em Usuários). Senha ou e-mail errados também recusam. Quando a
    ação recusa, o cartão mostra o motivo no lugar do botão. Evento: `account_deleted`.
- A cobertura do perfil (completude) é calculada pela plataforma a cada gravação e o membro não a edita:

| Campo | Pontos | Campo | Pontos |
| --- | --- | --- | --- |
| Áreas | 15 | Cidade | 10 |
| Linguagens | 10 | Situação | 10 |
| GitHub vinculado | 10 | LinkedIn vinculado | 8 |
| Ponto de partida | 10 | Portfólio | 7 |
| Sobre | 10 | Foto | 10 |

  Nome, e-mail, usuário, data de nascimento e objetivo não contam. Ao chegar a 100% pela primeira vez
  dispara `profile_completed`. O cartão "Complete seu perfil" lista o que falta e some quando nada falta.
  A completude nunca decide quem vê o perfil.

### Aba Publicação

- O interruptor "Publicar meu perfil" liga e desliga o perfil público. Mostra o link `/members/<usuário>`
  e "Copiar link".
- Desligado: quem abre o link vê só "Este perfil é privado". Ligado: "Qualquer pessoa com o link vê seu
  perfil. Ponto de partida e data de nascimento nunca aparecem."
- Eventos: `profile_published` e `profile_unpublished`.
- Validador ativo não despublica o perfil: o nome dele nas validações leva ao perfil. Para despublicar, ele
  pausa ou sai do time de validadores. A mensagem é a de `VALIDATOR_LOCK`.

## Trajetória

A trajetória é o registro de evolução do membro. São cinco tipos, do mais fraco ao mais forte como
prova (o perfil desenha um marcador diferente para cada um):

| Tipo | De onde vem | Quem escreve |
| --- | --- | --- |
| Competência declarada | Coleção `knowledge` ("Competências") | O membro |
| Curso ou certificação (aprendizagem registrada) | Coleção `learnings` (cursos e certificações) e `articles` (artigos no dev.to); cursos concluídos na Basement entram com origem "Basement" | O membro; a Basement |
| Experiência registrada | Coleção `experiences` | O membro |
| Competência demonstrada | Entrega aceita num squad, e `evidences` (commit, PR ou repositório de um projeto He4rt) | O Hub confere. O membro não adiciona evidência à mão |
| Competência validada | Validação registrada e publicada pelo membro | O validador |

Regras das coleções (Configurações › Trajetória):

- Cada registro tem a visibilidade **Privado**, **Comunidade** ou **Público**. O formulário começa em
  Privado. Mudar a visibilidade guarda a versão anterior.
- Datas em `AAAA-MM-DD`, nunca no futuro. Experiência: o término não pode ser anterior ao início.
- Limites de texto: competência 100 caracteres; título 160; organização 160; atuação 120; descrição,
  resumo e contexto 2.000. O texto passa pela moderação automática.
- Artigo: só link `https://dev.to/<autor>/<artigo>`. Certificado: link `https://` opcional.
- Registro vindo da Basement ou de um projeto de squad não muda de conteúdo e não é removido; muda só a
  visibilidade. Um curso ligado a uma publicação do Feed também não é removido.
- Evidência técnica não é criada pelo membro: "Evidência técnica vem das suas entregas nos squads. Projeto
  de fora vai para o Showcase."
- Editar ou excluir guarda o conteúdo anterior em "Histórico da trajetória". O histórico é privado: só o
  dono e a staff o leem. Uma correção nunca apaga o anterior.
- Participação em squad e validação não são coleções do membro. A participação entra no perfil por padrão
  e hoje o membro pode esconder cada uma (card "Squads"); o histórico do squad não muda. A validação só
  entra quando o membro a publica.
- Eventos: `trajectory_record_added`, `trajectory_record_updated`, `trajectory_record_deleted`.

## Perfil público

Rota `/members/:username` (módulo `landing`). O link antigo `/app/members/:username` redireciona.

- Lê a identidade do usuário (nome, foto, Sobre, áreas, linguagens, idiomas, cidade, links) e os registros
  da trajetória. Só existe para quem terminou o onboarding. Outro usuário: "não encontrado".
- Perfil não publicado: o dono vê o perfil com um aviso e o botão "Publicar meu perfil"; os outros veem
  "Este perfil é privado. O membro ainda não publicou o perfil."
- Cabeçalho: foto, nome, uma linha (a experiência atual ou as áreas), GitHub, LinkedIn, portfólio, UF e
  "membro desde". O dono troca a foto e a capa ali mesmo. O selo de validador aparece com cargo e empresa.
- Abas (`?aba=`): Visão geral (Sobre e, ao lado, resumo, jornada e conquistas), Trajetória, Validações,
  Publicações e Showcase. Os links antigos de Atividade e Fórum levam ao Showcase, e o de Salvos leva o
  dono a `/app/saved`.
- A **Trajetória** é a linha do tempo (`git log --graph`): o membro é a linha principal, cada passagem por
  squad é um ramo, e as validações publicadas dividem um ramo. Entram só os registros que a visibilidade
  deixa o leitor ver, as participações em squad não escondidas e as validações publicadas.
- **Validações**: só as publicadas, inteiras, com a versão mais recente de cada uma.
- **Publicações** e **Showcase**: só o que o autor escolheu mostrar no perfil.
- **Ver como:** o dono escolhe ler o próprio perfil como "Você", "Comunidade" (`?ver=membro`) ou "Público"
  (`?ver=visitante`). O recorte é o mesmo que o leitor teria, e o aviso do dono lista o que falta
  preencher.

| O leitor | Registros que vê |
| --- | --- |
| Dono | Todos, inclusive privados |
| Membro logado | Comunidade e público |
| Visitante (sem login) | Só público |

## Conquistas e jornada

Resumo. O catálogo, as regras de apuração e a visibilidade estão em [`achievements/`](./achievements/spec.md).

- **Jornada:** cinco estágios por evidência, que nunca caem: Membro (concluiu o onboarding), Preparado
  (teste de entrada aprovado), Praticante (entrou num squad), Com entrega (primeira entrega aceita) e
  Validado (primeira validação registrada). Não é senioridade. **Contribuidor** é um selo paralelo de quem
  foi capitão, validador ou revisor do teste.
- O dono lê o estágio que alcançou. Os outros leem o mais alto que está **publicado**: contam só squads
  não escondidos e validações publicadas.
- **Conquistas:** marcos apurados pela plataforma, sem pedido do membro. Seguem a origem: aparecem sozinhas
  quando o registro de origem é visível e somem quando ele é escondido. As que dependem de um registro
  privado aparecem só para o dono, marcadas.
- Nada de contagem pública, ranking, raridade nem XP de outra pessoa.
- O catálogo tem 84 conquistas (as de número 36 e 40 saíram em 03/12). O código só apura as que têm regra.
  Ver [Ainda não implementado](#ainda-não-implementado).

## Rotas e ações

### Telas

| Rota | O que é | Quem acessa |
| --- | --- | --- |
| `/app/login` | Entrar | Visitante |
| `/app/register` | Criar conta | Visitante |
| `/app/forgot-password`, `/app/reset-password/:token` | Recuperar senha | Visitante |
| `/app/onboarding` | Perguntas do perfil | Conta sem onboarding |
| `/app/terms`, `/app/usage-data` | Termos e aviso de coleta | Todos |
| `/app/settings/profile` | Perfil, trajetória, publicação; Senha, Seus dados e Excluir conta na aba Perfil | Membro |
| `/members/:username` | Perfil público | Todos, conforme a publicação |

### Ações

| Ação (nome) | Função | Quem | Erro esperado |
| --- | --- | --- | --- |
| `panel-app.registration.store` | `register` | Visitante | Os da tabela do cadastro |
| `panel-app.session.store` | `login` | Visitante | "E-mail ou senha inválidos.", "Muitas tentativas. Tente de novo em N minutos." |
| `panel-app.social-session.store` | `socialLogin` | Visitante, vindo do provedor | Chamada só pelo callback de OAuth (`server/social-oauth.ts`); fora do debug a API recusa a chamada direta do navegador |
| `panel-app.social-registration.destroy` | `cancelSocialSignUp` | Visitante | |
| `panel-app.onboarding.update` | `answerOnboardingStep` | Dono da conta | "Escolha um objetivo.", "Escolha ao menos uma área.", "Escolha até 5 linguagens.", "Esta pergunta não pode ser pulada." |
| `panel-app.session.destroy` | `logout` | Membro | |
| `panel-app.password-reset-link.store` | `sendPasswordResetLink` | Visitante | "Informe um e-mail válido." |
| `panel-app.new-password.store` | `resetPassword` | Quem tem o link | "As senhas não conferem.", "Este link expirou ou já foi usado. Peça um novo." |
| `panel-app.email-verification-notification.store` | `sendEmailVerification` | Dono da conta | "Seu e-mail já está confirmado." Sem tela |
| `panel-app.email-verification.store` | `verifyEmail` | Quem tem o link | "Este link expirou ou já foi usado. Peça um novo." |
| `panel-app.settings.profile.update` | `updateProfile` | Dono | "O nome precisa ter ao menos 2 caracteres.", "Este e-mail já está em uso." |
| `panel-app.settings.password.update` | `updatePassword` | Dono, conta com senha | "A senha atual está incorreta.", "A senha precisa ter ao menos 8 caracteres.", "As senhas não conferem.", "A nova senha precisa ser diferente da atual.", "Sua conta entra só com login social. Crie uma senha primeiro." |
| `panel-app.settings.password.store` | `createPassword` | Dono, conta sem senha | Os da senha nova, e "Sua conta já tem senha. Troque a senha." |
| `panel-app.settings.data-export.show` | `exportMyData` | Dono | "Esta ação é de outra conta." |
| `panel-app.settings.account.destroy` | `deleteAccount` | Dono | "A senha está incorreta.", "Digite o seu e-mail como está na conta.", e o motivo do bloqueio (capitão, validador, staff) |
| `panel-app.settings.member-profile.update` | `updateMemberProfile` | Dono | Áreas, Sobre, foto, cidade, idiomas e portfólio inválidos |
| `panel-app.settings.profile-publication.store` e `.destroy` | `setProfilePublished` | Dono | Mensagem do validador ativo ao despublicar |
| `panel-app.settings.linked-accounts.store` e `.destroy` | `connectAccount`, `disconnectAccount` | Dono | "Este GitHub já está vinculado a outra conta.", "Esta é a única forma de entrar na sua conta. Vincule outra ou crie uma senha antes." (a senha se cria em Configurações › Senha) |
| `panel-app.settings.github-suggestion.update` e `.destroy` | `resolveGithubSuggestion` | Dono | "Não há sugestão do GitHub." |
| `panel-app.settings.trajectory.store`, `.update`, `.destroy` | `saveTrajectoryRecord`, `deleteTrajectoryRecord` | Dono | Revise o campo; evidência recusada; registro de origem não editável |
| `panel-app.settings.trajectory.visibility.update` | `setTrajectoryVisibility` | Dono | "Escolha quem pode ver o registro." |
| `panel-app.settings.trajectory.squad-participations.update` | `setSquadParticipationShown` | Dono | "Esta participação não existe mais." |
| `panel-app.members.cover.update`, `panel-app.members.photo.update` | `updateProfileCover`, `updateProfilePhoto` | Dono | "Não foi possível usar esta imagem. Tente outra." |

A API confere quem age: o primeiro parâmetro `userId` tem de ser o usuário logado ("Esta ação é de
outra conta."). Nenhuma ação do perfil aceita outro usuário.

### Eventos de medição

`account_created`, `onboarding_started`, `onboarding_step_completed`, `onboarding_skipped`,
`onboarding_completed`, `github_required_refused`, `account_linked`, `profile_completed`, `profile_published`,
`profile_unpublished`, `signup_blocked_underage`, `trajectory_record_added`, `trajectory_record_updated`,
`trajectory_record_deleted`, `profile_cover_updated`, `password_changed`, `password_created`, `login_locked`, `data_exported`, `account_deleted`. O catálogo completo e o que dispara de fato está em
[`metricas.md`](./metricas.md). Os eventos só gravam numa tabela local.

## Quem vê o quê

O quadro completo está em [`privacidade.md`](./privacidade.md). No perfil:

| Dado | Dono | Membro logado | Visitante | Staff (painel) |
| --- | --- | --- | --- | --- |
| Nome, foto, usuário | Sim | Sim | Só se o perfil está publicado (squads mostram "Um membro") | Sim |
| Sobre, áreas, linguagens, idiomas, cidade, portfólio, GitHub e LinkedIn | Sim | Se publicado | Se publicado | Sim |
| Registro da trajetória | Todos | Comunidade e público | Público | Sim |
| Ponto de partida, objetivo, situação | Sim | Não | Não | Sim |
| "Aberto a oportunidades" | Sim | Não | Não | Sim |
| E-mail e data de nascimento | Sim | Não | Não | Sim (a data não aparece em tela nenhuma) |
| Histórico da trajetória | Sim | Não | Não | Sim |

## Estados e erros esperados

- **Cadastro:** menor de 18 (erro no campo da data, tela limpa); e-mail com conta; usuário em uso; sem
  aceite; senha curta.
- **Login:** senha errada; login social de e-mail não confirmado (pede a senha); login social de e-mail
  novo (vai ao cadastro); Discord e Google fora do debug (a API recusa com "Autentique pelo próprio
  provedor." ou "Vincule a conta pelo próprio provedor.").
- **GitHub:** sem configuração, `/api/github/oauth/start` mostra "GitHub não configurado". GitHub sem
  e-mail público ou verificado: "Seu GitHub não mostra um e-mail. Crie a conta com e-mail e senha e vincule
  o GitHub depois, em Configurações." GitHub de outra conta: "Este GitHub já está vinculado a outra conta."
- **Onboarding:** pergunta pulada fora da ordem; "Pular" em pergunta obrigatória.
- **Perfil:** nada preenchido (cartão de completude); perfil privado; perfil sem trajetória ("ainda não
  publicou registros na trajetória"); perfil inexistente; foto ou capa grande demais; Sobre acima de 5.000
  caracteres.
- **Recuperação de senha:** link expirado ou já usado.
- **Carregando e vazio:** cada tela reserva o espaço da mensagem (`<FormMessage>`).

## Ações de debug

Cada tela registra as suas (Alt+D): preencher conta da Basement e do Job Finder no login; menor de 18,
sem aceite, usuário em uso e e-mail já cadastrado no cadastro; recomeçar as
perguntas no onboarding; abrir cada aba, perfil completo, sem trajetória, privado, de validador e
inexistente, e vários cenários de trajetória no perfil público. As ações que mudam o estado direto só
funcionam com `HUB_DEBUG=1`.

## Em aberto

Não são regra. Cada item diz o que o código faz hoje.

- **Limite por IP e troca de senha.** O limite aprovado é 5 senhas erradas e 15 minutos, implementado
  por e-mail e entrada. Proteções adicionais não foram definidas. Configuração pelo super admin é evolução
  posterior, não motivo para retirar a proteção atual.
- **Confirmação de e-mail sem tela.** A ação e a rota existem e nenhuma tela as chama. Falta decidir onde
  a pessoa pede e confirma, e se o e-mail confirmado muda alguma regra (hoje só a conquista "e-mail
  confirmado" lê o campo). `verifyEmail` também não dispara `email_verified`.
- **Excluir conta: o que acontece com as validações.** O Hub já deixa o membro excluir a própria conta
  (Configurações › Excluir conta) e implementa o que os **termos de uso** dizem, que é o que a pessoa leu e
  aceitou: as contribuições nos squads ficam no log e as validações, dadas ou recebidas, ficam **sem o nome do
  titular**. O levantamento de lacunas de 04/12 registra uma decisão do Daniel de 02/12 com outro texto:
  as validações **deixam de existir para o membro, inclusive no perfil público**, e continuam no histórico de
  quem as registrou. Não afirmar contradição sem conferir o acesso resultante. Hoje, na
  conta excluída, a validação continua no histórico do validador (com o membro como "Um membro") e some do
  perfil público porque o perfil deixa de existir. O texto citado da decisão também preserva o histórico
  de quem registrou: ele **não autoriza apagá-lo**. Falta conferir a diferença concreta de acesso e alinhar
  a redação dos termos, sem presumir conflito nem escolher uma remoção adicional. Se necessário, ajustar
  `anonymizeAccount` em `src/mocks/account-deletion.ts`. Outros pontos em aberto da exclusão: o pedido por
  e-mail dos termos (seção 5) continua valendo e a seção não menciona a tela; a conta da staff não se exclui
  pela tela; o PostHog e o Clarity (ainda não integrados) precisarão apagar a pessoa também. A exclusão pela
  staff está em [`staff.md`](./staff.md).
- **Termos novos.** Os termos dizem que o membro precisa aceitar uma nova versão para continuar. O código
  só grava o aceite do cadastro e não tem versão nem novo aceite.
- **"Um membro".** A decisão de 04/12 diz que quem não quer aparecer deixa o perfil não publicado e
  "aparece como Um membro". Hoje só o visitante vê "Um membro" (nas páginas públicas de squad e projeto); o
  membro logado vê o nome e a foto de quem não publicou. O time não disse se o membro logado também deve
  ver "Um membro".
- **Completude e squad.** O cartão "Complete seu perfil" diz que Áreas, Linguagens, GitHub e Sobre são
  "necessários para entrar em squad", e que Cidade, Situação, LinkedIn e Foto são "necessários para se
  candidatar a vagas". Nenhuma ação confere isso: a candidatura confere teste de entrada, GitHub e código
  de conduta. O texto pode prometer mais do que o produto exige.
- **Senioridade.** O onboarding pergunta o ponto de partida (Estou começando a Sênior) e a Matriz pede
  Júnior 1 a Sênior. O `PRODUCT.md` diz competências "sem senioridade geral". Ver
  [`competencias.md`](./competencias.md).
- **Ponto de partida para o capitão.** O onboarding e o Perfil dizem que o capitão vê o ponto de partida ao
  analisar a candidatura. O estado que a API manda a outras contas zera o campo (`publicUser` em
  `server/actions.ts`; o teste de acesso confere isso), então com a API o capitão não o vê. Falta decidir se
  a API manda o campo ao capitão do projeto ou se o texto muda.
- **Usuário.** O código não permite trocar o usuário, que é o link do perfil. Sem decisão sobre troca.
- **Origem da conta.** O Hub guarda a origem como um campo. Sem decisão sobre quem é a fonte oficial
  única da identidade quando a Basement e o Job Finder existirem. Ver [`integracoes.md`](./integracoes.md).
- **XP.** Depois do MVP. A tabela de `PRODUCT_METRICS.md` é hipótese para a etapa de gamificação, não
  requisito da entrega atual. Conquistas manuais da staff são um fluxo separado, com tela própria.
- **Participação em squad no perfil.** A decisão de 04/12 tira o interruptor. Falta dizer o que acontece
  com quem já escondeu uma participação (hoje isso muda o estágio público da jornada).
- **Modelo das conquistas no perfil.** A spec de conquistas guarda três modelos em teste; o perfil mostra a
  caixa na coluna lateral. Sem escolha final.

## Ainda não implementado

- **Participação em squad sempre no perfil.** Remoção do interruptor e mudanças no grafo estão parciais;
  pendentes de integração e validação para o MVP.
- **Enquete mensal do objetivo.** Consenso do time. Há card, histórico, ações e modelo parciais; falta
  concluir a entrega e confirmar privacidade na API. Não é mais correto dizer que não há arquivos.
- **Idade na entrada de conta externa.** Regra 18+ já decidida; falta completar a aplicação no fluxo.
- **Confirmação de e-mail na interface.** Só a ação e a rota.
- **Nova versão dos termos com novo aceite.**
- **Conquistas automáticas sem regra e XP.** Depois do MVP. A concessão manual já tem tela em
  `/admin/community/achievements`; ver `staff.md`.
- **Login com Discord e Google em produção.** OAuth e botões existem; faltam credenciais e teste com
  os provedores. Não esconder os botões. Ver `integracoes.md`.
- **Troca de usuário e de data de nascimento.**
