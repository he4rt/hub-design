---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: 17faa28ff76ae6fc0175967fb49e655df8b205a4
data_autoria: 2026-12-02T00:48:54-03:00
---

# Squads: o capitão cria o próximo projeto em Meu squad

## O que mudou

Reconstrução do commit [17faa28](https://github.com/he4rt/hub-design/commit/17faa28ff76ae6fc0175967fb49e655df8b205a4).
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
index f92f8ed..b584571 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -38,7 +38,7 @@ aqui depende de backend real: no protótipo, o GitHub é simulado pelo banco fak
 | Anotações do capitão | Pontos fortes e de melhoria visíveis ao membro, ao capitão e à administração | Daniel, rodada 2 |
 | Acesso ao repositório | Dado quando o capitão aceita a candidatura | Daniel, rodada 1 |
 | Admin e super admin | Admin aloca o capitão; super admin faz tudo | Daniel, rodada 1 |
-| Quem cria o projeto | A staff ou o capitão, só no próprio squad | ADR-0003, Dandan |
+| Quem cria o projeto | A staff ou o capitão, só no próprio squad, sem conferência da staff | ADR-0003, Dandan |
 | Regras das POCs de squads | Aprovadas como estão em "Regras aprovadas das POCs" | Dandan |
 | Grupo de código | `squads` (e `validation` para a validação) | Daniel, rodada 2 |
 
@@ -153,8 +153,9 @@ uma **vacancy**.
 3. O webhook confirma, o projeto fica `active`, o squad fica `active` e o log ganha "Projeto
    iniciado".
 4. Um squad tem no máximo um projeto `active` por vez.
-5. Em aberto (ADR-0003): se o projeto criado pelo capitão passa por conferência da staff antes de abrir
-   candidaturas.
+5. O projeto criado pelo capitão não passa pela staff: as candidaturas abrem quando o GitHub cria o
+   repositório (Dandan).
+6. O nome do projeto é único no squad, contando os encerrados, porque cada um mantém o seu endereço.
 
 ### Teste de entrada
 
@@ -482,6 +483,7 @@ junto. A URL do squad não muda depois de publicada.
 | Seção | URL | Arquivo | Conteúdo |
 | --- | --- | --- | --- |
 | Candidaturas | `/app/squads/:squad/applications` | `.../squads/squads/applications/pages/index.tsx` | Lista por projeto; painel com perfil, respostas, PR do teste, anotações; Aceitar e Recusar |
+| Novo projeto | `/app/squads/:squad/projects/create` | `.../squads/squads/projects/pages/create.tsx` | Só sem projeto ativo: objetivo, critérios, lugares por função (até 8 pessoas), até 5 critérios por função, prazo das candidaturas e repositório |
 | Perguntas e lugares | `/app/squads/:squad/projects/:project/edit` | `.../squads/squads/projects/pages/edit.tsx` | Perguntas da candidatura, lugares, encerrar projeto |
 | Entregas para aceitar | `/app/squads/:squad/deliveries` | `.../squads/squads/deliveries/pages/index.tsx` | Pendentes, com critério, crédito pré-preenchido e evidências; Aceitar e Devolver |
 | Membros | `/app/squads/:squad/members` | `.../squads/squads/members/pages/index.tsx` | Responsabilidades de cada um |
@@ -545,6 +547,7 @@ o prefixo `/app/squads/` com `{squad}`.
 | `DELETE /app/squads/{squad}/members/{membership}` | `panel-app.squads.members.destroy` | `leaveSquad` | O próprio membro | Participação ativa; capitão precisa ser trocado antes |
 | `POST /admin/squads` | `panel-admin.squads.store` | `createSquad` | Staff | Nome e slug únicos |
 | `POST /admin/squads/{squad}/projects` | `panel-admin.squads.projects.store` | `createProject` | Staff | Squad sem projeto ativo; objetivo, ao menos um critério de aceite e um de avaliação; capitão com GitHub vinculado; repositório inexistente (criar) ou da organização (vincular) |
+| `POST /app/squads/{squad}/projects` | `panel-app.squads.projects.store` | `createSquadProject` | Capitão do squad | Os mesmos campos do admin; ao menos um lugar, até 8 pessoas com o capitão; de 1 a 5 critérios por função aberta; candidaturas fechando numa data futura; nome inédito no squad |
 | `PATCH /admin/squads/{squad}/captain` | `panel-admin.squads.captain.update` | `changeCaptain` | Staff para alocar em vacancy; super admin para trocar | Motivo obrigatório ao trocar; novo capitão com GitHub vinculado |
 | `DELETE /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.destroy` | `removeMember` | Super admin | Motivo obrigatório |
 | `PATCH /admin/squads/{squad}/members/{membership}` | `panel-admin.squads.members.update` | `reassignMember` | Super admin | Motivo; squad de destino com projeto ativo |
````
