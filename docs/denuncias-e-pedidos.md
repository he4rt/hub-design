# Denúncias e pedidos

| | |
| --- | --- |
| Status | Parcial na main |
| Último registro | [2026_12_06_205103_denuncias_converter_spec_e_conferir_canal](./registros/2026_12_06_205103_denuncias_converter_spec_e_conferir_canal.md) |
| Conferido com a main | 2026-12-06, commit a89bf4f228ae1e9791477fd701e5893dde62fcf8 |
| Orb responsável | Squads |

## Resumo

Há duas filas distintas, ambas com código e ainda com integração/verificação pendentes do MVP:

- **Pedidos**, `/admin/squads/requests`: decisões de revisão de projeto, sugestão de issue do teste de
  entrada, encerramento, extensão de prazo e alocação de capitão. `staffRequests` agrega cinco tipos,
  pendentes e mais antigos primeiro, com tipo, squad/projeto quando existem, quem pediu, prazo, estado e decisão.
- **Denúncias e pedidos**, `/admin/community/reports`: denúncias, mensagens de “Falar com a staff” e
  dúvidas da ajuda, lidas somente pelo grupo designado da staff. O membro acompanha em `/app/staff`.

O prazo de Pedidos é de 3 dias (`staff_request_days`). O canal tem regra separada de primeira resposta
em até 3 dias (`report_first_response_days`); a decisão final não tem prazo fixo. Vencimento destaca e
alerta, não decide nada sozinho. Existir código não comprova entrega ponta a ponta do MVP.

As regras de squads estão em [`squads.md`](./squads.md); as de administração, em
[`staff.md`](./staff.md); a remoção manual do Feed, em [`feed.md`](./feed.md); e o Showcase, em
[`showcase.md`](./showcase.md). O inventário de entrega está em [`pendencias-mvp.md`](./pendencias-mvp.md)
e o histórico nos [registros](./registros/README.md), não embutido nesta spec.

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Fila única de decisões | Pedidos reúne as decisões que esperam a staff, pendentes e mais antigas primeiro | `squads.md`; código |
| Prazo de Pedidos | 3 dias, ajustável em Regras dos squads; vale a regra em vigor na data do pedido | Time de produto, 04/12; `staff_request_days` |
| Sem resposta | Destaque e alerta; nada é aprovado sozinho | Time de produto, 04/12; código parcial |
| Projeto do capitão | Nasce rascunho; a staff aprova com checklist antes de abrir candidaturas. Projeto criado pela staff dispensa revisão | Time de produto, 04/12; `PRODUCT.md`; código parcial |
| Encerramento | Só concluído, com critérios de aceite cumpridos. O capitão pede; a staff confere ou devolve dizendo o que falta. Pode pedir novamente sem espera de 7 dias | Daniel; `PRODUCT.md`; código parcial |
| Sem condições de continuar | Projeto fica pausado com motivo; não existe encerramento por desistência nem estado “descartado” | Daniel; `PRODUCT.md` |
| Acesso ao canal | Grupo pequeno designado de 2 ou 3 pessoas da staff. O capitão não vê pelo papel | Time de produto, 04/12; `PRODUCT.md`; `reportsFor` |
| Primeira resposta do canal | “Recebemos e estamos olhando” em até 3 dias; decisão final sem prazo fixo | Time de produto, 04/12; `PRODUCT.md` |
| Anonimato e provas | Precisa de provas; anônima para a pessoa denunciada, conhecida pela staff designada | Time de produto, 04/12; `PRODUCT.md` |
| Pessoa denunciada | Recebe decisão, fatos e chance de recorrer, sem prova que identifique quem denunciou | Time de produto, 04/12; `PRODUCT.md` |
| Quem denunciou | Recebe status e se houve medida, sem detalhe da medida | Time de produto, 04/12; `PRODUCT.md` |
| Ajuda | “Ainda com dúvida?” envia mensagem à staff, não um pedido de squad | `PRODUCT.md`; código parcial; [`notificacoes-e-ajuda.md`](./notificacoes-e-ajuda.md) |
| Remoção do Feed | Staff remove publicação/comentário com motivo. Registrar decisão de denúncia não remove conteúdo automaticamente | `PRODUCT.md`; código |

Motivos, limites de texto, modalidades de prova, alvos aceitos e modo de designar o grupo descritos abaixo
são comportamento do protótipo, não decisões adicionais do time. Confirmações pendentes ficam em
[Em aberto](#em-aberto).

## Fluxos

### Pedidos

1. O capitão envia rascunho, pede encerramento ou extensão além das livres. Um membro também pode sugerir
   issue do teste; convite de capitão recusado ou expirado gera alocação. Não há formulário genérico do
   membro nessa fila: as ações de cada recurso a alimentam.
2. A staff abre Pedidos, consulta pendentes/decididos e resolve pelo tipo. Rascunho exige os cinco itens
   do checklist: o que é, público, escopo, stack e funções. A aprovação espera o GitHub criar o repositório
   para abrir candidaturas. Sugestão aprovada entra na lista do teste, sem duplicar; recusa tem retorno.
3. No encerramento, o capitão marca os critérios cumpridos e a staff confere ou devolve “O que falta”.
   A devolução não impõe espera para repetir. Aprovar encerra o projeto e as candidaturas abertas sem
   decisão, com aviso às pessoas; o squad preserva log e histórico. Ver o risco de encerramento em Em aberto.
4. Extensão aprovada soma as semanas; recusada guarda motivo. Um novo convite para o mesmo squad resolve
   a alocação. O solicitante recebe `request-decided` quando a decisão o prevê.

### Canal de denúncias e dúvidas

1. No Feed e no Showcase, “Denunciar” abre o diálogo compartilhado. A pessoa escolhe motivo e traz link
   de prova (inclusive print como link) ou descrição. O protótipo não aceita denunciar o próprio conteúdo
   nem repetir denúncia ainda aberta da mesma pessoa sobre o mesmo alvo.
2. “Falar com a staff” envia mensagem em `/app/staff`; a ajuda envia `help`. Os três tipos persistem em
   `reports` e notificam o grupo em `/admin/community/reports`.
3. Só a staff designada abre os itens. Confirma recebimento no sino e pode decidir/responder diretamente:
   se a primeira resposta ainda não existe, a decisão/resposta também registra seu horário e responsável.
4. Denúncia: registra se houve medida; com medida, registra fatos para a pessoa denunciada e nota privada
   da medida. Quem denunciou recebe só status e se houve medida. O código só avisa a pessoa denunciada
   quando houve medida; esse limite precisa ser conferido contra o contrato de produto.
5. Mensagem/dúvida: a resposta encerra o item e chega ao autor. A pessoa denunciada com medida lê fatos
   em `/app/staff` e pode recorrer uma vez. O grupo recebe aviso e lê o recurso no item decidido; não há
   fluxo implementado de julgamento do recurso. Quem o julga e em quanto tempo segue em aberto.

## Telas e rotas

Os arquivos abaixo estão sob `src/modules/`.

| Rota/superfície | Tela e comportamento | Origem |
| --- | --- | --- |
| `/admin/squads/requests` | Pedidos; `?estado=decididos`, contador de pendentes, alerta de vencidos e diálogo por tipo | `panel-admin/features/squads/squads/requests/pages/index.tsx` |
| `/admin/squads/:squad` | Squad; revisão de projeto e decisão de encerramento também aparecem aqui; alocação em `#captain` | `panel-admin/features/squads/squads/pages/show.tsx` |
| `/admin/squads/rules` | Regras dos squads; inclui os dois prazos separados | `panel-admin/features/squads/rules` |
| `/app/staff` | Falar com a staff; nova mensagem, seus envios, status/respostas e decisões sobre a pessoa com recurso | `panel-app/features/community/reports/pages/index.tsx` |
| `/app/help` | “Ainda com dúvida?” envia `help` | Central de ajuda do `panel-app` |
| `/admin/community/reports` | Denúncias e pedidos; Pendentes e Decididas (`?estado=decididas`), contador, alerta de primeira resposta vencida, detalhes e designação do grupo pelo super admin | `panel-admin/features/community/reports/pages/index.tsx` |
| Feed e Showcase | Diálogo “Denunciar”, confirmação e link “Ver minhas denúncias” para `/app/staff` | `panel-app/components/report-dialog.tsx` (`ReportButton`, `ReportFlag`, `ReportDialog`) |

O Showcase já usa `ReportButton` em projeto e retorno. O Feed usa o mesmo canal: menu “Denunciar” na
publicação (`ReportDialog`) e bandeira nos comentários (`ReportFlag`). Não são propostas sem botão/fila.

## Regras

### Pedidos: cinco tipos

| Tipo | Rótulo | Origem | O que a staff faz |
| --- | --- | --- | --- |
| `project-review` | Projeto novo do capitão | Rascunho enviado pelo capitão | Aprova com checklist completo |
| `entry-test-issue` | Issue para o teste de entrada | Sugestão do membro, sem squad/projeto obrigatório | Aprova ou recusa com motivo |
| `project-end` | Encerramento do projeto | Capitão, com relato e critérios marcados | Confere e encerra ou devolve dizendo o que falta |
| `project-extension` | Extensão do prazo | Capitão, após as extensões livres (terceira no padrão atual) | Aprova somando semanas ou recusa com motivo |
| `captain-allocation` | Alocar capitão | Convite recusado ou expirado, inclusive de interino | Convida outra pessoa em `/admin/squads/:squad#captain` |

- `staffRequests` é uma visão sobre as fontes de cada tipo, não uma tabela genérica de mensagens.
- As duas primeiras extensões são livres no padrão `extensions_without_staff`; só as seguintes chegam à fila.
- Alocação vira Resolvido quando há convite posterior para o mesmo squad, com decisão “Convite para [nome]”.
- Cada linha mostra tipo, squad (link), projeto, pedido por, prazo, estado e decisão. Sugestão de issue pode
  não ter squad nem projeto. Pendentes vêm primeiro; dentro da ordem, mais antigos primeiro.
- Prazo calculado da criação pela regra vigente naquele dia: “Até [data]” ou “Venceu em [data]”. Vencido tem
  destaque e alerta na aba Pendentes, mas continua pendente; não altera aprovação, escala ou conclui sozinho.
- Estados do chip `staff-request`: Pendente, Aprovado, Recusado, Devolvido e Resolvido. Para encerramento,
  a fonte ainda guarda `refused`, mas a visão traduz para `returned` (Devolvido).
- Abas na URL `?estado=`: Pendentes com número e Decididos; o menu conta pendentes.
- Recusa de extensão/sugestão e devolução de encerramento exigem ao menos 10 caracteres, lidos por quem pediu.
- O capitão lê o retorno do próprio pedido; a decisão usa `request-decided` no sino conforme a ação.
  Ver [`notificacoes-e-ajuda.md`](./notificacoes-e-ajuda.md).
- Contestações de validação já têm tela própria em `/admin/validation/contestations`, mas não são um sexto
  tipo de `staffRequests`. A regra `contestation_days` existe desligada; eventual unificação não está entregue.

### Canal: contrato e limites do protótipo

- Só o grupo designado lê o canal completo. No protótipo o super admin escolhe de 2 a 3 pessoas da staff,
  sem ids repetidos; integrantes mantidos conservam autor/data da designação anterior.
- O prazo de primeira resposta usa `report_first_response_days`, separado de `staff_request_days`, pela
  regra vigente na criação. Hoje o padrão é 3 dias, configurável em Regras dos squads. O alerta só conta
  itens `received` vencidos; itens `acknowledged` continuam pendentes de decisão, sem prazo final fixo.
- Estados: `received` (recebido), `acknowledged` (primeira resposta) e `decided` (decidido/respondido).
- Alvos aceitos no protótipo: `feed-post`, `feed-comment`, `showcase-project`, `showcase-feedback`.
  A pessoa denunciada é a autora do alvo, não um destinatário escolhido livremente. Se o conteúdo não
  existe mais, a criação recusa; a prévia da staff mostra até 280 caracteres ou “O conteúdo não existe mais.”
- Motivos atuais, ainda não aprovados pelo time: `offensive` (“Ofensivo ou desrespeitoso”), `spam`
  (“Spam ou propaganda”), `private-data` (“Dados pessoais de alguém”) e `other` (“Outro”). A proposta de
  cinco motivos do Showcase não vira decisão por existir nessa spec.
- Prova hoje é link `https://` sem espaços ou descrição de ao menos 30 caracteres sem link; com link, a
  descrição é opcional. Máximo de descrição: 1000 caracteres. Não há upload de print nesse contrato.
- `support`: assunto de 5 a 120 caracteres e mensagem de 20 a 1000. `help`: assunto opcional (padrão
  “Dúvida da central de ajuda”), até 120; mensagem de 20 a 1000. Resposta da staff: ao menos 10 caracteres.
- Decisão `measure` exige fatos de ao menos 20 caracteres e nota da medida de ao menos 10. `no-measure`
  não exige fatos e não avisa a pessoa denunciada no código. Registrar medida não executa remoção,
  suspensão nem outra sanção: as ações de moderação são separadas.
- Recurso atual: uma vez, só a pessoa denunciada, item decidido com medida, texto de 20 a 1000 caracteres.
  O recurso não reabre o estado nem cria uma decisão nova; julgamento segue pendente.
- Botões de ações ficam desabilitados enquanto executam, para evitar duplicação.

### Quem vê o quê

| Dado | Leitura |
| --- | --- |
| Fila Pedidos de squads | Staff; visitante/membro/capitão não leem a fila administrativa |
| Encerramento/extensão e retorno | Staff e capitão do projeto correspondente |
| Convite de capitão | Staff e pessoa convidada |
| Sugestão de issue | Staff decide; membro acompanha a própria sugestão e retorno |
| Canal completo, identidade de quem enviou e provas | Só staff designada, não a staff inteira nem o capitão pelo papel |
| Envio próprio | Autor acompanha status e se houve medida; não recebe fatos, nota privada, identidade dos responsáveis nem recurso |
| Decisão com medida sobre si | Pessoa denunciada recebe fatos e chance de recorrer, sem identidade de quem denunciou, mensagem nem prova |
| Composição do grupo | Staff designada e super admin; super admin fora do grupo não ganha acesso ao canal completo |

`reportsFor` aplica esses recortes na API, antes do retorno amplo da sessão administrativa. Visitante
não recebe itens. Staff não designada só recebe o recorte que lhe couber como autora ou pessoa denunciada,
dependendo da sessão `web`; capitão pode ler o próprio envio/decisão como pessoa, nunca denúncias do squad
pelo papel. A leitura administrativa ampla de outros domínios não concede acesso a este canal.

## Modelo de dados

- `StaffRequest` (`src/mocks/squads.ts`) normaliza id, tipo, `squadId`/`projectId` anuláveis, solicitante,
  texto, criação, prazo, estado, autor/data da decisão e retorno. As fontes são `projectReviews`,
  `entryTestIssueSuggestions`, `projectEndRequests`, `projectExtensions` e `captainInvitations`.
- `ProjectEndRequest` guarda relato, ids em `criteriaMet`, escolha de arquivar repositório, estado e retorno.
  A seleção dos critérios é do capitão; não é prova de uma checagem obrigatória na ação de aprovação da staff.
- `StaffReport` (`src/mocks/db.ts`) persiste em `reports`: id; `kind` (`report`/`support`/`help`);
  `authorId`, `subjectUserId`; alvo (`targetType`, `targetId`); `reason`, `subject`, `message`, `evidenceUrl`;
  `status`; `firstResponseAt`/`firstResponseBy`; `outcome` (`measure`/`no-measure` ou nulo);
  `facts`, `measureNote`, `reply`; `decidedAt`/`decidedBy`; `appealText`/`appealedAt`; `createdAt`.
- `ReportHandler` persiste em `report_handlers`: `userId`, `designatedBy`, `designatedAt`. `user_id` é chave
  primária, com referência ao usuário e exclusão em cascata; responsáveis também referenciam usuários.
- `server/database/schema.sql` define tipos/estados aceitos e índice de `reports(status, created_at)`;
  `write-state.ts` e `read-state.ts` persistem/reconstituem todos esses campos em colunas snake_case.
  `server/actions.ts` chama `reportsFor` de `src/mocks/reports.ts` para o recorte de leitura.
- Autor recebe cópia sem `subjectUserId`, fatos, nota da medida, responsáveis nem recurso; resultado só
  depois de decidido. Pessoa denunciada recebe cópia sem `authorId`, mensagem, prova, assunto, nota da
  medida e responsáveis. O código mantém alvo/id e fatos escritos pela staff: o anonimato também depende
  de conferir que esses dados/textos não reidentificam quem denunciou.

## Ações e erros

### Pedidos

| Ação mockada | Função | Quem e checagens |
| --- | --- | --- |
| `panel-app.squads.projects.end-requests.store` | `requestProjectEnd` | Capitão; projeto ativo, sem pedido aberto, sem interinidade; todos os critérios marcados; relato de 10+ caracteres; opção de arquivar booleana; sem espera após devolução |
| `panel-admin.squads.projects.end-requests.update` | `decideProjectEnd` | Staff; pedido pendente e projeto ativo; devolver exige “O que falta” de 10+ caracteres; ver risco em Em aberto |
| `panel-app.squads.projects.extensions.store` | `extendProject` | Capitão; 1 a 4 semanas, motivo de 10+ caracteres; após as livres, vira pedido |
| `panel-admin.squads.projects.extensions.update` | `decideProjectExtension` | Staff; pedido pendente, projeto ativo; recusa de 10+ caracteres |
| `panel-admin.squads.captain.update` | `changeCaptain` | Staff; convida com motivo, resolve alocação; troca de capitão em exercício exige super admin |
| `panel-admin.squads.projects.review.update` | `approveProjectDraft` | Staff; rascunho, revisão pendente e checklist completo (`what`, `audience`, `scope`, `stack`, `roles`) |
| `panel-app.squads.entry-test.issue-suggestions.store` | `suggestEntryTestIssue` | Membro; link He4rt, título e nota, sem repetição e dentro do limite de pendentes; contrato em `squads.md` |
| `panel-admin.squads.entry-test.issue-suggestions.update` | `decideEntryTestIssueSuggestion` | Staff; sugestão pendente, link de repositório He4rt, recusa de 10+ caracteres |

### Canal

| Ação mockada | Função | Quem e checagens |
| --- | --- | --- |
| `panel-app.reports.store` | `createReport` | Membro; alvo existe e é de outra pessoa, motivo aceito, prova/descrição válida, limite e ausência de duplicata aberta |
| `panel-app.staff-requests.store` | `createStaffRequest` | Membro; `support` ou `help`, assunto/mensagem nos limites |
| `panel-app.reports.appeal.store` | `appealReport` | Pessoa denunciada; decisão com medida, sem recurso anterior, texto nos limites |
| `panel-admin.reports.acknowledgement.store` | `acknowledgeReport` | Staff designada; item recebido e não decidido |
| `panel-admin.reports.decision.store` | `decideReport` | Staff designada; denúncia aberta, resultado válido e fatos/nota exigidos com medida |
| `panel-admin.reports.reply.store` | `replyToRequest` | Staff designada; mensagem/dúvida aberta, resposta de 10+ caracteres |
| `panel-admin.report-handlers.update` | `setReportHandlers` | Super admin; de 2 a 3 ids únicos, todos staff |

As ações de `panel-admin` exigem sessão `admin`; as do membro, sessão `web`. A API confere que o primeiro
parâmetro de identidade (`actorId`/`userId`) é o usuário logado. O canal refaz a verificação de papel e
designação na ação, além do recorte na leitura. Erros esperados usam `MockError`.

### Estados e mensagens

| Situação | O que acontece/mensagem |
| --- | --- |
| Pedidos vazio | “Nenhum pedido esperando a staff.” / “Nenhum pedido decidido ainda.” |
| Pedido já decidido | “Este pedido já foi decidido.” |
| Projeto não ativo | “O projeto não está ativo.” |
| Devolução curta do encerramento | “Diga ao capitão o que falta dos critérios de aceite, com ao menos 10 caracteres.” |
| Recusa curta da extensão | “Diga ao capitão o motivo da recusa, com ao menos 10 caracteres.” |
| Pessoa sem papel de staff decide pedido de squad | “Só a staff faz isso.” |
| Pedido vencido | “Venceu em [data]”, destaque e alerta; continua pendente |
| Capitão pede fora do que cabe | Mensagem do bloqueio (projeto inativo, pedido aberto ou capitão interino), sem bloqueio por recusa anterior |
| Critérios não marcados | “O projeto só encerra com os critérios de aceite cumpridos. Falta marcar: … Quem não quer seguir pede para sair do squad.” |
| Terceira extensão no padrão atual | Vai à fila, com aviso de que depende da staff |
| Revisão inexistente/fora de estado | “Este projeto não espera a revisão da staff.” |
| Checklist incompleto | “Confira todos os itens do checklist antes de aprovar.” |
| Sugestão já decidida | “Esta sugestão já foi decidida.” |
| Recusa curta da sugestão | “Diga à pessoa o motivo da recusa, com ao menos 10 caracteres.” |
| Canal vazio | “Nenhuma denúncia ou pedido esperando a staff.” / “Nada decidido ainda.” |
| Sem envios do membro | “Você ainda não enviou nada à staff.” |
| Staff não designada | “Só o grupo designado da staff lê denúncias e pedidos.” |
| Item do canal inexistente | “Pedido não encontrado.” |
| Primeira resposta repetida | “A primeira resposta já foi dada.” |
| Alvo inválido/ausente/próprio | “Escolha o que denunciar.” / “Este conteúdo não existe mais.” / “Você não pode denunciar o que você mesmo publicou.” |
| Motivo não escolhido | “Escolha o motivo da denúncia.” |
| Prova inválida/insuficiente | “Use um link que comece com https://.” / “Traga uma prova: um link ou a descrição do que aconteceu, com ao menos 30 caracteres.” |
| Texto longo | “Use até 1000 caracteres.” |
| Denúncia aberta repetida | “Você já denunciou isto. A staff está analisando.” |
| Tipo de mensagem inválido | “Escolha o tipo do pedido.” |
| Assunto curto/longo | “Diga o assunto, em ao menos 5 caracteres.” / “Use até 120 caracteres no assunto.” |
| Mensagem curta | “Conte o que você precisa, em ao menos 20 caracteres.” |
| Decidir mensagem como denúncia | “Responda a uma mensagem com a resposta, não com uma decisão.” |
| Responder denúncia como mensagem | “Decida uma denúncia com a decisão, não com uma resposta.” |
| Resultado/fatos/nota insuficientes | “Diga se houve medida.” / “Escreva os fatos que a pessoa denunciada vai ler, em ao menos 20 caracteres.” / “Registre a medida, em ao menos 10 caracteres (só a staff lê).” |
| Resposta curta | “Escreva a resposta, em ao menos 10 caracteres.” |
| Recurso inelegível/repetido/curto | “Não há uma decisão sobre você para recorrer.” / “Você já recorreu desta decisão.” / “Conte por que você discorda, em ao menos 20 caracteres.” |
| Designação sem poder/grupo inválido | “Só o super admin designa o grupo.” / “Designe de 2 a 3 pessoas da staff.” / “Só a staff entra no grupo.” |

## Eventos

O código usa `track` de `src/mocks/analytics.ts`. Os eventos desta tabela **já estão** na tabela atual de
Core Events do [`PRODUCT_METRICS.md`](../PRODUCT_METRICS.md#core-events); isso não comprova coleta em produção.

| Evento | Quando dispara |
| --- | --- |
| `squad_project_end_requested` | Capitão pede conclusão |
| `squad_project_end_approved` | Staff aprova o pedido |
| `squad_project_end_refused` | Staff devolve dizendo o que falta (nome técnico ainda usa `refused`) |
| `squad_project_closed` | Projeto fecha com `by: request` ou `by: staff`; contrato exige conclusão, ver risco em Em aberto |
| `squad_project_extended` | Capitão estende prazo; `staff` indica se foi à fila |
| `squad_project_extension_decided` | Staff decide extensão |
| `squad_captain_invited` | Staff convida capitão |
| `squad_project_review_requested` / `squad_project_review_approved` | Rascunho enviado / aprovado com checklist |
| `entry_test_issue_suggested` / `entry_test_issue_suggestion_decided` | Membro sugere issue / staff decide |
| `report_created` | Denúncia criada, com id, tipo de alvo e motivo, sem texto/prova |
| `staff_request_created` | Mensagem/dúvida criada, com id e tipo, sem conteúdo |
| `report_acknowledged` | Primeira resposta explícita, com id e tipo |
| `report_decided` | Decisão de denúncia (id, resultado, tipo de alvo) ou resposta de mensagem/dúvida (id, tipo), sem conteúdo sensível |
| `report_appealed` | Recurso enviado, só id |

`report_handlers_updated` também existe no código (quantidade de pessoas designadas), mas não está em
Core Events: diferença de catálogo a reconciliar, não ausência de instrumentação. Não há eventos
`showcase_report_created` nem `showcase_moderation_applied`; o canal compartilhado usa `report_created`.
Textos de denúncia, provas e ajuda não devem entrar em propriedades nem gravação de sessão. PostHog e
Clarity estão aprovados, mas a integração continua pendente do MVP; ver [`metricas.md`](./metricas.md).

## Ações de debug

| Página | Ações existentes |
| --- | --- |
| Pedidos | Capitão pede o encerramento (vencido há 2 dias); pedidos em todos os projetos ativos; sugestão de issue de um membro (vencida há 4 dias); preencher motivo da recusa; recusa curta (erro esperado); capitão pede a terceira extensão; convidado recusa ser capitão do Bot do Discord; esvaziar os pedidos |
| Denúncias e pedidos (admin) | Uma denúncia chega; mensagem à staff chega; denúncia sem resposta há 4 dias (vencida); gerar 25 pedidos; esvaziar a fila; tirar o acesso do grupo (só staff de fora) |
| Falar com a staff (membro) | Preencher mensagem válida; mensagem curta (erro esperado); gerar 12 envios; receber uma decisão sobre mim (fatos e recurso); esvaziar meus envios |

O atalho “Esvaziar os pedidos” de squads só limpa encerramentos, extensões não aprovadas e convites:
não limpa revisões nem sugestões de issues. Não confundir com “Esvaziar a fila” do canal (`reports`).
Latência, falha da próxima ação e reset do seed vêm da sidebar global; exercitar também o estado sem acesso.

## Estado na main

- Pedidos tem cinco tipos em `src/mocks/squads.ts`, diálogos, revisão com `approveProjectDraft` e
  `ProjectReviewDecision`, decisão de sugestões e alerta de vencidos no código. Rascunho e checklist
  não são funcionalidades inexistentes; integração e verificação do MVP continuam pendentes.
- Canal tem `ReportButton`/`ReportFlag`/`ReportDialog`, `/app/staff`, `/admin/community/reports`, ações
  nos dois módulos `features/community/reports`, modelo `reports`/`report_handlers`, persistência e recortes
  de API. Falta comprovar ponta a ponta o grupo, permissões, anonimato, primeira resposta, avisos, decisão e recurso.
- Encerramento guarda critérios marcados pelo capitão, oferece conferência/devolução e não espera 7 dias
  após devolução. Isso não prova que todo caminho de encerramento garante conclusão.
- Contestação de validação continua na tela própria, fora dos cinco tipos de Pedidos. O julgamento do
  recurso de denúncia não tem fluxo completo. Ver [`pendencias-mvp.md`](./pendencias-mvp.md).

## Em aberto

- **Grupo designado:** confirmar critérios de escolha, quem entra e como se alterna. “2 ou 3” é decidido;
  a escolha pelo super admin é comportamento atual do protótipo, não uma política aprovada de rotação.
- **Posição do canal:** o código adotou tela separada `/admin/community/reports`, não aba de Pedidos.
  Confirmar a organização final do menu; não tratar como ausência de rota ou impedimento de acesso atual.
- **Como denunciar:** confirmar motivos, o que conta como prova, tamanhos e se o escopo abrange conteúdo,
  pessoa ou ambos. Os quatro motivos, alvos e limites atuais são parâmetros do protótipo. A proposta de
  cinco motivos do Showcase não foi aprovada; descrição aceita como prova também precisa de confirmação.
- **Recurso:** quem analisa, prazo e como registrar julgamento/correção preservando histórico. Hoje só
  há envio único, aviso e leitura no item decidido, sem reabertura nem decisão do recurso.
- **Pessoa denunciada sem medida:** o contrato fala em receber decisão/fatos/recurso; o código só envia
  com medida. Confirmar esse limite e verificar anonimato dos fatos escritos manualmente e metadados.
- **Ajuda:** “Ainda com dúvida?” já é capacidade do `PRODUCT.md` e há envio `help`. Verificar integração
  da central e retorno pelo sino; não recolocar como ideia sem formulário. Ver [`notificacoes-e-ajuda.md`](./notificacoes-e-ajuda.md).
- **Prazos:** a primeira resposta tem regra própria, já separada do prazo de Pedidos. Confirmar se a
  configuração e seus limites operacionais atendem ao contrato de até 3 dias, sem tomar parâmetros do
  protótipo como nova decisão. Depois de vencido há alerta, não escalonamento automático; definir acompanhamento.
- **Encerramento sem critérios:** risco de `closeProject`/`endProject` da staff e da aprovação do pedido
  permitirem encerrar sem garantir critérios cumpridos. Apenas referência ao detalhamento em
  [`squads.md`](./squads.md); não é uma nova decisão. Só encerra concluído; sem condições continua pausado.
- **Moderação além do Feed:** denunciar Showcase e retornos já é possível, mas registrar medida não
  aplica remoção automaticamente. Falta definir/integrar medidas e conferir o alcance; Fórum não é escopo
  aprovado do MVP e não deve ser reintroduzido como nova entrega.
- **Nome/agrupamento de Pedidos:** o menu continua em Squads, embora sugestão de issue possa não pertencer
  a squad. Confirmar clareza dessa organização sem confundir com o canal de mensagens.
- **Contestações em Pedidos:** a nota de unificação não descreve código vigente; confirmar se há razão
  para unificar com a tela própria. `contestation_days` permanece desligada.
- **Catálogo e privacidade de eventos:** reconciliar `report_handlers_updated` com Core Events e comprovar
  mascaramento/coleta. Eventos de squads e denúncias da tabela já constam no contrato atual.
