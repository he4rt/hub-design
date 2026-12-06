---
area: docs
tipo: Criação
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md, docs/templates/pull_request_template.md]
commit_conferido: 598208e
---

# Meu squad: board em kanban, entregas detalhadas e template "Quem fez o quê"

## O que mudou

- `docs/templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md` criado (+31 −0 linhas).
- `docs/templates/pull_request_template.md` criado (+30 −0 linhas).

Seções novas ou renomeadas:

- O que precisa ser feito
- Onde está o resultado
- Quem fez o quê
- Tarefa
- O que muda
- Como testar
- Quem fez o quê

## Por quê

O commit `598208e` não traz justificativa além do título.

## Specs atualizadas

- docs/templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md
- docs/templates/pull_request_template.md

## Diff original

Reconstruído de `git show 598208e`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md b/docs/templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md
new file mode 100644
index 0000000..be269d6
--- /dev/null
+++ b/docs/templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md
@@ -0,0 +1,31 @@
+---
+name: Tarefa não técnica
+about: Documentação, design ou facilitação, sem PR.
+labels: não técnica
+---
+
+<!--
+Template de issue dos squads da He4rt. Vai em `.github/ISSUE_TEMPLATE/` do `he4rt/template-squad`.
+
+A tarefa não técnica não tem PR, então "Quem fez o quê" fica aqui. Preencha antes de mover a tarefa
+para Feito: o Hub lê esta seção e pré-preenche o crédito da entrega. O capitão confere e edita antes
+de aceitar.
+-->
+
+## O que precisa ser feito
+
+<!-- A tarefa em uma ou duas frases. -->
+
+## Onde está o resultado
+
+<!-- Link do documento, do design, da ata ou do que foi entregue. -->
+
+## Quem fez o quê
+
+<!--
+Uma linha por pessoa incluída, no formato `- @usuario-do-github: o que ela fez`.
+Inclua quem fez junto e quem revisou.
+-->
+
+- @seu-usuario: o que você fez
+- @quem-revisou: revisão de quê
diff --git a/docs/templates/pull_request_template.md b/docs/templates/pull_request_template.md
new file mode 100644
index 0000000..f2b9f37
--- /dev/null
+++ b/docs/templates/pull_request_template.md
@@ -0,0 +1,30 @@
+<!--
+Template de PR dos squads da He4rt. Vai em `.github/pull_request_template.md` do `he4rt/template-squad`,
+e o GitHub App copia para cada repositório de squad.
+
+O Hub lê a seção "Quem fez o quê" quando a tarefa chega em Feito e pré-preenche o crédito da entrega.
+O capitão confere e edita antes de aceitar.
+-->
+
+## Tarefa
+
+Fecha #<!-- número da tarefa no board -->
+
+## O que muda
+
+<!-- Em uma ou duas frases: o que este PR entrega. -->
+
+## Como testar
+
+<!-- Os passos para quem revisa conferir. -->
+
+## Quem fez o quê
+
+<!--
+Uma linha por pessoa incluída, no formato `- @usuario-do-github: o que ela fez`.
+Inclua você, quem fez em dupla com você (co-autores dos commits) e quem revisou.
+Quem não está aqui também pode ser creditado pelo capitão.
+-->
+
+- @seu-usuario: o que você fez
+- @quem-revisou: revisão de quê
````
