---
area: docs
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/proximos-passos.md]
commit_conferido: 4d435f6
---

# GitHub opcional no onboarding: só squad, candidatura e validação exigem o vínculo

## O que mudou

- `docs/proximos-passos.md` alterado (+1 −1 linhas).

## Por quê

O onboarding deixa de ter a pergunta do GitHub e termina com quatro perguntas.
Candidatura, lugar oferecido, pedido de validação e pedido de validador recusam
sem o GitHub, com a mensagem de para que ele serve, e as telas trocam o botão por
"Vincular o GitHub". Cada recusa dispara github_required_refused.

## Specs atualizadas

- docs/proximos-passos.md

## Diff original

Reconstruído de `git show 4d435f6`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/proximos-passos.md b/docs/proximos-passos.md
index 25c80ab..10eb974 100644
--- a/docs/proximos-passos.md
+++ b/docs/proximos-passos.md
@@ -165,7 +165,7 @@ Em ordem de dependência. Sem datas. Cada passo diz o que precisa estar pronto a
 
 Depende de: nada além das decisões já fechadas. Não inclui o que está só como proposta (troca de capitão) nem o que ainda não tem decisão final (capitão de outro squad, projeto sem como seguir).
 
-- GitHub exigido só para entrar em squad, se candidatar e pedir validação. Hoje o onboarding só termina com o GitHub vinculado.
+- ~~GitHub exigido só para entrar em squad, se candidatar e pedir validação.~~ Feito: o onboarding não pede o GitHub.
 - Critérios "Essencial" e "Desejável" (até 2 essenciais por função, de 1 a 5 critérios; apta com todos os essenciais e metade dos desejáveis).
 - Atividade para inatividade: commits, reviews e comentários em PR ou issue. Hoje o código não conta review nem comentário.
 - Prazos de 7 e 14 dias de inatividade e 3 dias de resposta, ajustáveis na tela de Regras dos squads.
````
