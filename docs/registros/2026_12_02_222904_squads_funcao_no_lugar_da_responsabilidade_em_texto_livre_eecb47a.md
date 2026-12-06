---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: eecb47a247cb26b7bbe8aff36158fd5ebdaa301b
data_autoria: 2026-12-02T22:29:04-03:00
---

# Função no lugar da responsabilidade em texto livre

## O que mudou

Reconstrução do commit [eecb47a](https://github.com/he4rt/hub-design/commit/eecb47a247cb26b7bbe8aff36158fd5ebdaa301b).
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
index 3678a11..25c9b59 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -80,7 +80,6 @@ papéis, projeto com objetivo e critérios, e a entrada em duas camadas. Ficam f
 | Definir perguntas e lugares do projeto | | do próprio squad | | sim |
 | Anotar, aceitar e recusar candidaturas | | do próprio squad | | sim |
 | Aceitar ou devolver entregas | | do próprio squad | | sim |
-| Editar responsabilidades dos membros (sem tela desde 03/12, quando a aba Membros foi removida) | | | | |
 | Sair do squad | sim | trocando o capitão antes | | |
 | Criar projeto | | do próprio squad | sim | sim |
 | Criar squad, alocar capitão | | | sim | sim |
@@ -625,7 +624,7 @@ o prefixo `/app/squads/` com `{squad}`.
 | `PATCH /app/squads/{squad}/applications/{application}` | `panel-app.squads.applications.update` | `acceptApplication`, `declineApplication` | Capitão, super admin | `pending`; aceitar exige lugar livre; recusar exige `reason` e `nextSteps` com pelo menos 30 caracteres cada e aprovados pela moderação |
 | `PATCH /app/squads/{squad}/projects/{project}` | `panel-app.squads.projects.update` | `updateProjectSettings`, `endProject` | Capitão, staff | Lugares por função, até 8 pessoas, nenhuma função abaixo de quem ocupa ou tem lugar reservado; encerrar exige projeto `active` |
 | `PATCH /app/squads/{squad}/deliveries/{delivery}` | `panel-app.squads.deliveries.update` | `acceptDelivery`, `returnDelivery` | Capitão, super admin | `pending` (o que o merge do capitão não aceitou sozinho); aceitar exige ao menos um crédito com `part` preenchido, `context` e PR com merge; a entrega só do capitão é recusada (aceita no GitHub, pela aprovação de outra pessoa do time) |
-| ~~`PATCH /app/squads/{squad}/members/{membership}`~~ | ~~`panel-app.squads.members.update`~~ | (removida) | | Removida em 03/12 com a aba Membros; as responsabilidades já gravadas continuam no modelo |
+| ~~`PATCH /app/squads/{squad}/members/{membership}`~~ | ~~`panel-app.squads.members.update`~~ | (removida) | | Removida em 03/12 com a aba Membros. A responsabilidade em texto livre saiu do modelo: a função diz o que a pessoa faz, e as entregas, o que ela fez. Os textos já gravados foram para o histórico, no "Entrou no squad" de cada pessoa |
 | `POST /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.store` | `leaveSquad` | O próprio membro | Participação ativa, sem aviso dado; o capitão usa o aviso dele. Sai 3 dias depois, quando o lugar fica livre |
 | `DELETE /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.destroy` | `cancelLeaveSquad` | O próprio membro | Aviso dado e ainda dentro dos 3 dias |
 | `POST /admin/squads` | `panel-admin.squads.store` | `createSquad` | Staff | Nome e slug únicos |
````
