---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: 3dc6900ebf5bb3bf8dab4648d0649ccd3dd8fa67
data_autoria: 2026-12-02T23:03:05-03:00
---

# Capitão confere cada critério, evidência com link e avisos do cadastro

## O que mudou

Reconstrução do commit [3dc6900](https://github.com/he4rt/hub-design/commit/3dc6900ebf5bb3bf8dab4648d0649ccd3dd8fa67).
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
index 25c9b59..1da7f1c 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -291,6 +291,8 @@ portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num luga
   do pedido de validação), para o capitão e o validador falarem das mesmas competências (decidido em
   03/12). Critérios de antes disso ficam sem foco.
 - A pessoa se candidata a uma função principal e, se quiser, a uma segunda opção.
+- Em cada critério que diz atender, a pessoa dá um link (PR, commit ou repositório) e conta o que fez. O
+  capitão abre o link para conferir; sem link, a candidatura não é enviada (decidido em 03/12).
 - As funções são Front-end, Back-end e Mobile, as mesmas áreas da validação. Não há função Full-stack:
   quem faz as duas escolhe uma como principal e a outra como segunda opção (decidido em 03/12).
 - A janela de candidaturas fecha sozinha com 3 candidaturas por lugar livre, até 15 por projeto.
@@ -299,6 +301,10 @@ portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num luga
   nova janela vai para o fim da fila. Os limites valem para cada janela.
 - O capitão confere critério por critério, com um clique em cada, e escreve um retorno único no fim.
   Todo mundo recebe retorno escrito, inclusive quem é escolhido.
+  No protótipo (03/12): cada critério com evidência tem "Confere" e "Não confere"; sem evidência, não
+  confere. Com metade dos critérios da função principal (ou da segunda opção) conferidos, a pessoa é apta:
+  o capitão aceita ou põe na lista de espera. Abaixo disso, só recusa. A conferência fica gravada na
+  candidatura (`squad_application_evidence.confirmed`).
 - Quem é apto e não cabe vai para a **lista de espera**: faltou lugar, não algo na pessoa.
 - Quem não atende recebe "Ainda não atende", com o retorno, e pode contestar.
 - Fora de um squad, a pessoa pode ter várias candidaturas ao mesmo tempo. Confirmar uma encerra as
````
