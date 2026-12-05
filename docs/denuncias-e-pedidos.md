# Denúncias e pedidos

Regras do canal de denúncias e da fila de **Pedidos** da staff (`/admin/squads/requests`). A fila existe no
código, em `src/modules/panel-admin/features/squads/squads/requests` e em `staffRequests`
(`src/mocks/squads.ts`). O **canal de denúncias** tem implementação parcial no checkout, ainda
pendente de integração e verificação para o MVP.

Este documento separa os dois com clareza:

- **Pedidos de squad:** fila existente, com alterações parciais de revisão de projeto e sugestões de issues.
- **Canal de denúncias e dúvidas:** código parcial em `/app/staff` e `/admin/community/reports`,
  com ações, tabelas e recorte por quem lê (`src/mocks/reports.ts`). Falta comprovar permissões,
  anonimato, primeira resposta, decisão e recurso. Continua **pendente do MVP**.

O estado atualizado de entrega prevalece sobre as notas de ausência da conferência anterior abaixo:
[`pendencias-mvp.md`](./pendencias-mvp.md). Ter arquivos não comprova que o fluxo funciona.

Os pedidos de squads (encerramento, extensão, alocar capitão) estão também em [`squads.md`](./squads.md).
A moderação manual do Feed está em [`feed.md`](./feed.md). A denúncia no Showcase é proposta em
[`showcase.md`](./showcase.md).

## Resumo

- **Pedidos** é uma fila única das decisões que esperam a staff, as pendentes e as mais antigas
  primeiro, cada uma com tipo, squad, projeto, quem pediu, prazo, estado e decisão.
- Hoje os tipos são três: encerramento do projeto, extensão de prazo (a terceira) e alocar capitão.
- O prazo da staff é de 3 dias, ajustável na tela de Regras dos squads. Passado o prazo, a linha mostra
  "Venceu em [data]". Nada é decidido sozinho.
- O membro não envia pedido nenhum à staff por essa fila. Quem pede é o capitão, por ações de squad.
- O **canal de denúncias** foi decidido em 04/12: quem vê, prazos e o que cada parte recebe.
  A implementação parcial ainda não é uma entrega concluída.
- A denúncia é anônima para a pessoa denunciada. A staff sabe quem denunciou. O capitão nunca vê.

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Fila única | As decisões que esperam a staff ficam numa fila, **Pedidos**, as mais antigas primeiro | `squads.md`; código |
| Prazo da staff | 3 dias, ajustável na tela de Regras dos squads (`staff_request_days`). Passado o prazo, a linha mostra "Venceu em" | Código; decidido em 04/12 (o número e a configuração) |
| Prazo sem resposta | Nada é aprovado sozinho. O pedido fica em destaque na fila, com alerta | Decidido em 04/12 (para a revisão do projeto). Ainda não implementado como alerta próprio |
| Revisão do projeto do capitão | O capitão cria o projeto como rascunho. A staff aprova com um checklist antes de abrir as candidaturas. O projeto criado pela staff não passa por revisão | Decidido em 04/12. Ainda não implementado |
| Encerrar o projeto | O capitão pede. A staff confere ou devolve dizendo o que falta. Sai a regra de "pedir de novo em 7 dias" | Decidido em 04/12. Ainda não implementado: o código ainda recusa com motivo e exige 7 dias |
| Canal de denúncias | Grupo pequeno designado da staff (2 ou 3 pessoas) | Decidido em 04/12. Sem tela |
| Quem não vê | O capitão nunca vê as denúncias | Decidido em 04/12. Sem tela |
| Primeira resposta | "Recebemos e estamos olhando" em até 3 dias. A decisão final não tem prazo fixo | Decidido em 04/12. Sem tela |
| Anonimato | Anônima para a pessoa denunciada. A staff sabe quem denunciou. A denúncia precisa de provas | Decidido em 04/12. Sem tela |
| O que a pessoa denunciada recebe | A decisão, os fatos e a chance de recorrer, sem prova que identifique quem denunciou | Decidido em 04/12. Sem tela |
| O que quem denunciou recebe | O status e se houve medida ou não, sem detalhe da medida | Decidido em 04/12. Sem tela |
| Remoção no Feed | A staff remove publicação ou comentário sempre com motivo. Hoje isso não nasce de denúncia | PRODUCT.md; código (`feed.md`) |

## Regras

### Pedidos: a fila

| Tipo | Rótulo | Quem pede | O que a staff faz |
| --- | --- | --- | --- |
| `project-end` | Encerramento do projeto | O capitão, com motivo | **Decidir**: aprova (o projeto encerra) ou recusa com motivo |
| `project-extension` | Extensão do prazo | O capitão, na terceira extensão | **Decidir**: aprova (soma as semanas) ou recusa com motivo |
| `captain-allocation` | Alocar capitão | Nasce de um convite recusado | **Alocar capitão**: leva a `/admin/squads/:squad#captain` |

- A fila é uma visão (`staffRequests`) sobre a tabela de cada tipo. Cada tipo guarda as próprias regras.
- Só entra extensão que passa da conta do capitão. As duas primeiras (regra `extensions_without_staff`)
  ele faz sozinho e não chegam à fila.
- **Alocar capitão** se resolve sozinho quando a staff convida outra pessoa para o mesmo squad. O estado
  vira "Resolvido", com a decisão "Convite para [nome]".
- Cada linha mostra: tipo, squad (link), projeto, pedido por, prazo, estado e decisão.
- O prazo conta da data do pedido, pela regra em vigor naquele dia. Pendente: "Até [data]". Vencido, em
  aviso: "Venceu em [data]".
- Estados: Pendente, Aprovado, Recusado e Resolvido (chip `staff-request`).
- Abas, na URL como `?estado=`: Pendentes (com o número) e Decididos. O item do menu mostra quantos
  esperam.
- Recusar pede motivo de ao menos 10 caracteres. O capitão o lê.
- Aprovar o encerramento fecha o projeto e encerra as candidaturas abertas sem decisão. Cada pessoa
  é avisada.
- O capitão é avisado da decisão (`request-decided`). Ver [`notificacoes-e-ajuda.md`](./notificacoes-e-ajuda.md).
- A contestação da validação entrará na fila quando tiver tela. A regra `contestation_days` existe
  desligada.

### Canal de denúncias (Decidido em 04/12, ainda não implementado)

- Quem vê: um grupo pequeno designado da staff, de duas ou três pessoas. O capitão nunca vê.
- A primeira resposta ("recebemos e estamos olhando") sai em até 3 dias. A decisão final não tem prazo
  fixo.
- A denúncia é anônima para a pessoa denunciada. A staff sabe quem denunciou. A denúncia precisa de
  provas.
- A pessoa denunciada recebe a decisão, os fatos e a chance de recorrer. Não recebe prova que
  identifique quem denunciou.
- Quem denunciou recebe o status e se houve medida ou não, sem o detalhe da medida.

O que existe hoje, e não é esse canal:

- Remoção manual pela staff de publicação e comentário do Feed, com motivo (`feed.md`). Parte da staff,
  não de uma denúncia.
- O Showcase manda o que escapa do aviso "para denúncia ou para a staff", mas não tem botão nem fila
  (`showcase.md`, M1, proposta).

## Rotas e ações

| Rota | Tela | Arquivo |
| --- | --- | --- |
| `/admin/squads/requests` | Pedidos. Aceita `?estado=decididos` | `panel-admin/features/squads/squads/requests/pages/index.tsx` |
| `/admin/squads/:squad` | Squad, onde a staff aloca o capitão | `panel-admin/features/squads/squads/pages/show.tsx` |
| `/admin/squads/rules` | Regras dos squads, onde mora o prazo da staff | `panel-admin/features/squads/rules` |

| Ação mockada | Função | Quem | Checagens (na ação) |
| --- | --- | --- | --- |
| `panel-app.squads.projects.end-requests.store` | `requestProjectEnd` | Capitão | É o capitão do squad; sem pedido aberto e fora da espera após recusa; motivo de 10 ou mais caracteres; escolhe se o repositório é arquivado |
| `panel-admin.squads.projects.end-requests.update` | `decideProjectEnd` | Staff | Só a staff; pedido pendente; projeto ativo; motivo de 10 ou mais caracteres para recusar |
| `panel-app.squads.projects.extensions.store` | `extendProject` | Capitão | É o capitão; de 1 a 4 semanas; motivo de 10 ou mais caracteres; a terceira vira pedido |
| `panel-admin.squads.projects.extensions.update` | `decideProjectExtension` | Staff | Só a staff; pedido pendente; projeto ativo; motivo de 10 ou mais caracteres para recusar |
| `panel-admin.squads.captain.update` | `changeCaptain` | Staff | Só a staff; convida a pessoa (com motivo), o que resolve "Alocar capitão" |

As ações do `panel-admin` exigem a sessão de admin da staff, e a API confere que o primeiro parâmetro
(`actorId`) é o usuário logado. O canal de denúncias não tem ação mockada.

## Quem vê o quê

| | Visitante | Membro | Capitão | Staff |
| --- | --- | --- | --- | --- |
| Fila de Pedidos | Não | Não | Não | Sim, todos |
| Pedido de encerramento ou extensão | Não | Não | Só os do projeto que ele conduz | Sim |
| Convite de capitão | Não | Só o dele | Só o dele | Sim |
| Motivo da recusa de um pedido | Não | Não | Sim, nos pedidos dele | Sim |
| Denúncia (decidido) | Não | Quem denunciou vê o status e se houve medida | Nunca | Só o grupo designado |
| Quem denunciou (decidido) | Não | Não | Não | Sim, o grupo designado |

## Estados e erros esperados

| Situação | O que acontece |
| --- | --- |
| Nenhum pedido pendente | "Nenhum pedido esperando a staff." |
| Nenhum pedido decidido | "Nenhum pedido decidido ainda." |
| Pedido já decidido | "Este pedido já foi decidido." |
| Projeto não ativo | "O projeto não está ativo." |
| Recusa curta | "Diga ao capitão o motivo da recusa, com ao menos 10 caracteres." |
| Alguém sem ser staff decide | "Só a staff faz isso." |
| Pedido vencido | A linha mostra "Venceu em [data]" em aviso. Continua pendente |
| Capitão pede o encerramento fora do que cabe | A mensagem do bloqueio (pedido aberto ou espera depois de recusa) |
| Capitão faz a terceira extensão | O pedido vai à fila e a tela diz que depende da staff |

Um botão que dispara ação fica desabilitado enquanto ela roda.

## Eventos de métrica

Pedidos grava estes eventos, de `src/mocks/analytics.ts`. Nenhum deles está no `PRODUCT_METRICS.md`.

| Evento | Quando dispara |
| --- | --- |
| `squad_project_end_requested` | O capitão pede o encerramento |
| `squad_project_end_approved` | A staff aprova o encerramento |
| `squad_project_end_refused` | A staff recusa o encerramento |
| `squad_project_closed` | O projeto fecha, com `by: request` ou `by: staff` |
| `squad_project_extended` | O capitão estende o prazo, com `staff` dizendo se foi à fila |
| `squad_project_extension_decided` | A staff decide uma extensão, com a decisão |
| `squad_captain_invited` | A staff convida alguém para capitão |

O canal de denúncias não tem evento. O `showcase.md` propõe `showcase_report_created` e
`showcase_moderation_applied`, que não existem no código.

## Ações de debug

| Página | Ações |
| --- | --- |
| Pedidos | Capitão pede o encerramento (vencido há 2 dias); pedidos em todos os projetos ativos; preencher motivo da recusa; recusa curta (erro esperado); capitão pede a terceira extensão; convidado recusa ser capitão do Bot do Discord; esvaziar os pedidos |

## Ainda não implementado

- **Canal de denúncias.** Botões, telas, ações, modelo e recorte têm código parcial. Falta integrar e
  comprovar grupo designado, permissões, avisos, decisão e recurso. Pendente do MVP.
- **Revisão do projeto do capitão.** Rascunho, checklist e prazo de 3 dias têm código parcial nas
  páginas de projeto e Pedidos; ainda pendentes de integração e verificação para o MVP.
- **Alerta de pedido sem resposta.** Decidido em 04/12 para a revisão do projeto: destaque na fila, com
  alerta. Hoje todo pedido vencido só mostra "Venceu em".
- **Encerrar o projeto pela conferência da staff.** Código parcial remove a espera de 7 dias e
  registra critérios conferidos. Verificar pedido, devolução e encerramento direto; nenhum deles pode
  dispensar a conclusão do projeto.
- **Contestação na fila.** Entra quando tiver tela.

## Em aberto

Do time, sem decisão:

- **Quem entra no grupo designado**, como a pessoa é escolhida e se muda. O time disse "2 ou 3".
- **Onde a denúncia aparece.** Se numa aba de Pedidos ou numa tela à parte. O time decidiu quem vê,
  mas não onde.
- **Como se denuncia**: o motivo, o que conta como prova, o tamanho do texto e o que se denuncia
  (conteúdo, pessoa ou os dois). O `showcase.md` propõe cinco motivos para o Showcase, sem aprovação.
- **Recurso.** Falta dizer quem analisa o recurso da pessoa denunciada e em quanto tempo.
- **"Ainda com dúvida?".** Ideia da Dandan de 04/12, não é regra: a central de ajuda terminaria
  mandando para a fila de Pedidos. Hoje o membro não tem como mandar pergunta à fila. Ver
  [`notificacoes-e-ajuda.md`](./notificacoes-e-ajuda.md).
- **Prazo de 3 dias das denúncias.** Se é a mesma regra "Prazo da staff" de Pedidos ou outra.
- **Sem resposta no prazo da revisão do projeto.** A regra diz que o pedido fica em destaque, e o
  capitão fica sem saber o que esperar.
- **O projeto descartado.** O estado "descartado" contradiz "o projeto só encerra concluído". Falta a
  Dandan confirmar (`squads.md`).
- **Moderação além do Feed.** O código só tem remoção manual do Feed. Showcase e Fórum não têm.

Do código:

- **A fila mistura só pedidos de squad.** O nome "Pedidos" fica no menu de Squads. Um tipo que não é
  de squad não tem lugar claro.
- **O prazo vencido não muda nada** além do aviso na linha.
- **Os eventos acima não estão no `PRODUCT_METRICS.md`.**
