---
area: design
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/estados.md]
commit_conferido: 987475f
---

# Convite com prazo, critérios conferidos no projeto novo e fim das POCs

## O que mudou

- `docs/design-system/estados.md` alterado (+1 −0 linhas).

## Por quê

- Convite do GitHub reserva o lugar por 7 dias, com um reenvio; vencido de
  novo, o lugar é liberado. O membro pode avisar "Não vou entrar".
- Projeto novo: reaproveitar os critérios do projeto anterior e marcar
  "Conferi os critérios", porque eles não mudam depois.
- Explorar squads com as abas Explorar e Minhas candidaturas; Meu squad
  só com Visão geral e Board; Decidir agora com um botão por decisão.
- Todas as POCs de squads saíram, com Pedidos e Regras do menu da staff.
- Contestação adiada para depois do MVP.

## Specs atualizadas

- docs/design-system/estados.md

## Diff original

Reconstruído de `git show 987475f`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/design-system/estados.md b/docs/design-system/estados.md
index fdb12cc..f69d5c5 100644
--- a/docs/design-system/estados.md
+++ b/docs/design-system/estados.md
@@ -16,6 +16,7 @@ Mapa dos estados do domínio para a família semântica de cor. Um estado nunca
 | `offered` | candidatura | info | Lugar oferecido |
 | `accepted` | candidatura | success | Aceita |
 | `declined` | candidatura | neutral | Recusada com retorno |
+| `invite-expired` | candidatura | neutral | Convite não aceito |
 | devolvida | entrega | warning | Devolvida |
 | `queued` | pedido de validação | neutral | Na fila |
 | `offered` | pedido de validação | info | Oferecido a um validador |
````
