# Privacidade

| | |
| --- | --- |
| Status | Parcial na main |
| Último registro | 2026_12_06_204854_privacidade_recorte_e_estado_atual |
| Conferido com a main | 2026-12-06, commit a89bf4f |
| Orb responsável | Backend relacional com autenticação |

## Resumo

As regras de privacidade continuam obrigatórias mesmo nos lotes parciais.
Denúncias, enquete e mudanças da trajetória ainda precisam de conferência do recorte da API; não
estão aprovadas só porque a tela esconde dados. Estado em [`pendencias-mvp.md`](./pendencias-mvp.md).
O Hub exige 18 anos ou mais, inclusive para contas de outros produtos. "Aberta a oportunidades"
continua só para a staff. Não há consentimento de recrutamento implícito ao publicar o perfil.

Spec das regras de privacidade do `PRODUCT.md` ("O membro controla a vitrine", "Nada sai da comunidade sem
consentimento", "Informação privada nunca é publicada automaticamente", "Nada contorna a moderação"). É o
"documento complementar de privacidade" que o `PRODUCT.md` cita. Cada domínio descreve os próprios dados;
aqui está o quadro único de quem lê o quê. Perfil e trajetória estão em
[`identidade-e-perfil.md`](./identidade-e-perfil.md), integrações em [`integracoes.md`](./integracoes.md) e
o painel da staff em [`staff.md`](./staff.md).

O recorte vem de `viewState` e `publicUser` em `server/actions.ts`, de
`canSee` em `src/lib/trajectory/visibility.ts` e das ações. Nada aqui é revisão jurídica.

As decisões e o estado de implementação são separados abaixo. Propostas e o que não foi decidido ficam
em [Em aberto](#em-aberto), sem valer como regra. O histórico está nos registros da área `privacidade`.

- Todo dado tem um de três alcances: **privado** (só o dono, e a staff quando a regra diz), **da comunidade**
  (membros logados) ou **público** (qualquer pessoa, sem login).
- O perfil nasce privado. O membro publica o perfil e escolhe, registro a registro, quem lê cada um. Validação
  e conquista seguem a mesma lógica.
- Dado sensível nunca aparece em tela pública: data de nascimento, e-mail, senha, ponto de partida,
  objetivo, situação, resposta do diário e Matriz.
- Nada sai da comunidade para uma empresa sem consentimento ativo do membro. O envio a empresas ainda não
  existe no código.
- A moderação automática barra texto ofensivo. A manual, feita pela staff com motivo, hoje cobre só o Feed.
- A API recorta o estado por quem lê. A tela esconder um campo não basta: o que a API não manda, o navegador
  não tem.

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Perfil | Nasce privado. O membro publica | Código; `PRODUCT.md` |
| Registros da trajetória | Privado, comunidade ou público, por registro | Código |
| Validação | Privada por padrão. Publicada uma a uma, sempre inteira | `PRODUCT.md`; `docs/validation.md` |
| Cargo, empresa e certificações do validador | Sempre aparecem, com consentimento dado ao pedir a habilitação | `PRODUCT.md`; código |
| Conquistas | Seguem a origem. Aparecem quando o registro de origem é visível | Time de produto, 03/12; `docs/achievements/spec.md` |
| Projeto de squad no perfil | Faz parte da trajetória, sem opção individual de esconder. Quem não quer aparecer deixa o perfil não publicado ("Um membro"). O interruptor anterior já saiu da ação de trajetória; a entrega integrada segue parcial | Time de produto, 04/12 (7K, Amanda, Dandan); `pendencias-mvp.md` |
| "Aberta a oportunidades" | O selo público fica fora do MVP. Hoje só a staff vê a opção | Time de produto, 04/12 (7K) |
| Resposta do diário sobre o objetivo | Só do autor. A enquete mensal a substitui, com a resposta só da pessoa e números agregados para a staff. Há recorte dos dados e implementação parcial; as propriedades do evento ainda violam a regra | `PRODUCT.md`; time de produto, 04/12 (consenso) |
| Idade | 18 anos ou mais no cadastro | Código; `PRODUCT.md` (LGPD, menores) |
| Moderação | Automática apoia a manual. Remoção manual pela staff com motivo | `PRODUCT.md`; código |
| Canal de denúncias | Grupo pequeno designado da staff vê. Ser capitão não concede acesso. Primeira resposta em até 3 dias. A pessoa denunciada não vê quem denunciou; o grupo designado sabe. Há código parcial (ver [`denuncias-e-pedidos.md`](./denuncias-e-pedidos.md)) | Time de produto, 04/12 |
| Envio a empresas | Só com consentimento ativo, revogável para o que ainda não foi enviado | `PRODUCT.md` |
| Medição de uso | Dados pessoais mascarados, campos de texto ocultos na gravação e aviso de coleta | `PRODUCT.md`; `PRODUCT_METRICS.md` |

## Fluxos

### Consentimento

- **Cadastro:** um aceite único dos termos de uso e do aviso de coleta de dados (`termsAcceptedAt`,
  `usageNoticeAcceptedAt`).
- **Showcase:** aceite das diretrizes uma vez, antes da primeira publicação, e a confirmação de autoria a
  cada publicação (ver [`showcase.md`](./showcase.md)).
- **Squad:** aceite do código de conduta na primeira candidatura (ver [`squads.md`](./squads.md)).
- **Validador:** o pedido de habilitação traz o consentimento para mostrar cargo, empresa e certificações
  (`employerConsentAt`). Um pedido sem o consentimento não é aprovado.
- **Envio de dados a empresas:** `PRODUCT.md` exige consentimento ativo. Não existe código para isso (ver
  [Estado na main](#estado-na-main)).
- **Consentimento de coleta:** o aviso de coleta descreve PostHog e Clarity. Hoje nenhum dos dois está
  integrado (ver [Em aberto](#em-aberto)).

## Telas e rotas

Não há tela própria de privacidade. As escolhas ficam em Configurações › Perfil (aba Publicação e aba
Trajetória) e `/members/:username?ver=`.

## Regras

### Alcances

| Alcance | Quem lê | Como o membro escolhe |
| --- | --- | --- |
| Privado | O dono. A staff, nos casos da tabela abaixo | É o padrão de perfil, registro, validação e conquista |
| Comunidade | Membros logados | Só nos registros da trajetória, pelo seletor "Quem pode ver" |
| Público | Qualquer pessoa com o link, sem login | Publicando o perfil e marcando o registro como Público |

Para o perfil, o leitor define o recorte (`canSee`):

| Visibilidade do registro | Dono | Membro logado | Visitante |
| --- | --- | --- | --- |
| Privado | Vê | Não | Não |
| Comunidade | Vê | Vê | Não |
| Público | Vê | Vê | Vê |

Um registro público só aparece para outras pessoas se o perfil estiver **publicado**. Perfil não publicado
mostra "Este perfil é privado" a quem não é o dono. O dono confere o recorte em "Ver como" (ver
[`identidade-e-perfil.md`](./identidade-e-perfil.md)).

### Quem vê o quê

| Dado | Dono | Membro logado | Visitante | Staff |
| --- | --- | --- | --- | --- |
| Nome, usuário e foto | Sim | Sim | A API manda; a tela mostra só se o perfil está publicado (squads: "Um membro") | Sim |
| Sobre, áreas, linguagens, idiomas, cidade, portfólio, GitHub e LinkedIn | Sim | Só de perfil publicado | Só de perfil publicado | Sim |
| Registros da trajetória | Todos | Comunidade e públicos, de perfil publicado | Públicos, de perfil publicado | Sim |
| Histórico (versões antigas) da trajetória | Sim | Não | Não | Sim |
| Ponto de partida, objetivo, situação | Sim | Não | Não | Sim |
| "Aberta a oportunidades" | Sim | Não | Não | Sim |
| E-mail | Sim | Não | Não | Sim |
| Data de nascimento | Sim | Não | Não | A API manda; nenhuma tela mostra |
| Hash de senha | Nunca | Nunca | Nunca | Nunca |
| Se a conta tem senha (`hasPassword`) | Sim | Não | Não | Sim |
| Validação recebida | Sim | Só se publicada, de perfil publicado | Só se publicada, de perfil publicado | Sim |
| Validação como validador, e o pedido | Sim | Não | Não | Sim |
| Conquistas | Todas, as privadas marcadas | As de origem visível | As de origem visível | Sim |
| Estágio da jornada | O que alcançou | O mais alto publicado | O mais alto publicado | Sim |
| Matriz | Sim | Não | Não | Sem tela; a API manda |
| Notificações | Só as próprias | Só as próprias | Não | Só as próprias |
| Candidatura a um projeto | Sim | Não | Não | Sim; o capitão do projeto também |
| Retorno privado do capitão, mensagem de inatividade e a resposta | A pessoa e o capitão | Não | Não | Sim |
| Motivo de saída ou realocação no log do squad | Quem é citado e quem é do squad | Não, se de fora do squad | Não | Sim |
| Voto de subcapitão | O próprio voto | O próprio voto | Não | Sim |
| Quem removeu uma publicação ou comentário | Não | Não | Não | Sim |
| Publicação do Feed | Sim | Se compartilhada no Feed ou mostrada num perfil publicado | Só se mostrada num perfil publicado | Sim |
| Comentários do Feed | Sim | Sim, nas publicações compartilhadas | Não | Sim |
| Projeto do Showcase | Sim, inclusive rascunho | Publicados | Publicados, de perfil publicado | Sim |
| Retornos e votos do Showcase | Sim | Sim | Não | Sim |
| Itens salvos (Feed, Showcase) | Só os próprios | Só os próprios | Não | Sim |
| Mural: posts publicados | Sim | Sim | Sim, assinados como He4rt Developers | Sim, e também rascunhos |
| Mural: endereço de encontro presencial | Sim | Sim | Só a cidade | Sim |
| Mural: quem reagiu | O próprio | O próprio | Não | Sim |
| Eventos de medição | Não | Não | Não | Sim |

Notas:

- "Staff" é o recorte da sessão `admin`, diferente do que cada tela mostra (`staff.md`). A sessão recebe
  os dados administrativos, mas não as respostas individuais do objetivo de terceiros nem o sino de outra pessoa.
  Denúncias têm ainda o recorte do grupo designado em `reportsFor`; não é acesso irrestrito ao estado.
- O visitante recebe nome, usuário e foto de qualquer conta, mesmo sem perfil publicado, porque squads e
  páginas públicas precisam atribuir autoria. A tela esconde. Ver [Em aberto](#em-aberto).
- O perfil de um validador ativo fica publicado enquanto ele valida: o nome dele nas validações leva ao
  perfil (ver [`validation.md`](./validation.md)).

### Dados sensíveis

- **Data de nascimento:** obrigatória no cadastro, só para conferir os 18 anos. Fora da sessão `admin`,
  `publicUser` a zera para qualquer outra conta. Nenhuma tela a mostra, nem a do dono nem a da staff.
- **Menores de 18:** o cadastro não cria a conta e não guarda nada do que foi digitado. O evento
  `signup_blocked_underage` sai sem nome, e-mail ou data. O login de conta antiga não confere a idade (ver
  [Em aberto](#em-aberto)).
- **E-mail e senha:** o e-mail só chega ao dono e à staff. A senha é guardada com bcrypt e o hash nunca sai
  da API. O explorador de tabelas mascara `password`, o id de sessão e os tokens.
- **Links de recuperação e de confirmação:** valem 60 minutos e uso único. A tabela de tokens guarda só o resumo
  (`sha256`); a outbox da caixa separada guarda a mensagem com o link completo para envio. `/api/state` e o explorador
  não mostram essa caixa; somente a staff no debug a inspeciona. A restrição de acesso protege uma caixa que contém
  links utilizáveis, não um armazenamento composto exclusivamente de hashes.
- **Ponto de partida, objetivo e situação:** privados. O ponto de partida é para o capitão analisar uma
  candidatura, mas a API não o manda a outras contas (ver [Em aberto](#em-aberto)).
- **Ação com identidade:** a API confere que o primeiro parâmetro `userId`, `actorId`, `memberId` ou
  `validatorId` é o usuário logado: "Esta ação é de outra conta."
- **Eventos de medição:** as propriedades carregam ids e escolhas, nunca nome, e-mail, senha ou data. O
  cadastro registra só o aceite.
- **Foto e capa:** imagens pequenas em formato de dados, com tamanho máximo, só do dono. Seguem a publicação
  do perfil.
- **Resposta antiga do diário:** `viewState` põe `objectiveProgress: null` nos posts de terceiros e nas
  revisões que envia à sessão `admin`; os demais leitores nem recebem as revisões. A nota anterior de
  vazamento desse campo não descreve mais a main. Isso não resolve a falha distinta dos eventos da enquete mensal.
- **Enquete mensal:** `objectiveCheckIns` e dispensas são filtrados pelo usuário da sessão `web`;
  `objectiveCheckInTotals` só chega à sessão `admin`, sem linhas individuais. Porém `answerObjectiveCheckIn`
  ainda grava `objective` e `progress` no evento, que a staff recebe. Ver [Em aberto](#em-aberto).

### Moderação

- **Automática.** Uma lista fixa de cinco termos ofensivos (`src/lib/moderation.ts`) barra o texto antes de
  salvar: nome e Sobre do perfil, textos da trajetória, publicações e comentários do Feed, discussões e
  textos de validação. Mensagem: "Barrado pela moderação automática: revise a linguagem ofensiva antes de
  salvar." Não é um serviço externo.
- **Manual.** A staff remove uma publicação ou um comentário do Feed em `/admin/community/moderation`,
  sempre com motivo de ao menos 20 caracteres. O autor vê a remoção e o motivo no lugar do texto; os outros
  membros só deixam de ver; quem removeu fica só para a staff. Não existe moderação manual do Showcase, dos
  retornos nem de publicação mostrada só no perfil.
- **Denúncia.** Há modelo, ações e telas parciais em `/app/staff` e `/admin/community/reports`.
  O recorte passa por `reportsFor`: o grupo designado vê o caso, o autor vê o andamento, e a pessoa denunciada
  só lê a decisão quando houve medida, sem denunciante nem provas. A menção a denúncia no Showcase não comprova
  que todos os botões e fluxos estejam integrados. Falta conferência de ponta a ponta.
- **Conduta.** Os termos aplicam o código de conduta da He4rt: advertência, suspensão na reincidência e
  exclusão em casos graves ou repetidos. Há suspensão/reativação de membro em Usuários e suspensão de validador
  (`suspendValidator`); advertência de membro ainda não tem ação. Não há prazo automático para a suspensão de membro.
- **Rota alternativa.** Nenhuma ação publica sem passar pela checagem da própria ação.

### O que nunca aparece

- Data de nascimento e e-mail de outra pessoa fora da sessão administrativa; hash de senha nunca.
- Ponto de partida, objetivo e situação em perfil público.
- A resposta do diário sobre o objetivo, para quem não é o autor.
- A Matriz, no perfil público.
- Validação não publicada, e validação parcial: publica-se inteira.
- Contestação com o motivo, para quem não é parte.
- Conquista privada, para quem não é o dono.
- XP, ranking, contagem de conquistas e raridade de alguém (`docs/achievements/spec.md`).
- Quem removeu uma publicação, o motivo de saída de capitão (só a staff), o voto de subcapitão e quem
  reagiu a um post do Mural.
- Quem denunciou, para a pessoa denunciada (regra aplicada no recorte do código parcial).
- Vaga restrita, para quem não é membro (ainda sem código).
- Perfil, histórico e validações em empresas, sem consentimento.
- Qualquer item privado de uma conta excluída: o conteúdo privado sai com a conta. Ficam só o público e
  coletivo, como "Um membro", e as validações e as contribuições nos squads, sem o nome do titular (termos).

## Ações e erros

| Ação (nome) | Função | Efeito na privacidade |
| --- | --- | --- |
| `panel-app.settings.profile-publication.store` e `.destroy` | `setProfilePublished` | Publica ou despublica o perfil |
| `panel-app.settings.trajectory.visibility.update` | `setTrajectoryVisibility` | Muda quem vê um registro |
| `panel-app.settings.member-profile.update` | `updateMemberProfile` | Muda "Aberto a oportunidades" e os demais campos |
| `panel-admin.posts.destroy`, `panel-admin.posts.comments.destroy` | `removePost`, `removeComment` | Remoção manual, com motivo |

As ações de publicar uma validação, as regras de visibilidade de conquista e as ações de um item do Feed estão em
[`validation.md`](./validation.md), [`achievements/validation.md`](./achievements/validation.md) e [`feed.md`](./feed.md).
O controle anterior `setSquadParticipationShown` (`panel-app.settings.trajectory.squad-participations.update`)
foi retirado das ações: participação de squad já não é uma coleção ocultável pelo membro. O registro histórico preserva esse contrato anterior.

### Estados e erros esperados

- **Perfil não publicado:** o dono vê o perfil com um aviso; os outros veem "Este perfil é privado".
- **Despublicar sendo validador ativo:** recusado com "Você é validador: seu nome nas validações leva ao seu
  perfil público, com GitHub e LinkedIn. Para mudar isso, pause ou saia do time de validadores em Validador ›
  Configurações." O mesmo vale para desconectar GitHub e LinkedIn.
- **Registro vindo da Basement ou de squad:** só a visibilidade muda.
- **Texto barrado:** a mensagem da moderação automática, no campo.
- **Remoção sem motivo:** "Explique o motivo em pelo menos 20 caracteres. O autor vai ler."
- **Ação de outra conta:** "Esta ação é de outra conta."

## Eventos

`profile_published`, `profile_unpublished`, `trajectory_record_updated` (com a visibilidade),
`validation_published`, `validation_unpublished`. A lista completa está em [`metricas.md`](./metricas.md).
O evento `objective_check_in_answered` ainda carrega dados indevidos; não constitui autorização para coleta externa.

## Estado na main

- **Recorte da API:** implementado em `viewState`, `publicUser`, `canSee` e `reportsFor`, com as exceções descritas acima.
- **Participação em squad sempre no perfil:** o interruptor anterior saiu das ações; grafo, dados antigos e integração continuam na lista de conferência do MVP.
- **Enquete mensal do objetivo:** há card, histórico, ações, modelo e recorte parcial. A resposta é só da pessoa e a staff deve ver agregados; falta corrigir o evento e validar o conjunto.
- **Canal de denúncias:** há tela, tabela, ações e grupo designado parciais; não é ausência de arquivos. Autorização e anonimato ainda precisam de validação integrada.
- **Suspensão e exclusão de membro:** implementadas; advertência não.
- **Consentimento para enviar perfil, histórico e validações a empresas:** sem código; vagas exclusivas também não existem. `job_applied` e a métrica de consentimento não disparam.
- **PostHog e Clarity:** ainda sem integração e mascaramento de dados pessoais/campos de texto na gravação.
- **Nova versão dos termos com novo aceite:** ainda não implementada.

## Em aberto

Não são regra. Cada item diz o que o código faz hoje.

- **Nome, usuário e foto de quem não publicou.** A API manda esses campos de qualquer conta a quem abre o
  Hub, inclusive visitantes, e a tela decide o que mostrar. O visitante vê "Um membro" nas páginas públicas
  de squad e projeto; o membro logado vê o nome. A decisão de 04/12 diz que quem não quer aparecer deixa o
  perfil não publicado e "aparece como Um membro". Falta dizer se isso vale também para membros logados e
  se a API deve parar de mandar o nome.
- **Resposta da enquete nos eventos.** O recorte dos posts antigos já limpa `objectiveProgress` de terceiros.
  A falha atual é outra: `answerObjectiveCheckIn` grava `objective` e `progress` em `objective_check_in_answered`.
  Corrigir para respeitar a resposta só da pessoa antes da coleta externa; `metricas.md` documenta o bloqueio.
- **Ponto de partida do capitão.** O texto da tela promete que o capitão o vê. A API o zera para outras
  contas. Ver [`identidade-e-perfil.md`](./identidade-e-perfil.md).
- **Matriz para a staff.** A API manda todas as matrizes à sessão da staff; o texto diz que só o membro as
  lê. Ver [`competencias.md`](./competencias.md).
- **Idade no login.** O cadastro confere os 18 anos; o login de conta antiga, inclusive da Basement e do Job
  Finder, não. A regra 18+ para essas contas já foi confirmada; falta completar a aplicação, não uma nova decisão.
- **PostHog e Clarity.** O aviso de coleta e os termos dizem que a coleta é ativa, com dados mascarados. O
  código só grava os eventos numa tabela local e não integra nenhuma das duas ferramentas (ver
  [`metricas.md`](./metricas.md)). A integração foi aprovada para o MVP; falta implementá-la e ajustar o aviso à operação real.
- **Excluir conta.** O membro exclui a própria conta em Configurações (anonimiza; o pedido por e-mail em até
  15 dias dos termos continua valendo). Foi implementado o que os termos dizem: as contribuições nos squads
  ficam no log e as validações ficam sem o nome do titular. O levantamento de lacunas registra uma decisão do
  Daniel (02/12): as validações somem para o membro, inclusive no perfil público, e ficam no histórico de quem
  registrou. Os dois textos diferem e o time não resolveu (ver
  [`identidade-e-perfil.md`](./identidade-e-perfil.md#em-aberto)). A exclusão pela staff está em
  [`staff.md`](./staff.md).
- **Moderação além do Feed.** A remoção manual só cobre o Feed. Ficam de fora o Showcase, os retornos e a
  publicação mostrada só no perfil.
- **Advertência e prazo de suspensão de membro.** Os termos descrevem as medidas. Suspender e reativar já têm ação;
  advertir e definir expiração automática da suspensão não têm contrato implementado.
- **Participação em squad que o membro já escondeu.** A decisão de 04/12 tira o interruptor. Falta dizer o
  que acontece com o que já foi escondido.
- **Notificações do Mural.** O membro grava a preferência e o sistema não envia nada (levantamento de
  lacunas). O `PRODUCT.md` diz que notificações são simuladas nesta POC.
- **Revisão jurídica.** O texto dos termos diz que ainda precisa dela antes de ir ao ar.
