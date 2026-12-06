# Mural da He4rt

| | |
|---|---|
| Status | Em uso na main |
| Último registro | 2026_12_06_204600_mural_correcao_da_spec |
| Conferido com a main | 2026-12-06, commit a89bf4f |
| Orb responsável | Mural de comunicados |

O histórico desta spec fica em [`registros/`](./registros/), nos arquivos com a área `mural`.

## Resumo

Regras do Mural da He4rt (`/app/mural`): a página oficial de comunicados, novidades, candidaturas de
projetos e eventos. O código está em `src/modules/panel-app/features/community/mural`, nos componentes
`src/modules/panel-app/components/mural-*` e em `src/modules/panel-app/lib/mural.ts`.

O Mural é uma POC e é de outra orb. Este documento descreve o que o código faz hoje e não propõe
mudança. As **vagas exclusivas** ficam fora: o Mural não é o mural de vagas, e a regra de acesso a vaga
do `PRODUCT.md` não vale para ele. O que o time só decidiu, sem código, está em **Estado na main**.

- O Mural é a página oficial da comunidade, aberta também a visitantes. Tudo o que a staff publica sai
  assinado como **He4rt Developers**.
- Há quatro tipos de post: Novidade, Comunicado, Candidatura e Evento.
- O membro reage com três reações fixas. Não há comentários nem ordenação por popularidade.
- Rascunho, agendamento, despublicação e histórico de edições ficam com a staff.
- O local e o endereço de um encontro presencial exigem login. O visitante vê só a cidade.
- Um comunicado pode ser fixado. Ele abre o Mural e o topo do Feed.
- As notificações do Mural são simuladas. Nenhuma mensagem é enviada.
- O Mural alimenta o Feed (comunicado fixado e "Próximos encontros") e a landing (três posts).

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Autoria | A staff publica sempre como He4rt Developers | PRODUCT.md; código |
| Quem publica | Qualquer pessoa da staff (papel diferente de membro), pelo próprio `/app/mural` | Código (`canPublishMural`) |
| Leitura | Aberta a visitantes. Rascunhos e histórico editorial são da staff | PRODUCT.md; código |
| Participação | Membros reagem. Sem comentários. Sem ordem por popularidade | PRODUCT.md; código |
| Local de encontro presencial | O local e o endereço exigem login | PRODUCT.md; código |
| Notificações | Simuladas nesta POC | PRODUCT.md; código |
| Vagas exclusivas | Não fazem parte do Mural. O Mural da comunidade não é o mural de vagas de emprego | PRODUCT.md; revisão de 05/12 |
| Comunicado fixado | Permanece no Feed, sem destaque de fixado na landing | Revisão de 05/12 |
| Anúncio ao reabrir candidaturas | A preferência por rascunho automático com revisão da staff e lista "Para publicar" continua anotada em [`proximos-passos.md`](./proximos-passos.md), não como anúncio automático aprovado. Usar a lista de espera antes de anunciar reabertura | Revisão de 05/12 |
| Convite do WhatsApp | A tela só o mostra a quem está logado | Código. A anotação da Dandan de 04/12 pede o mesmo, mas não é regra do time |
| GitHub | Não é exigido para usar o Mural | Consenso; onboarding já não exige |
| Encontros fixos | Reunião semanal, Aulão semanal e Pub da He4rt ficam só no formulário de publicar, não no Mural | Daniel, nesta orb; código |

## Fluxos

### Publicar, agendar e despublicar

- A staff escolhe entre **Publicar agora**, **Agendar** (data e hora no futuro) e **Salvar rascunho**.
- Um post é de leitura pública quando a data de publicação já passou e ele não foi despublicado. O
  estado muda com a hora, sem criar outro post.
- A staff vê o estado em chips: Rascunho, Agendado e Despublicado.
- Despublicar tira o post da leitura pública e tira a fixação. O registro interno continua, com quem
  despublicou. Para voltar, a staff usa "Publicar ou agendar".
- Editar guarda a versão anterior. Um post publicado e editado mostra "editado". O tipo não muda.
- Se a edição de um evento já publicado muda a data, a hora, a duração ou o lugar, a staff precisa
  escolher **Avisar** ou **Não avisar**. A escolha é registrada, e nenhum aviso sai (simulação).
- O histórico mostra quem criou, publicou, editou e despublicou, com o conteúdo anterior e as
  notificações simuladas do post.

### Publicar um evento: avulso ou encontro fixo

Ao criar um post do tipo Evento, o formulário mostra o campo **Encontro**, com a dica "Os encontros
fixos já vêm com a próxima data, o horário, o lugar e o texto." As opções são:

| Opção | Quando | Duração | Lugar | Texto preenchido |
| --- | --- | --- | --- | --- |
| Evento avulso (padrão) | "Uma live, um workshop, a Conf." | | | Nada: a staff preenche tudo |
| Reunião semanal | Toda segunda, às 21h | 1h | Twitch, `https://www.twitch.tv/he4rtdevs` | Descrição da reunião e "A conversa continua no Discord: https://discord.com/invite/he4rt" |
| Aulão semanal | Toda quarta, às 19h | 1h30 | Twitch, `https://www.twitch.tv/he4rtdevs` | "Uma aula ao vivo por semana, com tema novo a cada quarta." e o convite do Discord |
| Pub da He4rt | No último sábado do mês, às 18h, a partir de 01/01/2027 | 4h | Presencial: Pub da He4rt, Cachoeira Paulista, SP. O endereço vem vazio | "Encontro presencial da comunidade no último sábado do mês, para conversar fora da tela." Sem o Discord |

- Escolher um encontro fixo preenche a próxima data que ainda não começou, a duração e o lugar. O título
  e o texto só são preenchidos quando estão vazios, para não apagar o que a staff já escreveu. A staff
  acrescenta o tema.
- O dia e a hora são os do horário de Brasília (sem horário de verão), convertidos para a data do post.
  O campo "Data e hora" mostra a hora no fuso de quem edita: "No seu fuso. Cada pessoa vê no próprio."
- O campo Encontro só aparece ao criar. Editar um evento não o mostra.
- Os encontros fixos são uma lista no código (`mural/lib/fixed-events.ts`), sem tabela. Eles não
  aparecem no Mural por si só: só o post publicado aparece.

## Telas e rotas

| Rota | Tela | Arquivo |
| --- | --- | --- |
| `/app/mural` | Mural. Aceita `?tipo=` | `mural/pages/index.tsx` |
| `/app/mural/:postId` | Um post | `mural/pages/index.tsx` |
| `/admin/system/settings` | Convite do WhatsApp | `panel-admin/.../settings/pages/show.tsx` |

O Mural usa o layout que o visitante e o membro dividem: o membro lê com a barra lateral do Hub e o
visitante com a barra pública.

## Regras

### Tipos de post

| Tipo | Rótulo | Campos próprios | Dica no formulário |
| --- | --- | --- | --- |
| `news` | Novidade | Link opcional "Ver o que mudou" | "Mudanças no próprio Hub, como um changelog para pessoas." |
| `notice` | Comunicado | Pode ser fixado | "Regras, manutenção, parcerias: tudo da comunidade que não é produto." |
| `application` | Candidatura | Projeto de squad, abertura, encerramento. O texto traz os critérios | "Vagas abertas num projeto de squad, com prazo." |
| `event` | Evento | Data e hora, duração, lugar, gravação opcional | "Lives, workshops e encontros, com data e lugar." |

- O título tem até 120 caracteres. O texto tem até 2000. O texto vazio pede "Escreva o texto.", "Escreva
  os critérios." ou "Escreva a descrição.", conforme o tipo.
- Título e texto passam pela moderação automática de termos ofensivos.
- O link da Novidade começa com `https://` ou é um caminho do Hub.
- Candidatura: o projeto, a abertura e o encerramento são obrigatórios, e o encerramento vem depois
  da abertura.
- Evento: a duração vai de 15 minutos a 12 horas. O lugar é online (`https://`, na Twitch, no
  YouTube ou no Discord) ou presencial (local, endereço, cidade e UF com duas letras maiúsculas). A
  gravação, se houver, começa com `https://`.
- O tipo de um post não muda. Para outro tipo, cria-se um post novo.
- O formulário oferece um evento avulso e três encontros fixos. Ver **Fluxos**.

### Estados que seguem as datas

| Tipo | Estados | Chip |
| --- | --- | --- |
| Evento | Em breve, Hoje, Ao vivo, Encerrado | Ao vivo tem um ponto que pulsa |
| Candidatura | Em breve, Abertas, Fecham hoje, Encerradas | |

- Um evento encerrado com gravação mostra "Ver a gravação".
- Uma candidatura mostra "Ver vagas e se candidatar" e, encerrada, "Ver o projeto". Os dois levam à
  página pública do projeto, `/squads/:squad/projects/:project`. O card traz os lugares livres, que o
  Hub calcula.
- As datas do post de candidatura são as do próprio post. O código não as liga à janela de
  candidaturas do projeto: a staff cria o post à mão.

### Fixar

- Só comunicado publicado se fixa. Outro tipo dá "Só comunicados ficam fixados." Um não publicado dá
  "Publique o comunicado antes de fixá-lo."
- Vale o comunicado fixado mais recentemente. Ele abre o Mural, os "Destaques do dia" e o topo do
  Feed.
- A staff vê o rótulo "Fixado" no Mural. No Feed, todos os membros o veem.

### Leitura

- Abas (`?tipo=`): Tudo, Novidades, Comunicados, Candidaturas, Eventos e, só para a staff, "Rascunhos e
  agendados".
- A linha do tempo põe o fixado primeiro e depois os mais recentes. Nada é ordenado por reação.
- Em "Tudo", o bloco "Destaques do dia" reúne o comunicado fixado, o próximo evento e as
  candidaturas abertas, em ordem de encerramento.
- Cada post abre sozinho em `/app/mural/:postId`.
- Um post que não é público (ou não existe) mostra "Este post não está disponível." a quem não é
  staff.
- O cabeçalho mostra o perfil oficial, "Comunidade desde 2018", o link das regras da comunidade, o
  Showcase e os canais (Instagram, Twitch, Discord, X, DEV e LinkedIn). O WhatsApp entra primeiro nessa
  lista só para quem está logado e só se a staff tiver cadastrado o convite.

### Reações

- São três: Hype, Uau! e Conquista. A pessoa marca quantas quiser e desmarca clicando de novo.
- A reação aparece na hora do clique e volta atrás só se a ação falhar. Um segundo clique na mesma
  reação enquanto a primeira ainda está sendo enviada é ignorado.
- Só vale em post publicado. O visitante lê a contagem e vê "Entre no Hub para reagir."
- A API troca o autor das reações por vazio para quem lê, e só deixa o da própria pessoa.
- Nada é ordenado nem destacado pelo número de reações.

### Agenda

- O evento tem "Adicionar à agenda": Google Agenda, Outlook.com, Microsoft 365, Apple Agenda e "Outros
  (baixar .ics)". O `.ics` mantém o mesmo identificador, então uma edição atualiza o evento.
- O visitante também usa. Só a escolha de um membro é contada.

### Ponto de post novo

- O item "Mural da He4rt" da barra lateral mostra um ponto quando há post publicado depois da última vez
  que o membro abriu o Mural.
- Abrir a lista limpa o ponto. Abrir um post sozinho (`/app/mural/:postId`) não limpa.

### Notificações do Mural

- O sino do cabeçalho do Mural (só logado) abre as preferências: **Eventos** (publicação e lembrete 24h
  antes) e **Candidaturas** (abertura e lembrete 24h antes do encerramento). Novidades e comunicados
  não notificam.
- A preferência é por membro (`mural_notification_opt_outs`). A mesma preferência aparece nas
  configurações da conta.
- Nada é enviado. O histórico do post mostra o plano simulado: "Evento publicado" ou "Candidaturas
  abertas" e o lembrete de 24h, quando cabe.
- O sino da barra lateral não recebe nada do Mural. Ver
  [`notificacoes-e-ajuda.md`](./notificacoes-e-ajuda.md).

### Convite do WhatsApp

- A staff cadastra o convite em `/admin/system/settings`. Ele começa com `https://chat.whatsapp.com/`.
  Vazio, o convite sai do Hub.
- Quem cadastrou fica registrado só para a staff.

### Quem vê o quê

| | Visitante | Membro | Staff |
| --- | --- | --- | --- |
| Posts publicados, assinados He4rt Developers | Sim | Sim | Sim |
| Rascunhos, agendados e despublicados | Não | Não | Sim |
| Histórico de edições e quem criou, publicou ou despublicou | Não | Não | Sim |
| Local e endereço de encontro presencial | Só a cidade | Sim | Sim |
| Contagem de reações | Sim | Sim | Sim |
| Quem reagiu | Não | Só a própria | Sim |
| Reagir | Não, vai ao login | Sim | Sim |
| Ponto de post novo | Não | Sim | Sim |
| Preferências de notificação | Não | Sim | Sim |
| Convite do WhatsApp na tela | Não | Sim | Sim |
| Publicar, editar, fixar e despublicar | Não | Não | Sim |

O visitante que abre um post presencial vê "Entre no Hub para ver o local e o endereço."

## Modelo de dados

Tabelas em `server/database/schema.sql`. Os estados que seguem as datas (evento acontecendo,
candidatura fechando) são calculados e nunca gravados.

| Tabela | O que guarda |
| --- | --- |
| `mural_posts` | O post: tipo, título, texto, link, projeto e datas da candidatura, início, duração, lugar (JSON online ou presencial) e gravação do evento, `pinned_at`, quem criou, publicou e despublicou, `publish_at` (vazio no rascunho, futuro no agendado), `edited_at` e `unpublished_at`. Só comunicado tem `pinned_at` |
| `mural_post_revisions` | As versões anteriores de um post publicado, com quem editou e se escolheu avisar (`notified_members`). Só a staff vê |
| `mural_post_reactions` | Uma linha por pessoa, post e reação (`hype`, `wow`, `achievement`) |
| `mural_reads` | A última vez que o membro abriu o Mural, para o ponto de post novo |
| `mural_notification_opt_outs` | As notificações do Mural (`event`, `application`) que o membro desligou |
| `community_settings` | Linha única: o convite do WhatsApp, quando e por quem foi cadastrado |

## Ações e erros

| Ação mockada | Função | Quem | Checagens (na ação) |
| --- | --- | --- | --- |
| `panel-app.mural.posts.store` | `storeMuralPost` | Staff | "Só a administração publica no mural."; conteúdo válido; data futura para agendar |
| `panel-app.mural.posts.update` | `updateMuralPost` | Staff | Post existente; mesmo tipo; aviso escolhido quando um evento publicado muda de data, hora, duração ou lugar |
| `panel-app.mural.posts.publication.store` | `publishMuralPost` | Staff | Post fora do Mural; conteúdo válido |
| `panel-app.mural.posts.publication.destroy` | `unpublishMuralPost` | Staff | Post existente e ainda publicado |
| `panel-app.mural.posts.pin.store` e `.destroy` | `setMuralPostPinned` | Staff | Só comunicado; publicado, para fixar |
| `panel-app.mural.posts.reactions.store` | `toggleMuralReaction` | Membro | Reação válida; post publicado |
| `panel-app.mural.posts.calendar.store` | `addEventToCalendar` | Membro | Evento publicado; agenda válida |
| `panel-app.mural.reads.update` | `markMuralSeen` | Membro | Só grava a data da última abertura |
| `panel-app.settings.mural-notifications.update` | `updateMuralNotifications` | O próprio membro | É o dono da conta |
| `panel-admin.community-settings.update` | `updateWhatsappInvite` | Staff | Convite do WhatsApp válido ou vazio |

A API confere que o primeiro parâmetro (`userId` ou `actorId`) é o usuário logado.

| Situação | O que acontece |
| --- | --- |
| Mural sem post | "Nenhum post por aqui ainda." |
| Post fora do ar | "Este post não está disponível." |
| Membro tenta publicar | "Só a administração publica no mural." |
| Post apagado do registro | "Este post não existe mais." |
| Mudar o tipo | "O tipo de um post não muda. Crie um post novo." |
| Publicar o que já está no ar | "Este post já está no mural." |
| Agendar no passado | "Escolha uma data e hora no futuro para agendar." |
| Termo ofensivo | "Revise o texto: ele contém linguagem ofensiva." |
| Link inválido | "O link precisa começar com https:// ou ser um caminho do Hub." (Novidade) e "O link do evento precisa começar com https://." |
| Datas da candidatura | "Informe a abertura.", "Informe o encerramento." e "O encerramento vem depois da abertura." |
| Duração do evento | "A duração vai de 15 minutos a 12 horas." |
| Evento publicado muda de data sem escolha | A ação diz "Escolha se quem recebeu o evento será avisado da mudança." O formulário barra antes, com "Escolha se os membros seriam avisados da mudança." |
| Reagir a post fora do ar | "Este post não está mais no mural." |
| Agenda de evento fora do ar | "Este evento não está disponível." |
| Convite do WhatsApp inválido | "Use um convite de grupo do WhatsApp, que começa com https://chat.whatsapp.com/" |

Um botão que dispara ação fica desabilitado enquanto ela roda. A reação é a exceção: aparece na hora e
volta atrás só se a ação falhar (ver **Reações**).

## Eventos

Todos estão no `PRODUCT_METRICS.md`.

| Evento | Quando dispara |
| --- | --- |
| `mural_viewed` | O membro abre a lista do Mural. Limpa o ponto de post novo |
| `mural_post_published` | A staff publica ou agenda, com o tipo, `scheduled` e `notificationMode: simulation`. O rascunho não dispara. O agendamento dispara na hora de agendar |
| `mural_post_updated` | A staff edita. Leva `notifiedMembers` quando um evento publicado mudou |
| `mural_post_unpublished` | A staff despublica |
| `mural_post_pinned` | A staff fixa ou desafixa, com `pinned` |
| `mural_reaction_toggled` | O membro marca ou desmarca, com o tipo e `on` |
| `mural_event_added_to_calendar` | O membro logado escolhe um app de agenda, com `app`. Não prova que ele salvou |

Salvar as preferências de notificação e abrir um post sozinho não disparam evento.

## Ações de debug

| Página | Ações |
| --- | --- |
| Mural da He4rt | Entrar como Daniel (admin); entrar como membro; ver como visitante; carregar exemplos do mural; esvaziar o mural; evento ao vivo e candidatura fechando hoje; gerar 30 novidades |

## Estado na main

Tudo o que está em **Regras** e **Fluxos** está na main, inclusive o GitHub opcional: o onboarding não
pede o vínculo, e só squads, candidaturas e validação o exigem.

Ainda não implementado:

- **Envio real das notificações.** Nesta POC elas são simuladas (`PRODUCT.md`). Não há canal, fila nem
  entrega.

## Em aberto

As anotações da Dandan de 04/12 não são regra e não têm tela:

- **Anúncio ao reabrir candidaturas.** Rascunho automático, revisado e publicado pela staff, com uma
  lista "Para publicar" na staff. Hoje a staff cria o post de candidatura à mão.
- **Convite do WhatsApp só para quem está logado.** A tela já esconde o convite do visitante, mas
  isso ainda não é regra do time.
- **Prévia do Instagram na landing.** Ver [`landing.md`](./landing.md).

Do código:

- **O convite chega ao visitante na API.** A tela o esconde, mas a API o inclui no estado, porque trata
  o convite como público, "como o Mural".
- **Os eventos da landing não vêm do Mural.** Ver [`landing.md`](./landing.md).
- **Post de candidatura e janela do projeto.** Os dois têm datas separadas e nenhum liga o outro.
- **Painel da staff.** O Mural é publicado dentro de `/app/mural`. O `/admin` não tem tela para ele.
- **Agendamento.** `mural_post_published` dispara quando a staff agenda, e não quando o post entra no
  ar.
- **Duas mensagens para o aviso de mudança.** O formulário e a ação usam frases diferentes para a mesma
  recusa (ver **Ações e erros**).
