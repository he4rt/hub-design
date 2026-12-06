---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: 598208e90b7b3712544a784307bdba40b9b0d123
data_autoria: 2026-12-02T01:26:54-03:00
---

# Meu squad: board em kanban, entregas detalhadas e template "Quem fez o quê"

## O que mudou

Reconstrução do commit [598208e](https://github.com/he4rt/hub-design/commit/598208e90b7b3712544a784307bdba40b9b0d123).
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
index b584571..4ffedcc 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -129,6 +129,12 @@ uma **vacancy**.
 
 - `he4rt/template-squad`: README com objetivo, critérios e a seção "Quem fez", template de PR,
   `CONTRIBUTING`, licença e CI básico.
+- O template de PR ([`docs/templates/pull_request_template.md`](templates/pull_request_template.md))
+  tem a seção "Quem fez o quê": quem abre o PR declara cada pessoa incluída, com uma linha
+  `- @usuario: o que fez`. Entram o autor, os co-autores dos commits e quem revisou.
+- A tarefa não técnica não tem PR. O template de issue dela
+  ([`docs/templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md`](templates/ISSUE_TEMPLATE/tarefa-nao-tecnica.md))
+  tem a mesma seção, preenchida por quem fez antes de mover a tarefa para "Feito".
 - Board modelo da organização, copiado com `copyProjectV2` e ligado com `linkProjectV2ToRepository`
   e `linkProjectV2ToTeam`:
 
@@ -187,9 +193,11 @@ uma **vacancy**.
 
 1. Um item chega em "Feito" no board. Se é técnico, precisa de pelo menos um PR merged ligado.
 2. O Hub cria uma entrega `pending` com o crédito pré-preenchido: autor do PR, `Co-authored-by` dos
-   commits, revisores e assignees, e o critério de aceite do item.
-3. O capitão confere o critério e registra o que cada pessoa fez e se foi individual, em dupla ou em
-   grupo. Aceita ou devolve com motivo.
+   commits, revisores e assignees, e o critério de aceite do item. A parte de cada pessoa vem do que
+   foi declarado em "Quem fez o quê", no PR ou, na tarefa não técnica, na issue. Quem não foi declarado
+   chega com a parte em branco.
+3. O capitão confere o critério e o que cada pessoa fez, edita se precisar e registra se foi
+   individual, em dupla ou em grupo. Aceita ou devolve com motivo.
 4. A entrega aceita entra no log do squad e no histórico de cada creditado, chega privada ao perfil
    e dispara `delivery_accepted`.
 5. O App abre um PR que atualiza a seção "Quem fez" do README. O mesmo dado alimenta a divulgação.
````
