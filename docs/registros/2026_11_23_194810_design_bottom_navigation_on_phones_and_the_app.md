---
area: design
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/README.md]
commit_conferido: 3aad6f7
---

# feat: bottom navigation on phones and the app menu on the profile

## O que mudou

- `docs/design-system/README.md` alterado (+2 −2 linhas).

## Por quê

On a phone the navigation moves to a bar at the bottom with Início,
Fórum, Squads, Meu perfil and Mais; Mais opens the other items with the
captain's counts. One list feeds the sidebar, the bar and the sheet. The
captain's items live in their own group, "Gestão do squad", named by the
task: Candidaturas recebidas and Entregas para revisar.

A signed-in member reads public profiles inside the app layout, with its
navigation; a visitor keeps the public site. The URL does not change.

## Specs atualizadas

- docs/design-system/README.md

## Diff original

Reconstruído de `git show 3aad6f7`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/design-system/README.md b/docs/design-system/README.md
index f11a168..ed36bbf 100644
--- a/docs/design-system/README.md
+++ b/docs/design-system/README.md
@@ -42,11 +42,11 @@ A sidebar é a espinha do produto e segue a jornada do `PRODUCT.md`:
 | --- | --- | --- |
 | Trajetória | Início, Meu perfil, Trajetória, Diário de aprendizado | sempre visíveis |
 | Desenvolvimento | Squads, Meu squad, Minhas validações | sempre visíveis |
+| Gestão do squad | Candidaturas recebidas, Entregas para revisar | só aparece para o capitão, com contagem |
 | Oportunidades | Vagas exclusivas | com cadeado até o membro ter squad ou validação |
-| Capitão · *Squad* | Candidaturas, Entregas | só aparece para o capitão, com contagem |
 | Validador | Fila de validação, Registradas por mim | só aparece para validador habilitado |
 
-Abaixo dos grupos, um card "Quero validar" em `ink-2` para quem ainda não é validador. No rodapé, o membro: avatar, nome, `@github · papel`. O capitão é um papel por squad, por isso o grupo leva o nome do squad.
+Abaixo dos grupos, um card "Quero validar" em `ink-2` para quem ainda não é validador. No rodapé, o membro: avatar, nome, `@github · papel`. O grupo do capitão leva o nome do que se faz nele, não do cargo; o nome do squad entra no item ("Candidaturas recebidas, Loja Comunitária") apenas para quem conduz mais de um.
 
 ## O que o Hub não faz (anti-padrões)
 
````
