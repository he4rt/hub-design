---
area: design
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/estados.md]
commit_conferido: 6c7afc3
---

# Lista de espera e oferta de lugar nas candidaturas

## O que mudou

- `docs/design-system/estados.md` alterado (+2 −0 linhas).

## Por quê

- A candidatura ganha os estados "Lista de espera" e "Lugar oferecido". Sem lugar livre, o capitão
  põe a pessoa apta na fila; quando um lugar abre, oferece à primeira, que confirma em 3 dias ou
  volta ao fim da fila. O lugar oferecido conta como reservado.
- Quem está na lista não recebe recusa: ela está apta, só faltou lugar.
- Minhas candidaturas mostra a posição na fila e a oferta com prazo.

## Specs atualizadas

- docs/design-system/estados.md

## Diff original

Reconstruído de `git show 6c7afc3`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/design-system/estados.md b/docs/design-system/estados.md
index b59ee0b..fdb12cc 100644
--- a/docs/design-system/estados.md
+++ b/docs/design-system/estados.md
@@ -12,6 +12,8 @@ Mapa dos estados do domínio para a família semântica de cor. Um estado nunca
 | `approved` | teste de entrada | success | Teste aprovado |
 | `closed` | teste de entrada | neutral | Fechado sem merge |
 | `pending` | candidatura, entrega | warning | Pendente |
+| `waitlisted` | candidatura | neutral | Lista de espera |
+| `offered` | candidatura | info | Lugar oferecido |
 | `accepted` | candidatura | success | Aceita |
 | `declined` | candidatura | neutral | Recusada com retorno |
 | devolvida | entrega | warning | Devolvida |
````
