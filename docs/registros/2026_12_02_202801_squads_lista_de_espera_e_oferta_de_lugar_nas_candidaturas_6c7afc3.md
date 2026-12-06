---
area: squads
tipo: Funcionalidade
orb: Squads
specs: [docs/squads.md]
commit_conferido: 6c7afc3daa19b8a87fc602956fa890eef3bd854d
data_autoria: 2026-12-02T20:28:01-03:00
---

# Lista de espera e oferta de lugar nas candidaturas

## O que mudou

Reconstrução do commit [6c7afc3](https://github.com/he4rt/hub-design/commit/6c7afc3daa19b8a87fc602956fa890eef3bd854d).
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
index 8e0d248..d9ac517 100644
--- a/docs/squads.md
+++ b/docs/squads.md
@@ -299,6 +299,12 @@ portada. Os números são a hipótese v0 de "Regras dos squads" e ficam num luga
 
 ### Oferta de lugar e lista de espera
 
+Estado no protótipo (02/12): a candidatura ganhou `waitlisted` (com `waitlistedAt`) e `offered` (com
+`offeredAt`). Sem lugar livre, o capitão põe a candidatura na lista; quando um lugar abre, oferece à
+primeira da fila, e a pessoa confirma em 3 dias ou volta ao fim da lista. O lugar oferecido conta como
+reservado. Ainda faltam a indicação automática do Hub com os 2 dias do capitão, a segunda opção, o
+Full-stack no lugar de Front-end e a trava dos critérios.
+
 - Uma oferta por pessoa. Pela função principal só se ela atende aos critérios dela; senão, pela segunda
   opção.
 - O lugar oferecido fica reservado por 3 dias. Quem perde o prazo volta ao fim da lista de espera.
````
