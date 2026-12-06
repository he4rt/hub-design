---
area: design
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/README.md, docs/design-system/components/help-popover.md]
commit_conferido: fef0ecb
---

# Capitão por convite, subcapitão, atividade, extensões, brasão e telas refeitas

## O que mudou

- `docs/design-system/README.md` alterado (+0 −1 linhas).
- `docs/design-system/components/help-popover.md` alterado (+1 −1 linhas).

## Por quê

- Staff convida o capitão; a pessoa aceita ou recusa. Sucessor escolhido no aviso de saída.
- Votação de subcapitão (inscrição e votação de 7 dias), que assume na saída do capitão.
- Atividade: aviso aos 10 dias, lugar livre aos 20.
- Duração em semanas; duas extensões pelo capitão, a terceira em Pedidos.
- Brasão do squad; aba Histórico em Meu squad; squad inativo mostra o motivo e a ação.
- Entrega pendente e candidaturas do capitão refeitas, com os números das Regras.
- Página pública do projeto, entrada em Explorar squads, Teste de entrada, Salvos e perfil.
- O ícone de ajuda fica só onde explica regra; a seção do AGENTS.md saiu.

## Specs atualizadas

- docs/design-system/README.md
- docs/design-system/components/help-popover.md

## Diff original

Reconstruído de `git show fef0ecb`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/design-system/README.md b/docs/design-system/README.md
index 0142c2f..7fc86a0 100644
--- a/docs/design-system/README.md
+++ b/docs/design-system/README.md
@@ -62,7 +62,6 @@ Lista de tells de interface genérica que esta UI evita de propósito. Quem for
 - **Uma palavra colorida no título.** O nome é He4rt Hub, em uma cor. A marca é o coração da He4rt em `brand`, não a letra destacada.
 - **Monospace decorativa.** `mono` só para referências ao GitHub, que é informação (de onde o dado veio), nunca para rótulos pequenos ou atalhos.
 - **Copy de slogan sob o título.** A linha abaixo do título da página diz algo que a pessoa usa ("Toda recusa vem com retorno") ou não existe.
-- **Parágrafo explicativo na tela.** Aviso, estado vazio e subtítulo têm uma frase curta com o fato e, se houver, a ação ("Squad inativo, sem projeto agora."). Regra, motivo e "como funciona" vão para um FAQ atrás do ícone de interrogação (`<HelpPopover>`, `src/components/ui/help-popover.tsx`), ao lado do título da seção.
 
 ## Forma e movimento
 
diff --git a/docs/design-system/components/help-popover.md b/docs/design-system/components/help-popover.md
index f32da72..b0cf8be 100644
--- a/docs/design-system/components/help-popover.md
+++ b/docs/design-system/components/help-popover.md
@@ -1,6 +1,6 @@
 # HelpPopover
 
-A explicação de uma tela fica atrás de um botão de interrogação (`CircleHelp`, 16px) ao lado do título, nunca em parágrafos longos na tela. A tela guarda uma linha curta que a pessoa usa; o porquê e o como vão para o popover, em perguntas e respostas.
+Um botão de interrogação (`CircleHelp`, 16px) ao lado de um título, com perguntas e respostas sobre uma regra que a pessoa precisa entender, como a trajetória ou as candidaturas. Use só onde faz sentido; a maioria das telas não precisa.
 
 - Use ao lado do título da página (no `status` do `PageHeader`) ou do título de uma seção.
 - Conteúdo: título opcional e uma lista `items` de pergunta e resposta (pergunta em `body-strong`, resposta em `text-muted`, um fio `border` entre pares), ou `children` livre.
````
