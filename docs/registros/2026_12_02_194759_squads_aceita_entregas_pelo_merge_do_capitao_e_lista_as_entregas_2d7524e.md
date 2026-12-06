---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: 2d7524ec38388b4c31bc037f6414cbe671a3c5c9
data_autoria: 2026-12-02T19:47:59-03:00
---

# Aceita entregas pelo merge do capitão e lista as entregas

## O que mudou

Reconstrução do commit [2d7524e](https://github.com/he4rt/hub-design/commit/2d7524ec38388b4c31bc037f6414cbe671a3c5c9).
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
index c10102a..8771fe7 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -17,8 +17,8 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
 - Para entrar num squad são duas camadas: o **teste de entrada** (um PR merged num repositório da
   He4rt, revisado por qualquer pessoa da staff) e a **candidatura**, que o capitão aceita ou recusa
   sempre com retorno.
-- O capitão aceita entregas contra os critérios de aceite e registra quem fez o quê. Esse registro é
-  o contexto que o validador lê.
+- O capitão aceita entregas contra os critérios de aceite e registra quem fez o quê. O validador lê o PR
+  e o pedido de validação do membro; o capitão não escreve um contexto à parte.
 - O projeto é criado pela staff ou pelo capitão do próprio squad (ADR-0003), e a staff aloca o capitão. O super admin pode tudo, e cada ação dele sobre pessoas
   entra no log do squad com autor e motivo.
 - O log é público na página do squad: cada nome com perfil publicado leva ao perfil, e o visitante vê
@@ -52,7 +52,8 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
   `PRODUCT_METRICS.md`.
 - O motivo e o "o que fortalecer" da recusa têm pelo menos 30 caracteres cada, para não virarem
   "boa sorte".
-- Uma entrega creditada só ao capitão é aceita pelo super admin, não pelo próprio capitão.
+- O PR do próprio capitão é aprovado no GitHub por outra pessoa do time, escolhida pelo rodízio de
+  revisores do time do squad. Quem aprovou é quem aceita a entrega; o super admin não entra no fluxo.
 
 ### Mudanças no `PRODUCT.md`
 
@@ -121,27 +122,37 @@ uma **vacancy**.
 | `pull_request.closed` com `merged: true` (mesmo PR) | Teste fica `approved`; o membro pode se candidatar |
 | `pull_request.closed` sem merge (mesmo PR) | Teste fica `closed`; o membro vê os comentários no GitHub e pode abrir outro |
 | `projects_v2_item.created` / `edited` | Atualiza a cópia do board |
-| `projects_v2_item.edited` para Status "Feito" | Cria entrega pendente (ver Entregas) |
+| `pull_request.closed` com `merged: true` (repositório do squad) | A tarefa ligada ("Fecha #N") vai para "Feito" e nasce a entrega; o merge do capitão aceita (ver Entregas) |
+| `pull_request_review.submitted` com `approved` | Quem aprovou entra no crédito com "Revisão do PR" |
+| `projects_v2_item.edited` para Status "Feito" | Só atualiza a cópia do board; sem PR com merge, não há entrega |
 | `organization.member_added` / `membership.added` | Convite aceito; candidatura passa a membro ativo, evento `squad_joined` |
 | `membership.removed` sem ação no Hub | Divergência listada em Integração GitHub |
 
 ### Template do repositório e board modelo
 
 - `he4rt/template-squad`: README com objetivo, critérios e a seção "Quem fez", template de PR,
-  `CONTRIBUTING`, licença e CI básico.
+  `CONTRIBUTING`, licença, CI básico e a checagem "Quem fez o quê".
 - O template de PR ([`docs/templates/pull_request_template.md`](templates/pull_request_template.md))
-  tem a seção "Quem fez o quê": quem abre o PR declara cada pessoa incluída, com uma linha
-  `- @usuario: o que fez`. Entram o autor, os co-autores dos commits e quem revisou.
-- A tarefa não técnica não tem PR. O template de issue dela
-  ([`docs/templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md`](templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md))
-  tem a mesma seção, preenchida por quem fez antes de mover a tarefa para "Feito".
+  tem a seção "Quem fez o quê", que o Hub lê: quem abre o PR declara a si e aos co-autores dos
+  commits, com uma linha `- @usuario: o que fez`. Revisores não entram: o Hub credita quem aprovou com
+  "Revisão do PR".
+- Checagem "Quem fez o quê" ([`docs/templates/workflows/quem-fez-o-que.yml`](templates/workflows/quem-fez-o-que.yml)):
+  uma GitHub Action que falha no PR quando falta a seção, quando ela não tem nenhuma linha
+  `- @usuario: o que fez` ou quando falta a parte do autor ou de um co-autor dos commits. Ela avisa
+  antes do merge, para a entrega não nascer pendente. O co-autor é reconhecido como o Hub reconhece:
+  pelo e-mail do `Co-authored-by` ligado a uma conta do GitHub.
+- Proteção da `main`: só o time de capitães faz merge, e todo PR precisa da aprovação de alguém que
+  não é o autor. O App liga o rodízio de revisores no time do squad ao criá-lo, e o GitHub avisa a
+  pessoa escolhida.
+- Por enquanto só trabalho com PR vira entrega. Trabalho sem PR (Figma, facilitação, documentação fora
+  do repositório) fica para uma etapa futura.
 - Board modelo da organização, copiado com `copyProjectV2` e ligado com `linkProjectV2ToRepository`
   e `linkProjectV2ToTeam`:
 
 | Campo | Valores | Uso no Hub |
 | --- | --- | --- |
 | Status | Backlog, Pronto, Em andamento, Em revisão, Feito | "Feito" cria entrega pendente |
-| Tipo | Técnica, Não técnica | Técnica exige PR merged; não técnica (documentação, design, facilitação) não |
+| Tipo | Técnica, Não técnica | Só informativo por enquanto; toda entrega exige PR com merge |
 | Critério | Critérios de aceite do projeto | Liga a entrega ao critério que ela cumpre |
 | Responsáveis | assignees | Pré-preenche o crédito |
 
@@ -191,18 +202,37 @@ uma **vacancy**.
 
 ### Entregas
 
-1. Um item chega em "Feito" no board. Se é técnico, precisa de pelo menos um PR merged ligado.
-2. O Hub cria uma entrega `pending` com o crédito pré-preenchido: autor do PR, `Co-authored-by` dos
-   commits, revisores e assignees, e o critério de aceite do item. A parte de cada pessoa vem do que
-   foi declarado em "Quem fez o quê", no PR ou, na tarefa não técnica, na issue. Quem não foi declarado
-   chega com a parte em branco.
-3. O capitão confere o critério e o que cada pessoa fez, edita se precisar e registra se foi
-   individual, em dupla ou em grupo. Aceita ou devolve com motivo.
+1. O PR ligado à tarefa ("Fecha #N") recebe merge na `main`. A tarefa vai para "Feito" e nasce a
+   entrega, com o crédito: autor do PR, `Co-authored-by` dos commits e quem aprovou. A parte de cada
+   pessoa vem de "Quem fez o quê"; quem aprovou sem parte declarada recebe "Revisão do PR".
+   A colaboração (individual, em dupla, em grupo) vem de quantas pessoas escreveram o PR (autor e
+   co-autores); quem só revisou é creditado, mas não muda a colaboração.
+2. **O merge do capitão é o aceite.** Se todos no crédito têm parte, a entrega já nasce aceita, com o
+   capitão como quem aceitou. No PR do próprio capitão, quem aceita é a pessoa do time que aprovou.
+3. Fica `pending` para o capitão no Hub quando falta a parte de alguém, quando o merge não foi do
+   capitão ou quando o PR do capitão não teve aprovação. Ele completa o que falta e aceita ou
+   devolve com motivo. A entrega só do capitão não é
+   aceita no Hub: precisa da aprovação no PR.
 4. A entrega aceita entra no log do squad e no histórico de cada creditado, chega privada ao perfil
    e dispara `delivery_accepted`.
 5. O App abre um PR que atualiza a seção "Quem fez" do README. O mesmo dado alimenta a divulgação.
 6. Entrega devolvida volta a `pending` quando o item muda de novo no board. Nada é apagado.
 
+### Indicação do capitão para validação (decidida em 02/12, sem tela)
+
+- O capitão indica alguém do squad para validação numa competência: a área (Front-end, Back-end,
+  Mobile) e os focos que a validação já usa. A indicação é um pedido feito pelo capitão, na mesma fila
+  do validador, a partir de uma entrega aceita da pessoa.
+- Na indicação, o validador marca o resultado: "confirma a competência" ou "ainda não".
+  - Confirma: o retorno vai ao capitão, e a pessoa recebe o aviso da indicação junto com a validação.
+  - Ainda não: o retorno fica só com o capitão, em particular, fora de qualquer perfil. A pessoa
+    nunca sabe que foi indicada, e o capitão usa o retorno para orientá-la no squad.
+- O capitão não aceita nem recusa: ele lê o retorno numa tela própria.
+- O membro continua podendo pedir a própria validação, como hoje. É o pedido voluntário, sem
+  resultado de "confirma".
+- Falta ajustar o PRODUCT.md, que diz que a validação "não é indicação": lá o sentido é indicação
+  de contratação.
+
 ### Encerrar projeto e squad inativo
 
 1. O capitão, o admin ou o super admin encerra o projeto. O log ganha "Projeto encerrado".
@@ -434,7 +464,11 @@ type BoardItem = {
   kind: 'technical' | 'non-technical'
   criterionId: string | null
   assigneeIds: string[]
-  pullRequests: { number: number; url: string; merged: boolean }[]
+  pullRequests: {
+    number: number; url: string; merged: boolean
+    authorId: string; coAuthorIds: string[]; reviewerIds: string[] // reviewers: approvals only
+    declaredParts: { userId: string; part: string }[] // "Quem fez o quê"
+  }[]
   updatedAt: string
 }
 
@@ -568,7 +602,7 @@ o prefixo `/app/squads/` com `{squad}`.
 | `PUT /app/squads/{squad}/applications/{application}/notes` | `panel-app.squads.applications.notes.update` | `saveApplicationNotes` | Capitão, super admin | Candidatura do squad; moderação aprova o texto |
 | `PATCH /app/squads/{squad}/applications/{application}` | `panel-app.squads.applications.update` | `acceptApplication`, `declineApplication` | Capitão, super admin | `pending`; aceitar exige lugar livre; recusar exige `reason` e `nextSteps` com pelo menos 30 caracteres cada e aprovados pela moderação |
 | `PATCH /app/squads/{squad}/projects/{project}` | `panel-app.squads.projects.update` | `updateProjectSettings`, `endProject` | Capitão, staff | Lugares não abaixo dos membros ativos; encerrar exige projeto `active` |
-| `PATCH /app/squads/{squad}/deliveries/{delivery}` | `panel-app.squads.deliveries.update` | `acceptDelivery`, `returnDelivery` | Capitão, super admin | `pending`; aceitar exige ao menos um crédito com `part` preenchido e `context`; técnica exige PR merged; capitão não aceita sozinho uma entrega creditada só a ele (vai ao super admin) |
+| `PATCH /app/squads/{squad}/deliveries/{delivery}` | `panel-app.squads.deliveries.update` | `acceptDelivery`, `returnDelivery` | Capitão, super admin | `pending` (o que o merge do capitão não aceitou sozinho); aceitar exige ao menos um crédito com `part` preenchido, `context` e PR com merge; a entrega só do capitão é recusada (aceita no GitHub, pela aprovação de outra pessoa do time) |
 | `PATCH /app/squads/{squad}/members/{membership}` | `panel-app.squads.members.update` | `updateResponsibilities` | Capitão, super admin | Participação ativa |
 | `DELETE /app/squads/{squad}/members/{membership}` | `panel-app.squads.members.destroy` | `leaveSquad` | O próprio membro | Participação ativa; capitão precisa ser trocado antes |
 | `POST /admin/squads` | `panel-admin.squads.store` | `createSquad` | Staff | Nome e slug únicos |
@@ -693,19 +727,30 @@ Funcionalidade: Candidatura ao squad
 
 Funcionalidade: Entregas
 
-  Cenário: Item em Feito vira entrega pendente com crédito pré-preenchido
-    Dado que o PR #34 de "Ana", com "Co-authored-by: Rafael", foi merged e está ligado à issue #12
-    Quando a issue #12 vai para "Feito" no board
-    Então o capitão vê a entrega pendente "Frete por CEP" com crédito para "Ana" e "Rafael"
+  Cenário: O merge do capitão aceita a entrega
+    Dado que o PR #34 de "Ana" fecha a issue #12 e declara "@ana-souza: cálculo e testes"
+    Quando o capitão "Rafael" faz o merge na main
+    Então a issue #12 vai para "Feito"
+    E a entrega "Frete por CEP" já nasce aceita, com "Rafael" como quem aceitou
+
+  Cenário: Falta a parte de alguém
+    Dado que o PR #35 de "Ana", com "Co-authored-by: Júlia", não declara a parte de "Júlia"
+    Quando o capitão faz o merge
+    Então o capitão vê a entrega pendente com a parte de "Júlia" em branco
+
+  Cenário: PR do capitão aprovado pelo time
+    Dado que o PR #36 é do capitão "Rafael" e foi aprovado por "Ana"
+    Quando "Rafael" faz o merge
+    Então a entrega nasce aceita, com crédito para "Rafael" e "Ana" como quem aceitou
 
   Cenário: Capitão aceita registrando quem fez o quê
-    Quando o capitão aceita a entrega com "Ana: cálculo e testes", "Rafael: pareamento" e o contexto
+    Quando o capitão aceita a entrega com "Ana: cálculo e testes", "Rafael: pareamento"
     Então a entrega entra no log do squad e no histórico de "Ana" e de "Rafael"
     E o App abre um PR atualizando "Quem fez" no README
     E o evento "delivery_accepted" é registrado
 
-  Cenário: Entrega técnica sem PR merged
-    Dado que um item técnico foi para "Feito" sem PR merged
+  Cenário: Tarefa sem PR com merge
+    Dado que uma tarefa foi para "Feito" sem PR com merge
     Então nenhuma entrega pendente é criada
 
   Cenário: Webhook perdido
````
