---
area: docs
tipo: Criação
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md, docs/templates/pull_request_template.md, docs/templates/workflows/quem-fez-o-que.yml]
commit_conferido: 2d7524e
---

# Aceita entregas pelo merge do capitão e lista as entregas

## O que mudou

- `docs/templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md` removido (+0 −31 linhas).
- `docs/templates/pull_request_template.md` alterado (+4 −5 linhas).
- `docs/templates/workflows/quem-fez-o-que.yml` criado (+52 −0 linhas).

Seções novas ou renomeadas:

- Checagem dos squads da He4rt. Vai em `.github/workflows/` do `he4rt/template-squad`, e o GitHub App
- copia para cada repositório de squad.
- Avisa no PR quando falta "Quem fez o quê": sem a parte de cada pessoa, o merge do capitão não aceita a
- entrega sozinho e ela fica parada esperando o capitão no Hub.

Seções retiradas ou renomeadas:

- O que precisa ser feito
- Onde está o resultado
- Quem fez o quê

## Por quê

- O PR com merge na main fecha a tarefa e cria a entrega; o merge do capitão aceita quando todos
  têm parte em "Quem fez o quê". No PR do capitão, aceita quem aprovou.
- Quem aprovou entra no crédito com "Revisão do PR", sem mudar a colaboração, que vem do autor e
  dos co-autores. Sai o seletor "Como foi feito" e o "Contexto para o validador".
- Só trabalho com PR vira entrega; sai o template de issue não técnica.
- Checagem "Quem fez o quê" no template do repositório, conferindo autor e co-autores.
- Entregas viram uma lista, das mais recentes às mais antigas, com uma tela por entrega.
- Indicação do capitão para validação registrada no docs/squads.md.

## Specs atualizadas

- docs/templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md
- docs/templates/pull_request_template.md
- docs/templates/workflows/quem-fez-o-que.yml

## Diff original

Reconstruído de `git show 2d7524e`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md b/docs/templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md
deleted file mode 100644
index be269d6..0000000
--- a/docs/templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md
+++ /dev/null
@@ -1,31 +0,0 @@
----
-name: Tarefa não técnica
-about: Documentação, design ou facilitação, sem PR.
-labels: não técnica
----
-
-<!--
-Template de issue dos squads da He4rt. Vai em `.github/ISSUE_TEMPLATE/` do `he4rt/template-squad`.
-
-A tarefa não técnica não tem PR, então "Quem fez o quê" fica aqui. Preencha antes de mover a tarefa
-para Feito: o Hub lê esta seção e pré-preenche o crédito da entrega. O capitão confere e edita antes
-de aceitar.
--->
-
-## O que precisa ser feito
-
-<!-- A tarefa em uma ou duas frases. -->
-
-## Onde está o resultado
-
-<!-- Link do documento, do design, da ata ou do que foi entregue. -->
-
-## Quem fez o quê
-
-<!--
-Uma linha por pessoa incluída, no formato `- @usuario-do-github: o que ela fez`.
-Inclua quem fez junto e quem revisou.
--->
-
-- @seu-usuario: o que você fez
-- @quem-revisou: revisão de quê
diff --git a/docs/templates/pull_request_template.md b/docs/templates/pull_request_template.md
index f2b9f37..394c9f1 100644
--- a/docs/templates/pull_request_template.md
+++ b/docs/templates/pull_request_template.md
@@ -2,8 +2,9 @@
 Template de PR dos squads da He4rt. Vai em `.github/pull_request_template.md` do `he4rt/template-squad`,
 e o GitHub App copia para cada repositório de squad.
 
-O Hub lê a seção "Quem fez o quê" quando a tarefa chega em Feito e pré-preenche o crédito da entrega.
-O capitão confere e edita antes de aceitar.
+O Hub lê "Quem fez o quê" no merge. O merge do capitão na main aceita
+a entrega quando todos no crédito têm parte; senão, ela fica pendente para o capitão completar no Hub.
+Quem aprovou o PR entra no crédito sozinho, com "Revisão do PR".
 -->
 
 ## Tarefa
@@ -22,9 +23,7 @@ Fecha #<!-- número da tarefa no board -->
 
 <!--
 Uma linha por pessoa incluída, no formato `- @usuario-do-github: o que ela fez`.
-Inclua você, quem fez em dupla com você (co-autores dos commits) e quem revisou.
-Quem não está aqui também pode ser creditado pelo capitão.
+Inclua você e quem fez em dupla com você (co-autores dos commits). Quem revisou não precisa entrar.
 -->
 
 - @seu-usuario: o que você fez
-- @quem-revisou: revisão de quê
diff --git a/docs/templates/workflows/quem-fez-o-que.yml b/docs/templates/workflows/quem-fez-o-que.yml
new file mode 100644
index 0000000..64770e5
--- /dev/null
+++ b/docs/templates/workflows/quem-fez-o-que.yml
@@ -0,0 +1,52 @@
+# Checagem dos squads da He4rt. Vai em `.github/workflows/` do `he4rt/template-squad`, e o GitHub App
+# copia para cada repositório de squad.
+#
+# Avisa no PR quando falta "Quem fez o quê": sem a parte de cada pessoa, o merge do capitão não aceita a
+# entrega sozinho e ela fica parada esperando o capitão no Hub.
+name: Quem fez o quê
+
+on:
+  pull_request:
+    types: [opened, edited, reopened, synchronize]
+
+permissions:
+  contents: read
+  pull-requests: read
+
+jobs:
+  check:
+    runs-on: ubuntu-latest
+    steps:
+      - uses: actions/github-script@v7
+        with:
+          script: |
+            const pr = context.payload.pull_request
+            const body = (pr.body ?? '').replace(/<!--[\s\S]*?-->/g, '')
+            const section = body.split(/^##\s+/m).find((s) => /^Quem fez o quê\s*$/m.test(s.split('\n')[0]))
+            if (!section) {
+              core.setFailed('Falta a seção "## Quem fez o quê" do template.')
+              return
+            }
+            // One line per person: "- @usuario: o que fez". The template's example line does not count.
+            const lines = [...section.matchAll(/^\s*[-*]\s*@([\w-]+)\s*:\s*(\S.*)$/gm)]
+              .map(([, login, part]) => ({ login: login.toLowerCase(), part: part.trim() }))
+              .filter((l) => l.login !== 'seu-usuario')
+            if (lines.length === 0) {
+              core.setFailed('Escreva em "Quem fez o quê" uma linha "- @usuario: o que fez" para cada pessoa.')
+              return
+            }
+            // Author and co-authors, the same people the Hub credits. GitHub links a "Co-authored-by"
+            // to an account by its e-mail; a co-author it cannot link is not checked here nor credited.
+            const { repository } = await github.graphql(`query($owner: String!, $repo: String!, $number: Int!) {
+              repository(owner: $owner, name: $repo) { pullRequest(number: $number) {
+                commits(first: 100) { nodes { commit { authors(first: 10) { nodes { user { login } } } } } }
+              } }
+            }`, { owner: context.repo.owner, repo: context.repo.repo, number: pr.number })
+            const writers = new Set([pr.user.login.toLowerCase()])
+            for (const { commit } of repository.pullRequest.commits.nodes) {
+              for (const a of commit.authors.nodes) if (a.user?.login && !a.user.login.endsWith('[bot]')) writers.add(a.user.login.toLowerCase())
+            }
+            const missing = [...writers].filter((login) => !lines.some((l) => l.login === login))
+            if (missing.length > 0) {
+              core.setFailed(`Falta a parte de ${missing.map((l) => '@' + l).join(', ')} em "Quem fez o quê": uma linha "- @usuario: o que fez" para cada uma.`)
+            }
````
