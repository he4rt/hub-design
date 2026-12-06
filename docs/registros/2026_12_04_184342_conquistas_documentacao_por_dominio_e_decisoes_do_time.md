---
area: conquistas
tipo: Decisão
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/achievements/spec.md]
commit_conferido: 11fab06
---

# Documentação por domínio e decisões do time de 04/12

## O que mudou

- `docs/achievements/spec.md` alterado (+8 −1 linhas).

## Por quê

Atualiza PRODUCT.md e PRODUCT_METRICS.md para o MVP, reescreve docs/squads.md e
docs/validation.md com as decisões fechadas, e cria os documentos de feed, mural,
landing, notificações e ajuda, denúncias e pedidos, identidade e perfil,
competências, privacidade, integrações, staff, métricas e próximos passos.

## Specs atualizadas

- docs/achievements/spec.md

## Diff original

Reconstruído de `git show 11fab06`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/achievements/spec.md b/docs/achievements/spec.md
index 1fd499d..6307126 100644
--- a/docs/achievements/spec.md
+++ b/docs/achievements/spec.md
@@ -55,7 +55,9 @@ ao lado do estágio, nunca no lugar dele.
 - **Privada:** a conquista segue a visibilidade do registro de origem.
 - Eventos com `*` ainda não existem e precisam ser definidos antes de construir (princípio 10).
 - As de número 36 (`second-try`, Segunda tentativa) e 40 (`came-back-stronger`, Voltei mais forte) foram
-  removidas em 03/12/2026 porque revelavam uma recusa; os outros números não mudam.
+  removidas em 03/12/2026 porque revelavam uma recusa; os outros números não mudam. O time confirmou em
+  04/12: o Hub não cria conquista ligada a uma recusa, nem visível só para a pessoa. As de número 49 e 71
+  seguem no catálogo (ver a pergunta 8).
 
 ### 1. Chegada e identidade (`arrival`)
 
@@ -257,3 +259,8 @@ Eventos novos: `achievement_unlocked`, `achievement_granted`, `achievement_publi
 5. O XP aparece no perfil público ou só para o membro.
 6. Quem concede conquista manual (só a administração ou também capitães) e com que limite.
 7. Existe fonte confiável para "He4rt antes do Hub" (cargo do Discord, cadastro antigo).
+8. As conquistas 49 (`returned-and-accepted`) e 71 (`feedback-worked`) são privadas e ligadas a uma
+   devolução e a uma recusa. A decisão de 04/12 diz que nenhuma conquista liga-se a uma recusa nem é visível
+   só para a pessoa. O time não disse se elas saem.
+9. A conquista 74 (`no-training-wheels`) depende da revisão das primeiras validações, que deixou de
+   existir (`validation.md`). Sem decisão se sai ou muda.
````
