---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: 05d8cf41d5c221b1ced10d7d6018239aff42852e
data_autoria: 2026-12-02T20:43:35-03:00
---

# Capitão reabre as candidaturas depois de esvaziar a lista de espera

## O que mudou

Reconstrução do commit [05d8cf4](https://github.com/he4rt/hub-design/commit/05d8cf41d5c221b1ced10d7d6018239aff42852e).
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
index d9ac517..2bfa4e0 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -285,6 +285,9 @@ portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num luga
 - **Critérios do capitão:** até 5 por função. A pessoa é apta com metade deles; nenhum é obrigatório.
 - A pessoa se candidata a uma função principal e, se quiser, a uma segunda opção.
 - A janela de candidaturas fecha sozinha com 3 candidaturas por lugar livre, até 15 por projeto.
+- Reabrir (decidido em 02/12): com a janela fechada, o capitão abre outra, com nova data, só quando há
+  lugar livre e ninguém na lista de espera. Primeiro se esvazia a lista; quem entra apta e sem lugar na
+  nova janela vai para o fim da fila. Os limites valem para cada janela.
 - O capitão confere critério por critério, com um clique em cada, e escreve um retorno único no fim.
   Todo mundo recebe retorno escrito, inclusive quem é escolhido.
 - Quem é apto e não cabe vai para a **lista de espera**: faltou lugar, não algo na pessoa.
````
