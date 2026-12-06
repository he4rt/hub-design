---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: a6bdb119ae119363b95927222cee55f8634ff297
data_autoria: 2026-12-02T21:55:08-03:00
---

# Perguntas opcionais na candidatura por função e entregas claras no Decidir agora

## O que mudou

Reconstrução do commit [a6bdb11](https://github.com/he4rt/hub-design/commit/a6bdb119ae119363b95927222cee55f8634ff297).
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
index 39af9bc..03403c9 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -191,7 +191,10 @@ uma **vacancy**.
 
 ### Candidatura
 
-1. O capitão define as perguntas da candidatura e os lugares do projeto.
+1. O capitão define os lugares e os critérios de cada função. Perguntas abertas são opcionais (decidido
+   em 03/12): servem para o que os critérios não cobrem, como a disponibilidade, que o Hub já sugere ao
+   criar o projeto, e não contam para a pessoa ser apta. Nos projetos antigos, sem funções, as perguntas
+   são a candidatura inteira.
 2. O membro com teste aprovado se candidata respondendo às perguntas. Uma candidatura `pending` por
    projeto; ele pode desistir enquanto estiver `pending`.
 3. Na aba **Candidaturas**, o capitão vê as evidências por critério (ou as respostas, nos projetos
````
