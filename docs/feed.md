# Feed

| | |
|---|---|
| Status | Em uso na main |
| Último registro | 2026_12_06_204950_design_avatar_stack |
| Conferido com a main | 2026-12-06, commit a89bf4f |
| Orb responsável | Feed da comunidade |

Regras do Feed (`/app`): o diário de aprendizado, os projetos pessoais, os Salvos, as reações e os
comentários, e a moderação. O código está em
`src/modules/panel-app/features/community/feed` e a moderação em
`src/modules/panel-admin/features/community/moderation`.

Divulgar um projeto no Feed está em [`showcase.md`](./showcase.md). O Showcase substitui o Fórum;
links de discussão que restem no código são pendência de alinhamento, não regra vigente.
A denúncia e o canal da staff estão em [`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md).

## Resumo

- O Feed é a home do membro. Mostra aprendizados e projetos pessoais da comunidade, os mais novos
  primeiro, dez por vez. Nunca ordena por reação.
- Há dois tipos de publicação. O **aprendizado** registra o que a pessoa aprendeu e como aplicou.
  O **projeto pessoal** mostra um repositório da conta do GitHub
  vinculada, com um texto curto.
- O autor escolhe onde cada publicação aparece: no Feed, no perfil público, nos dois ou em nenhum
  (privada). Por padrão vai só para o Feed.
- Quem lê reage (quatro reações), comenta (até 300 caracteres) e salva em **Salvos**, uma lista só da
  pessoa.
- A conversa no Feed é finita: o card mostra só os 2 comentários mais recentes, e a conversa inteira
  fica na página da publicação (`/app/feed/:postId`). Nada de rolagem infinita de comentários no Feed.
- A resposta sobre o objetivo sai da publicação e passa para a enquete mensal. Continua privada;
  a staff só vê agregados, sem nomes. Dados antigos não se tornam públicos com a mudança.
- A moderação tem duas camadas: um filtro automático de termos ofensivos e a remoção manual pela staff,
  sempre com motivo. A manual só cobre o Feed.
- O Feed exige login. O visitante só lê, no perfil público, o que o autor mostrou lá.

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Finalidade | O Feed serve ao aprendizado. Recurso que disputa atenção ou tempo de permanência não entra | PRODUCT.md |
| Ordem | Mais novo primeiro, sem ordem por reação, ranking ou popularidade | PRODUCT.md; código |
| Resposta sobre o objetivo | É só do autor. Ninguém mais a vê | PRODUCT.md; código (`post-card.tsx`) |
| Enquete mensal | Substitui a pergunta obrigatória "quanto isso aproximou você do objetivo". A resposta é só da pessoa e a staff vê só números agregados, sem nomes | Decidido em 04/12 (consenso). Ainda não implementado |
| GitHub | Não é exigido para entrar no Hub nem usar o diário. Publicar prévia de repositório continua exigindo o vínculo da conta que é fonte dele | Consenso; onboarding já não exige GitHub |
| Projeto pessoal | Vem da conta do GitHub vinculada. Não é entrega de squad nem competência validada e não gera XP de diário | PRODUCT.md; código |
| Perfil público | Só aparece lá o que o autor escolhe mostrar | PRODUCT.md; código (`shownOnProfile`, padrão desligado) |
| Contagem de reações | O autor escolhe se os outros veem. O padrão é ocultar. O autor sempre vê | Código |
| Salvos | Lista privada. O autor da publicação não é avisado | Código |
| Remoção pela staff | Sempre com motivo. O autor vê a remoção e o motivo no lugar do texto. Os outros só deixam de ver. Quem removeu fica só para a administração | PRODUCT.md; código |
| Moderação | Conteúdo ofensivo é barrado. Moderação automática apoia a manual. Não há rota alternativa de publicação | PRODUCT.md; código |
| Showcase no Feed | Caixa opcional ao publicar. O Feed mostra um card com link, sem reações nem comentários | Dandan, 02/12 (`showcase.md`) |
| Comentários no Feed | Conversa fechada por padrão; aberta, mostra a pilha "N comentários anteriores", os 2 mais recentes em ordem cronológica e o campo. A conversa completa fica na página da publicação | Daniel, 30/11 ([thread do Feed](https://ampcode.com/threads/T-01a22dad-73fd-708b-9040-82ffc11f2408)) |
| Ordem dos comentários | Sempre cronológica. Nunca por curtida ou popularidade | Daniel, 30/11 ([thread do Feed](https://ampcode.com/threads/T-01a22dad-73fd-708b-9040-82ffc11f2408)) |
| "Ver todos" na pilha | Sem a seta `→` da referência, porque o design system proíbe seta em botão ou link | Daniel, 30/11 ([thread do Feed](https://ampcode.com/threads/T-01a22dad-73fd-708b-9040-82ffc11f2408)) |
| Etiqueta do autor no comentário | "Quem publicou", neutra, a mesma do Showcase, em vez de "Autor"/"Autora" (o `User` não tem gênero nem pronome) | Daniel, 30/11 ([thread do Feed](https://ampcode.com/threads/T-01a22dad-73fd-708b-9040-82ffc11f2408)) |
| Responder | Sem respostas encadeadas: Responder só põe `@usuario` no início do campo | Daniel, 30/11 ([thread do Feed](https://ampcode.com/threads/T-01a22dad-73fd-708b-9040-82ffc11f2408)) |
| Cor do Comentar aberto | Fundo `--surface-2` e contador em `--reaction-accent`, não `--brand`, que é reservado à ação principal | Proposta aprovada por Daniel, 30/11 ([thread do Feed](https://ampcode.com/threads/T-01a22dad-73fd-708b-9040-82ffc11f2408)) |

## Telas e rotas

| Rota | Tela | Arquivo |
| --- | --- | --- |
| `/app` | Feed. Aceita `?compose=1`, `progress` ou `project`, `?q=`, `?kind=` e `?limit=` | `feed/pages/index.tsx` |
| `/app/feed` e `/app/feed/new` | Redirecionam para `/app` e `/app?compose=1` | `panel-app/routes.tsx` |
| `/app/feed/:postId` | Página da publicação, com a conversa inteira | `feed/pages/show.tsx` |
| `/app/feed/:postId/edit` | Editar publicação ou projeto | `feed/pages/edit.tsx` |
| `/app/saved` | Salvos | `feed/pages/saved.tsx` |
| `/app/projects/:projectId` | Leva à conversa do Fórum do projeto (links antigos) | `feed/pages/project.tsx` |
| `/members/:username` | Perfil público, com as publicações mostradas | `landing/features/community/profiles` |
| `/admin/community/moderation` | Moderação do Feed | `panel-admin/.../moderation/pages/index.tsx` |

**Página da publicação** (`/app/feed/:postId`): o mesmo card do Feed, com a conversa já aberta e
inteira, em ordem cronológica, e o campo de comentário. A lista termina em "Fim da conversa." (ou
"Ninguém comentou ainda.") e não carrega mais nada sozinha. A pilha do Feed abre a página em
`#comentarios`. Uma publicação excluída ou fora do Feed parece inexistente ("Página não encontrada"),
menos para o autor. O cabeçalho tem "Voltar ao Feed".

## Regras

### Publicação de aprendizado

| Campo | Regra |
| --- | --- |
| O que você aprendeu | Obrigatório, até 500 caracteres |
| Como você aplicou | Obrigatório, até 500 caracteres |
| Quanto isso aproximou você do objetivo | Retirado do formulário pela decisão da enquete mensal. Não exigir resposta a cada publicação nem publicar respostas antigas |
| Trilhas | Opcional. Zero, uma ou várias |
| Onde aparece | Três controles, na tabela de visibilidade abaixo |

- A mesma validação roda no formulário e na ação (`validatePost`). A ação é a fonte da verdade.
- O texto passa pela moderação automática. Se for barrado, o texto continua no formulário.
- Sem "Compartilhar no Feed" e sem "Mostrar no meu perfil público", a publicação é privada. O
  formulário diz: "Esta publicação é privada. Ela fica guardada no seu perfil e não vai para o Feed."
- Com "Mostrar no meu perfil público" e o perfil ainda privado, o formulário avisa que ela aparece
  quando o perfil for publicado.
- A publicação nova abre sobre a home (`/app?compose=1`), em duas escolhas: "Registrar um
  aprendizado" e "Compartilhar um projeto".
- O formulário não deixa ligar a publicação a um registro da trajetória. O campo `learningId` existe
  no tipo e no seed.

### Projeto pessoal

- Exige a conta do GitHub vinculada. Sem ela: "Vincule sua conta do GitHub nas configurações antes de
  publicar um projeto."
- O repositório tem de ser da conta vinculada: "Use um repositório da sua conta do GitHub vinculada."
- O texto "Conte sobre o projeto" é obrigatório, com até 500 caracteres, e passa pela moderação
  automática. O conteúdo lido do repositório também passa.
- O Hub lê o repositório na API. Os metadados e os arquivos nunca vêm do formulário.
- Um repositório tem uma só publicação. Se já existe: "Você já publicou este repositório. Abra a
  publicação existente para editá-la."
- Um repositório que já teve a publicação excluída ou removida não volta: "O registro foi preservado
  para moderação."
- Na edição só mudam o texto e a visibilidade. O repositório não muda.
- A publicação mostra uma prévia: nome, `owner/nome`, linguagem e o link para o GitHub, em nova aba. O
  tipo `repositoryStatus` tem o estado `unavailable` (chip "indisponível"). Nenhuma ação o marca hoje.
- No protótipo, só os repositórios de exemplo de `src/mocks/repositories.ts` são lidos. Os outros dão
  "Repositório não encontrado na simulação" e disparam `feed_project_read_failed`.
- O projeto pessoal não conta nas conquistas do diário e não dispara `feed_post_created` nem
  `trajectory_record_added`.
- No menu do projeto compartilhado ou mostrado no perfil há "Tirar dúvida no Fórum".

### Onde a publicação aparece

| Controle | Padrão | O que faz |
| --- | --- | --- |
| Compartilhar no Feed da comunidade (`sharedOnFeed`) | Ligado | Aparece no Feed dos membros logados. Reagir, comentar e salvar só valem para publicação compartilhada |
| Mostrar no meu perfil público (`shownOnProfile`) | Desligado | Aparece na aba de publicações do perfil, só se o perfil estiver publicado. O dono vê todas as dele, com a marca "Só no Feed" ou "Privada" |
| Ocultar contagem de reações (`showReactionCounts`) | Ocultar | Os outros veem só as reações que eles mesmos marcaram. O autor sempre vê a contagem. O controle fica desligado quando a publicação não está no Feed |

- O autor muda os três pelo formulário ou pelo menu `•••` do card. Mudar só a visibilidade não é
  edição do texto e dispara `feed_post_visibility_changed`.
- O perfil não mostra reações: "o perfil é uma trajetória, não um placar".

### Edição e exclusão

- Só o autor edita ou exclui. Para os outros, uma publicação alheia ou apagada parece inexistente.
- Mudar o texto marca "editado" com a data e guarda a versão anterior. Só a
  moderação vê as versões antigas, porque a API as tira do estado dos outros.
- Excluir some do Feed, do perfil e da trajetória para todos. O registro fica para moderação e
  auditoria (`deletedAt`). O diálogo diz "Não dá para desfazer."
- Um projeto pessoal se edita pelo formulário de projeto, não pelo de aprendizado.

### Reações

- São quatro, nesta ordem: Inspirador, Aprendi, Apoio e Gostei.
- A pessoa pode marcar mais de uma. Marcar de novo desfaz.
- O autor não reage à própria publicação. Ele vê as mesmas pílulas, só para leitura, com o total de
  cada reação e quem disse "Aprendi".
- Reação não gera XP e não ordena nada.
- A reação aparece no clique, antes da resposta da API, e só volta se a ação falhar. Um segundo clique
  na mesma reação enquanto ela é enviada é ignorado, para um duplo clique não enviar duas vezes.

### Comentários

- Até 300 caracteres, com contador. Passam pela moderação automática.
- Só membros logados comentam, em qualquer publicação compartilhada, inclusive a própria. A API não
  entrega comentários ao visitante.
- Só quem escreveu exclui ou edita o próprio comentário. O autor da publicação não apaga nem edita o dos outros.
- **Editar o comentário** (lápis ao lado da lixeira): mesmo limite de 300 caracteres e mesma moderação automática de
  quando se escreve. Texto mudado ganha a marca "editado" (com a data no `title`); o mesmo texto não muda nada.
  Comentário excluído ou removido pela moderação não se edita.
- Excluído, o comentário some para todos e fica para moderação.
- Removido pela staff, o comentário some para todos. Quem o escreveu o vê no lugar: "Removido pela
  moderação. Motivo: …".
- Em comentário de outra pessoa aparece o botão de denúncia (código parcial; ver
  [`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md)).

#### Conversa finita no Feed

- **Fechada (padrão).** O card termina na barra de ações; nenhum comentário nem campo aparece. O botão
  Comentar mostra o total de comentários num contador (ex.: "6"); sem comentários, o contador não
  aparece. O botão tem `aria-expanded="false"` e `aria-controls` apontando para a conversa.
- **Aberta (clicar em Comentar).** O botão fica ativo (fundo `--surface-2`, contador em
  `--reaction-accent`) com `aria-expanded="true"`. A conversa mostra, nesta ordem: a pilha "N
  comentários anteriores" (só com mais de 2 comentários), os 2 mais recentes em ordem cronológica (o
  mais antigo dos dois em cima) e o campo. Clicar de novo fecha. O foco não pula para o campo.
- **Pilha de comentários anteriores.** Um link de largura total com até 3 avatares de quem comentou
  antes (`AvatarStack`, o mais recente primeiro, cada pessoa uma vez), o texto "N comentários
  anteriores" ("1 comentário anterior") e "Ver todos". Atrás dele, duas folhas mais estreitas,
  decorativas (`aria-hidden`). O rótulo acessível é "Ver os N comentários anteriores" ("Ver o
  comentário anterior"). Leva à página da publicação (`/app/feed/:postId#comentarios`); a conversa
  nunca se expande dentro do Feed. No celular, o texto quebra a linha em vez de cortar.
- **Item de comentário.** Avatar numa coluna com a linha vertical que liga os comentários (o tronco do
  Showcase), nome (abre o perfil), etiqueta "Quem publicou" no comentário do autor da publicação, tempo
  relativo (data completa no `title`), marca "editado", texto e "Responder" (com `aria-label`
  "Responder a [nome]"). Responder só aparece no comentário de outra pessoa, não removido, e põe
  `@usuario ` no início do campo, com o foco nele; não cria resposta encadeada.
- **Campo.** Avatar de quem está logado, placeholder "Escreva um comentário", contador "n/300" quando há
  texto e botão de enviar com `aria-label` "Enviar comentário", ativo só com texto. Esc com o campo
  vazio fecha a conversa.
- **Depois de enviar.** O comentário novo entra como o último da prévia, o mais antigo dos dois visíveis
  passa para a pilha e o contador do botão aumenta.
- A mesma conversa aparece nos cards de Salvos, que usam o card do Feed.

### Salvos (`/app/saved`)

- A pessoa salva a publicação de outro membro que esteja compartilhada e não apagada. Não salva a
  própria.
- A lista é privada, a mais recente primeiro, com busca no texto e no nome de quem escreveu. A página
  diz: "A lista é privada. Quem publicou não é avisado."
- Tirar dos salvos mantém o card até a pessoa sair da página, com "Tirado dos salvos. Salve de novo
  para manter."
- Uma publicação apagada, removida ou tirada do Feed pelo autor some dos Salvos.

### Trilhas

- Uma trilha é um agrupamento das publicações do próprio membro. O nome tem até 40 caracteres e é único
  por membro, sem contar maiúsculas nem acentos.
- Uma publicação pode estar em várias trilhas. Só entram trilhas do próprio membro.
- No perfil, a trilha vira filtro quando tem ao menos uma publicação mostrada.

### Busca, filtro e paginação

- Na URL: `?q=` (busca), `?kind=learning|project` ("Aprendizados", "Projetos") e `?limit=` (de dez em
  dez, com "Carregar mais").
- A busca ignora acento e maiúscula. Olha o texto, o texto do projeto e o nome do repositório.
- Com busca ou filtro ativo, o comunicado fixado e o aviso de remoção não aparecem.

### O que mais aparece no Feed

- O comunicado fixado do Mural, como o mesmo card, com as reações do Mural. Ver [`mural.md`](./mural.md).
- A coluna "Próximos encontros", com os três próximos eventos do Mural.
- Cards de projetos do Showcase que o autor escolheu divulgar: "Apresentou um projeto no Showcase",
  sem reações nem comentários, com o botão "Ver e dar retorno". Entram na busca (título e frase) e no
  filtro "Projetos".
- Para o autor, o aviso de uma publicação removida pela staff.

### Moderação

**Automática.** Uma lista fixa de termos ofensivos (um substituto do serviço real) barra a
publicação, o texto do projeto, o conteúdo do repositório e o comentário. A mensagem é: "Barrado pela
moderação automática: linguagem ofensiva ("termo")."

**Manual** (`/admin/community/moderation`):

- Três abas: Publicações, Comentários e Removidos (`?aba=`).
- A lista traz só publicações compartilhadas no Feed e ainda não removidas.
- Remover pede um motivo de ao menos 20 caracteres: "Diga o que fere a regra e como publicar de
  novo."
- O autor vê "Sua publicação de [data] foi removida pela moderação.", o motivo e a marca "Privado". Os
  outros membros só deixam de ver.
- Quem removeu aparece na aba Removidos, só para a staff. A API troca esse campo por vazio no estado
  do autor.
- **Desfazer a remoção**: na aba Removidos, "Desfazer remoção" devolve a publicação ou o comentário como estavam.
  O autor é avisado no sino ("Sua publicação voltou ao Feed…"; é uma decisão da staff sobre ele, então o aviso não
  desliga) e o log de atividade guarda a remoção, o motivo e a devolução. Não volta o que o autor excluiu, o texto de
  uma conta excluída nem o comentário de uma publicação que saiu do Feed; a tela mostra o motivo no lugar do botão.
- Moderar é só do Feed. Mural, Showcase e Fórum não têm remoção manual nesta tela.

### Quem vê o quê

| | Visitante | Membro logado | Autor | Staff |
| --- | --- | --- | --- | --- |
| Feed (`/app`) | Vai para o login | Publicações compartilhadas | Também as dele, privadas e removidas | Moderação lista as compartilhadas |
| Publicação mostrada no perfil | Só se o perfil estiver publicado | Idem | Todas as dele | Tudo |
| Resposta sobre o objetivo | Não | Não | Sim | Não. A API a zera no estado dos outros e nas versões antigas entregues à staff |
| Contagem de reações | Não | Só se o autor mostra | Sempre | Tudo |
| Quem reagiu "Aprendi" | Não | Não | Sim | Tudo |
| Comentários | Não | Sim | Sim | Tudo |
| Versões antigas do texto | Não | Não | Não | Sim |
| Quem removeu | Não | Não | Não | Sim |
| Salvos | Não | Só os dele | Só os dele | Só os dele |

## Ações e erros

| Ação mockada | Função | Quem | Checagens (na ação) |
| --- | --- | --- | --- |
| `panel-app.feed.repositories.show` | `readRepository` | Membro | Link válido; GitHub vinculado; repositório da própria conta; existe na simulação; sem termo barrado; sem publicação excluída |
| `panel-app.feed.projects.store` | `createProject` | Membro | Texto de 1 a 500; moderação; repositório lido; uma publicação por repositório |
| `panel-app.feed.projects.update` | `updateProject` | Autor | Publicação dele e não apagada; texto e moderação |
| `panel-app.feed.posts.store` | `createPost` | Membro | `validatePost`; moderação por campo |
| `panel-app.feed.posts.update` | `updatePost` e `updatePostVisibility` | Autor | Publicação dele; aprendizado só por aqui (projeto vai pelo formulário de projeto) |
| `panel-app.feed.posts.destroy` | `deletePost` | Autor | Publicação dele e não apagada |
| `panel-app.feed.posts.index` | `loadMorePosts` | Membro | Só aplica latência e log. A lista vem do estado |
| `panel-app.feed.posts.reactions.store` | `toggleReaction` | Membro | Reação válida; publicação compartilhada e existente; não é a própria |
| `panel-app.feed.collections.store` | `createCollection` | Membro | Nome de 1 a 40; sem repetir |
| `panel-app.feed.posts.collections.update` | `updatePostCollections` | Autor | Só trilhas dele |
| `panel-app.feed.posts.bookmarks.store` e `.destroy` | `savePost` e `unsavePost` | Membro | Publicação de outro, compartilhada e existente |
| `panel-app.feed.posts.comments.store` | `createComment` | Membro | Publicação compartilhada e existente; de 1 a 300; moderação |
| `panel-app.feed.posts.comments.update` | `updateComment` | Autor do comentário | Comentário existente e dele; de 1 a 300; moderação |
| `panel-app.feed.posts.comments.destroy` | `deleteComment` | Autor do comentário | Comentário existente e dele |
| `panel-admin.posts.destroy` | `removePost` | Staff | Publicação existente; motivo de 20 ou mais caracteres |
| `panel-admin.posts.comments.destroy` | `removeComment` | Staff | Comentário existente; motivo de 20 ou mais caracteres |
| `panel-admin.posts.restoration.store` | `restorePost` | Staff | Publicação removida pela moderação; autor com conta aberta |
| `panel-admin.posts.comments.restoration.store` | `restoreComment` | Staff | Comentário removido; autor com conta aberta; publicação ainda no Feed |

A API confere que o primeiro parâmetro (`userId` ou `actorId`) é o usuário logado. As ações do
`panel-admin` exigem a sessão de admin da staff.

### Erros esperados

| Situação | O que acontece |
| --- | --- |
| Feed sem publicações | "Ainda não há publicações. Registre o que você aprendeu." |
| Busca ou filtro sem resultado | "Nenhuma publicação encontrada com essa busca ou filtro." e "Limpar busca e filtros" |
| Fim da lista | "Você chegou ao fim." |
| "Carregar mais" falha | A mensagem do erro, com "Tente de novo." |
| Salvos vazio | "Nada salvo ainda" |
| Texto vazio ou longo | "Conte o que você aprendeu.", "Conte como você aplicou." ou "Use até 500 caracteres." |
| Objetivo sem resposta | Não ocorre mais: a pergunta saiu do formulário e da validação (`3f904e3`). A mensagem era "Escolha quanto isso aproximou você do objetivo." |
| Termo ofensivo | "Barrado pela moderação automática: linguagem ofensiva ("termo")." |
| Publicação de outro ou apagada | "Esta publicação não existe mais." Na edição, vira a página "não encontrada" |
| Reagir à própria | "Você não reage às suas próprias publicações." |
| Trilha repetida | "Você já tem uma trilha com esse nome." |
| Comentário longo | "Use até 300 caracteres." |
| Comentário vazio | O botão de enviar fica desabilitado; a ação responde "Escreva o comentário." |
| Remover com motivo curto | "Explique o motivo em pelo menos 20 caracteres. O autor vai ler." |
| Outra pessoa tenta agir como o autor | "Só quem publicou pode mudar esta publicação." |

Um botão que dispara ação fica desabilitado enquanto ela roda. A exceção são as reações: aparecem no clique, e um segundo clique na mesma reação durante o envio é ignorado (ver Regras > Reações).

## Eventos

Todos gravam em `analytics_events` (`src/mocks/analytics.ts`). A coluna da direita diz se o evento já
está no `PRODUCT_METRICS.md`.

| Evento | Quando dispara | No PRODUCT_METRICS.md |
| --- | --- | --- |
| `feed_post_created` | Publicação de aprendizado criada, com `sharedOnFeed` e `shownOnProfile`. Inclui a privada | Sim |
| `trajectory_record_added` | Junto com a anterior, com `type: feed_post` | Sim |
| `feed_project_published` | Projeto pessoal publicado | Sim |
| `feed_project_updated` | Autor salva o projeto | Sim |
| `feed_project_read_failed` | A leitura do repositório falha | Sim |
| `feed_post_blocked` | A moderação automática barra um campo da publicação | Não |
| `feed_post_edited` | O texto da publicação mudou | Não |
| `feed_post_visibility_changed` | Visibilidade mudada pelo menu `•••` | Não |
| `feed_post_deleted` | Autor exclui | Não |
| `feed_post_reacted` | Reação marcada ou desmarcada, com `on` | Não |
| `feed_collection_created` | Trilha criada | Não |
| `feed_post_collected` | Trilhas da publicação salvas, com a contagem | Não |
| `feed_post_saved` | Salva ou tira dos salvos, com `saved` | Não |
| `feed_comment_created` | Comentário criado, com `ownPost` | Não |
| `feed_comment_blocked` | A moderação automática barra o comentário | Não |
| `feed_comment_deleted` | Autor exclui o comentário | Não |
| `feed_comment_edited` | Autor muda o texto do comentário | Não |
| `feed_post_restored` | Staff desfaz a remoção de uma publicação | Não |
| `feed_comment_restored` | Staff desfaz a remoção de um comentário | Não |
| `feed_post_removed` | Staff remove uma publicação | Não |
| `feed_comment_removed` | Staff remove um comentário | Não |

A métrica "membros que publicaram no diário no mês" (`PRODUCT_METRICS.md`) vem de `feed_post_created`.
O projeto pessoal não entra nela.

## Ações de debug

| Página | Ações |
| --- | --- |
| Início (Feed) | Gerar 25 publicações da comunidade; publicação de outro membro chega agora; outros membros reagem à minha última; outros membros comentam; gerar 25 comentários; comentar com texto ofensivo (erro esperado); criar 12 trilhas; salvar 15 publicações; esvaziar o Feed; abrir o Mural; ver salvos; nova publicação; buscar "fila"; buscar sem resultado; expirar sessão |
| Publicação (`/app/feed/:postId`) | Gerar 25 comentários; esvaziar a conversa; a publicação é excluída (quem não é o autor passa a ver "Página não encontrada") |
| Nova ou editar publicação | Preencher com dados válidos; preencher com conteúdo ofensivo (barrado); preencher acima de 500 caracteres; só para mim; limpar formulário |
| Projeto | Preencher projeto com documentos; preencher repositório sem documentos |
| Salvos | Buscar "fila"; buscar sem resultado; esvaziar meus salvos; outro membro apaga uma publicação que salvei |
| Moderação | Abrir remoção da publicação mais recente; preencher motivo válido; remover com motivo curto (erro esperado); desfazer a última remoção; Feed sem publicações |

## Estado na main

**Estado em 05/12:** enquete mensal e denúncias têm implementação parcial, ainda **pendente do MVP**.
A regra atual substitui a pergunta obrigatória sobre o objetivo pela enquete; a existência de arquivos
não comprova a entrega verificada. Ver [`pendencias-mvp.md`](./pendencias-mvp.md).

### Ainda não implementado

- **Enquete mensal do objetivo** ("Como você está em relação ao seu objetivo?"). Consenso do time;
  card, histórico, ações e modelo parciais. Falta integrar e verificar privacidade. O handler ainda
  envia a resposta em propriedades de evento, contra a regra; ver `metricas.md`.
- **GitHub opcional para usar o diário.** Já tem código no onboarding. Isso não elimina o vínculo
  necessário para ler um repositório da conta na publicação de projeto pessoal.
- **XP de diário.** O `PRODUCT_METRICS.md` prevê 5 de XP por publicação, até 20 por semana. O código não
  calcula XP.
- **Denunciar uma publicação ou um comentário.** O canal está decidido e tem código parcial. Ver
  [`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md).

## Em aberto

- **Enquete mensal.** O time não definiu a escala (a sugestão é "Começando", "Avançando", "Perto",
  "Cheguei", sem "nada") nem a data em que a enquete aparece. A pergunta obrigatória sai; o tratamento
  das respostas antigas em `objectiveProgress` ainda precisa ser conferido, sempre sem torná-las públicas.
- **Publicação só no perfil público.** A lista de moderação só traz publicações compartilhadas no Feed.
  Uma publicação mostrada só no perfil não aparece nela.
- **Projeto pessoal sem GitHub no onboarding.** Com o GitHub opcional, falta dizer quando a pessoa o
  vincula para publicar um projeto. Hoje a ação exige o vínculo.
- **Métrica do diário.** O `PRODUCT_METRICS.md` não diz se uma publicação privada conta como
  "publicou no diário".
- **Eventos fora do `PRODUCT_METRICS.md`.** Treze eventos do Feed existem no código e não estão no
  arquivo de métricas (os marcados "Não" na tabela de eventos).
- **Moderação além do Feed.** O código só tem remoção manual para o Feed.
- **Remanescentes do Fórum.** `/app/discussions` e links antigos continuam no código. O domínio
  vigente é Showcase; alinhar os remanescentes é pendência técnica, não nova decisão sobre manter Fórum.
- **`learningId`.** O campo liga a publicação a um registro da trajetória, mas nenhuma tela o preenche.
