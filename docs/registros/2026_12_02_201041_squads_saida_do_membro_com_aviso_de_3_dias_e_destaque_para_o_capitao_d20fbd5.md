---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: d20fbd556df1a005acd28063649767180d0ee79c
data_autoria: 2026-12-02T20:10:41-03:00
---

# Saída do membro com aviso de 3 dias e destaque para o capitão

## O que mudou

Reconstrução do commit [d20fbd5](https://github.com/he4rt/hub-design/commit/d20fbd556df1a005acd28063649767180d0ee79c).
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
index 8771fe7..8e0d248 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -47,7 +47,12 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
 - **Staff** é quem acessa o painel admin: os papéis `admin` e `super-admin`. Hoje `User.role` só tem
   `admin` e `member`; o papel `super-admin` é novo.
 - ~~Um membro pode estar em mais de um squad ao mesmo tempo.~~ Substituída: o membro está em um squad por vez e troca por transferência (ver "Regras aprovadas das POCs").
-- O membro pode sair do squad sozinho. Tirar alguém do squad é só do super admin; o capitão não tira.
+- O membro pode sair do squad sozinho, com aviso (decidido em 02/12): ele avisa que quer sair e tem
+  3 dias para repensar e cancelar. Durante o aviso, continua no squad e com acesso ao repositório.
+  Depois dos 3 dias, sai, e o lugar fica livre. Tirar alguém do squad é só do super admin; o capitão
+  não tira.
+- O membro vê todo o histórico do squad: entradas, saídas, projetos, entregas, revisões creditadas e
+  troca de capitão (decidido em 02/12).
 - O teste de entrada vale para sempre e para qualquer squad, como o XP "uma vez" do
   `PRODUCT_METRICS.md`.
 - O motivo e o "o que fortalecer" da recusa têm pelo menos 30 caracteres cada, para não virarem
@@ -604,7 +609,8 @@ o prefixo `/app/squads/` com `{squad}`.
 | `PATCH /app/squads/{squad}/projects/{project}` | `panel-app.squads.projects.update` | `updateProjectSettings`, `endProject` | Capitão, staff | Lugares não abaixo dos membros ativos; encerrar exige projeto `active` |
 | `PATCH /app/squads/{squad}/deliveries/{delivery}` | `panel-app.squads.deliveries.update` | `acceptDelivery`, `returnDelivery` | Capitão, super admin | `pending` (o que o merge do capitão não aceitou sozinho); aceitar exige ao menos um crédito com `part` preenchido, `context` e PR com merge; a entrega só do capitão é recusada (aceita no GitHub, pela aprovação de outra pessoa do time) |
 | `PATCH /app/squads/{squad}/members/{membership}` | `panel-app.squads.members.update` | `updateResponsibilities` | Capitão, super admin | Participação ativa |
-| `DELETE /app/squads/{squad}/members/{membership}` | `panel-app.squads.members.destroy` | `leaveSquad` | O próprio membro | Participação ativa; capitão precisa ser trocado antes |
+| `POST /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.store` | `leaveSquad` | O próprio membro | Participação ativa, sem aviso dado; o capitão usa o aviso dele. Sai 3 dias depois, quando o lugar fica livre |
+| `DELETE /app/squads/{squad}/member-exit` | `panel-app.squads.member-exit.destroy` | `cancelLeaveSquad` | O próprio membro | Aviso dado e ainda dentro dos 3 dias |
 | `POST /admin/squads` | `panel-admin.squads.store` | `createSquad` | Staff | Nome e slug únicos |
 | `POST /admin/squads/{squad}/projects` | `panel-admin.squads.projects.store` | `createProject` | Staff | Squad sem projeto ativo; objetivo, ao menos um critério de aceite e um de avaliação; capitão com GitHub vinculado; repositório inexistente (criar) ou da organização (vincular) |
 | `POST /app/squads/{squad}/projects` | `panel-app.squads.projects.store` | `createSquadProject` | Capitão do squad | Os mesmos campos do admin; ao menos um lugar, até 8 pessoas com o capitão; de 1 a 5 critérios por função aberta; candidaturas fechando numa data futura; nome inédito no squad |
````
