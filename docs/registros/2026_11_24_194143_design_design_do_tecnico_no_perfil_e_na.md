---
area: design
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/README.md]
commit_conferido: c47a7b2
---

# feat: design do Técnico no perfil e na trajetória

## O que mudou

- `docs/design-system/README.md` alterado (+1 −1 linhas).

## Por quê

- Perfil: seções sem card, coluna lateral com Áreas em lilás, atuação,
  tecnologias, idiomas, jornada em linha roxa e conquistas; até 1200px.
- "Editar perfil" como ação principal e "Ver como" com nome no botão.
- Trajetória só como aba do perfil: sai da sidebar e da barra do celular.
- Aba enxuta: filtros com marcador, legenda sob demanda, ramo roxo claro,
  validação em verde, referências do GitHub em roxo mono.
- "Novo registro" abre o formulário do tipo em Editar perfil (?novo=).
- "Carregar mais" de 8 em 8 na trajetória e no diário, com a sombra de
  continuação, que o Feed também ganha.

## Specs atualizadas

- docs/design-system/README.md

## Diff original

Reconstruído de `git show c47a7b2`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/design-system/README.md b/docs/design-system/README.md
index 337ebce..613806c 100644
--- a/docs/design-system/README.md
+++ b/docs/design-system/README.md
@@ -41,7 +41,7 @@ A sidebar é a espinha do produto e segue a jornada do `PRODUCT.md`:
 
 | Grupo | Itens | Regra |
 | --- | --- | --- |
-| Trajetória | Início, Meu perfil, Trajetória, Diário de aprendizado | sempre visíveis |
+| Trajetória | Início, Meu perfil (com a aba Trajetória), Fórum | sempre visíveis |
 | Desenvolvimento | Squads, Meu squad, Minhas validações | sempre visíveis |
 | Gestão do squad | Candidaturas recebidas, Entregas para revisar | só aparece para o capitão, com contagem |
 | Oportunidades | Vagas exclusivas | com cadeado até o membro ter squad ou validação |
````
