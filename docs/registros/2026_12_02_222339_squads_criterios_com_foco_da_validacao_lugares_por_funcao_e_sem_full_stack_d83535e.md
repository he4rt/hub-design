---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: d83535e7ad3fd5fd7bc11b4cab434f9a82a7ec6c
data_autoria: 2026-12-02T22:23:39-03:00
---

# Critérios com foco da validação, lugares por função e sem Full-stack

## O que mudou

Reconstrução do commit [d83535e](https://github.com/he4rt/hub-design/commit/d83535e7ad3fd5fd7bc11b4cab434f9a82a7ec6c).
O diff original abaixo preserva integralmente as inclusões, remoções, limites, exemplos e notas das specs desta orb nesse commit.
O timestamp do nome é a data de autoria do Git (`%aI`/`%ad`) convertida para Brasília (`America/Sao_Paulo`), não a data desta reconstrução nem a do merge.

## Por quê

Preservar a sequência verificável da documentação anterior ao modelo de registros.
O título reproduz a mensagem original; este registro não atribui nova aprovação a uma regra histórica.
Regras substituídas ou hipóteses do diff são histórico, não contrato atual. O estado vigente está nas specs.

## Specs atualizadas

- `docs/squads.md`

## Alteração original preservada

````diff
diff --git a/docs/squads.md b/docs/squads.md
index 03403c9..3678a11 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -80,7 +80,7 @@ papéis, projeto com objetivo e critérios, e a entrada em duas camadas. Ficam f
 | Definir perguntas e lugares do projeto | | do próprio squad | | sim |
 | Anotar, aceitar e recusar candidaturas | | do próprio squad | | sim |
 | Aceitar ou devolver entregas | | do próprio squad | | sim |
-| Editar responsabilidades dos membros | | do próprio squad | | sim |
+| Editar responsabilidades dos membros (sem tela desde 03/12, quando a aba Membros foi removida) | | | | |
 | Sair do squad | sim | trocando o capitão antes | | |
 | Criar projeto | | do próprio squad | sim | sim |
 | Criar squad, alocar capitão | | | sim | sim |
@@ -286,7 +286,14 @@ portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num luga
 - **Piso da staff:** teste de entrada aprovado, GitHub vinculado e código de conduta aceito. É o mesmo em
   todo squad, eliminatório e conferido pelo Hub. O capitão vê e nunca muda.
 - **Critérios do capitão:** até 5 por função. A pessoa é apta com metade deles; nenhum é obrigatório.
+  Um critério descreve algo que dá para ver num PR ou repositório; não vale anos de experiência,
+  formação, empresa ou traço pessoal. A tela de novo projeto mostra esse guia (decidido em 03/12). Cada
+  critério leva um foco da validação da área da função (`src/lib/feedback-topics.ts`, os mesmos focos
+  do pedido de validação), para o capitão e o validador falarem das mesmas competências (decidido em
+  03/12). Critérios de antes disso ficam sem foco.
 - A pessoa se candidata a uma função principal e, se quiser, a uma segunda opção.
+- As funções são Front-end, Back-end e Mobile, as mesmas áreas da validação. Não há função Full-stack:
+  quem faz as duas escolhe uma como principal e a outra como segunda opção (decidido em 03/12).
 - A janela de candidaturas fecha sozinha com 3 candidaturas por lugar livre, até 15 por projeto.
 - Reabrir (decidido em 02/12): com a janela fechada, o capitão abre outra, com nova data, só quando há
   lugar livre e ninguém na lista de espera. Primeiro se esvazia a lista; quem entra apta e sem lugar na
@@ -308,8 +315,8 @@ portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num luga
 Estado no protótipo (02/12): a candidatura ganhou `waitlisted` (com `waitlistedAt`) e `offered` (com
 `offeredAt`). Sem lugar livre, o capitão põe a candidatura na lista; quando um lugar abre, oferece à
 primeira da fila, e a pessoa confirma em 3 dias ou volta ao fim da lista. O lugar oferecido conta como
-reservado. Ainda faltam a indicação automática do Hub com os 2 dias do capitão, a segunda opção, o
-Full-stack no lugar de Front-end e a trava dos critérios.
+reservado. Ainda faltam a indicação automática do Hub com os 2 dias do capitão, a segunda opção e a
+trava dos critérios.
 
 - Uma oferta por pessoa. Pela função principal só se ela atende aos critérios dela; senão, pela segunda
   opção.
@@ -318,8 +325,6 @@ Full-stack no lugar de Front-end e a trava dos critérios.
 - Quem desiste de um lugar reservado libera o lugar para a próxima da lista, que tem 3 dias cheios.
 - Vários lugares abertos ao mesmo tempo: as ofertas saem juntas, um lugar reservado para cada, para
   ninguém perder o lugar para alguém mais rápido.
-- Com a lista de Front-end vazia, uma pessoa Full-stack pode ocupar o lugar se atende aos critérios
-  dele; ao confirmar, a função dela passa a ser a do lugar.
 - Os critérios de uma função ficam travados enquanto há oferta dela em andamento.
 - O capitão ajusta os lugares, nunca abaixo dos ocupados e reservados.
 - Convite do GitHub: um reenvio só. A pessoa pode avisar que não vai, e o capitão pode liberar o lugar
@@ -561,9 +566,9 @@ junto. A URL do squad não muda depois de publicada.
 | --- | --- | --- | --- |
 | Candidaturas | `/app/squads/:squad/applications` | `.../squads/squads/applications/pages/index.tsx` | Lista por projeto; painel com evidências, perfil, PR do teste; retorno único com Aceitar, Lista de espera e Recusar |
 | Novo projeto | `/app/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Só sem projeto ativo: objetivo, critérios, lugares por função (até 8 pessoas), até 5 critérios por função, prazo das candidaturas e repositório |
-| Perguntas e lugares | `/app/squads/:squad/projects/:project/edit` | `.../squads/squads/projects/pages/edit.tsx` | Perguntas da candidatura, lugares, encerrar projeto |
+| Formulário de candidatura (antes "Perguntas e lugares") | `/app/squads/:squad/projects/:project/edit` | `.../squads/squads/projects/pages/edit.tsx` | Lugares por função (até 8 pessoas com o capitão; nenhuma função abaixo de quem já ocupa ou tem lugar reservado), perguntas opcionais, encerrar projeto |
 | Entregas para aceitar | `/app/squads/:squad/deliveries` | `.../squads/squads/deliveries/pages/index.tsx` | Pendentes, com critério, crédito pré-preenchido e evidências; Aceitar e Devolver |
-| Membros | `/app/squads/:squad/members` | `.../squads/squads/members/pages/index.tsx` | Responsabilidades de cada um |
+| ~~Membros~~ | `/app/squads/:squad/members` | (removida) | Aba removida em 03/12: repetia a lista Pessoas da Visão geral. A URL redireciona para `/app/squads/:squad`; o botão Formulário de candidatura foi para o card do projeto, na coluna da direita de Meu squad |
 
 ### Administração (panel-admin)
 
@@ -602,7 +607,7 @@ o prefixo `/app/squads/` com `{squad}`.
 | `GET /app/squads/{squad}/projects/{project}/applications/create` | `panel-app.squads.projects.applications.create` |
 | `GET /app/squads/{squad}/projects/{project}/edit` | `panel-app.squads.projects.edit` |
 | `GET /app/squads/{squad}/deliveries` | `panel-app.squads.deliveries.index` |
-| `GET /app/squads/{squad}/members` | `panel-app.squads.members.index` |
+| `GET /app/squads/{squad}/members` | Redireciona para `panel-app.squads.show` (aba Membros removida em 03/12) |
 | `GET /admin/squads` | `panel-admin.squads.index` |
 | `GET /admin/squads/create` | `panel-admin.squads.create` |
 | `GET /admin/squads/{squad}` | `panel-admin.squads.show` |
@@ -618,9 +623,9 @@ o prefixo `/app/squads/` com `{squad}`.
 | `DELETE /app/squads/applications/{application}` | `panel-app.squads.applications.destroy` | `withdrawApplication` | Autor | Candidatura `pending` |
 | `PUT /app/squads/{squad}/applications/{application}/notes` | `panel-app.squads.applications.notes.update` | `saveApplicationNotes` | Capitão, super admin | Candidatura do squad; moderação aprova o texto |
 | `PATCH /app/squads/{squad}/applications/{application}` | `panel-app.squads.applications.update` | `acceptApplication`, `declineApplication` | Capitão, super admin | `pending`; aceitar exige lugar livre; recusar exige `reason` e `nextSteps` com pelo menos 30 caracteres cada e aprovados pela moderação |
-| `PATCH /app/squads/{squad}/projects/{project}` | `panel-app.squads.projects.update` | `updateProjectSettings`, `endProject` | Capitão, staff | Lugares não abaixo dos membros ativos; encerrar exige projeto `active` |
+| `PATCH /app/squads/{squad}/projects/{project}` | `panel-app.squads.projects.update` | `updateProjectSettings`, `endProject` | Capitão, staff | Lugares por função, até 8 pessoas, nenhuma função abaixo de quem ocupa ou tem lugar reservado; encerrar exige projeto `active` |
 | `PATCH /app/squads/{squad}/deliveries/{delivery}` | `panel-app.squads.deliveries.update` | `acceptDelivery`, `returnDelivery` | Capitão, super admin | `pending` (o que o merge do capitão não aceitou sozinho); aceitar exige ao menos um crédito com `part` preenchido, `context` e PR com merge; a entrega só do capitão é recusada (aceita no GitHub, pela aprovação de outra pessoa do time) |
-| `PATCH /app/squads/{squad}/members/{membership}` | `panel-app.squads.members.update` | `updateResponsibilities` | Capitão, super admin | Participação ativa |
+| ~~`PATCH /app/squads/{squad}/members/{membership}`~~ | ~~`panel-app.squads.members.update`~~ | (removida) | | Removida em 03/12 com a aba Membros; as responsabilidades já gravadas continuam no modelo |
 | `POST /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.store` | `leaveSquad` | O próprio membro | Participação ativa, sem aviso dado; o capitão usa o aviso dele. Sai 3 dias depois, quando o lugar fica livre |
 | `DELETE /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.destroy` | `cancelLeaveSquad` | O próprio membro | Aviso dado e ainda dentro dos 3 dias |
 | `POST /admin/squads` | `panel-admin.squads.store` | `createSquad` | Staff | Nome e slug únicos |
````
