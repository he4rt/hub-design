---
area: landing
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/landing.md]
commit_conferido: 4052703
---

# Quem valida não tem ligação com o membro; Matriz ligada às competências no PRODUCT

## O que mudou

- `docs/landing.md` alterado (+0 −3 linhas).

## Por quê

Não valida quem é ou foi do mesmo squad do membro, nem quem trabalhou com ele em
outro squad. PRODUCT.md ganha a regra de telas do mesmo assunto mostrarem as mesmas
informações. proximos-passos registra a P19 como pendência do Felipe e o que a Dandan
decidiu em 04/12.

## Specs atualizadas

- docs/landing.md

## Diff original

Reconstruído de `git show 4052703`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/landing.md b/docs/landing.md
index ea50dcb..489ded7 100644
--- a/docs/landing.md
+++ b/docs/landing.md
@@ -148,9 +148,6 @@ A landing não tem formulário nem ação, então não tem erro esperado.
   Discord, e o convite do WhatsApp só aparece no Mural, para quem está logado.
 - **Agenda da landing.** Ela usa a lista de exemplo, e não os eventos do Mural. Falta decidir de onde
   vêm os eventos reais.
-- **Texto da validação.** O passo 3 diz que quem avalia é "de fora do squad". O `validation.md` diz o
-  mesmo, mas o código só exclui quem é do mesmo projeto. O time ainda não decidiu se um membro do
-  squad pode validar outro.
 - **Medição.** O `PRODUCT.md` pede evento definido para toda funcionalidade nova, e a landing não tem
   nenhum.
 - **Squads vazios.** A seção de squads não tem mensagem para o caso de nenhum squad ativo.
````
