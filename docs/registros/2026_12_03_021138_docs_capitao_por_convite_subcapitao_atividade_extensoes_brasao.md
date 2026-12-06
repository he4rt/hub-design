---
area: docs
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [AGENTS.md]
commit_conferido: fef0ecb
---

# Capitão por convite, subcapitão, atividade, extensões, brasão e telas refeitas

## O que mudou

- `AGENTS.md` alterado (+0 −10 linhas).

Seções retiradas ou renomeadas:

- Texto na tela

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

- AGENTS.md

## Diff original

Reconstruído de `git show fef0ecb`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/AGENTS.md b/AGENTS.md
index 88d2595..f81b405 100644
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -207,16 +207,6 @@ uma tela, e o `.md` e o `.preview.html` de cada componente em `docs/design-syste
   Componentes de `ui/` usam o prefixo `ui-`.
 - Estados vêm dos atributos do Radix (`[data-state='checked']`) ou de `data-*` próprios.
 
-## Texto na tela
-
-- Curto e direto. Aviso, estado vazio, subtítulo e descrição de seção têm uma frase com o fato e, se
-  houver, a ação. Nada de explicar a regra no corpo da tela.
-- Explicação (regra, motivo, "como funciona", o que acontece depois) vai para um FAQ atrás do ícone de
-  interrogação, com `<HelpPopover>` (`src/components/ui/help-popover.tsx`), ao lado do título da seção.
-- Ex.: em vez de "Este squad está inativo: não há projeto encaminhado agora. Um squad nunca é encerrado,
-  e o log e o histórico dos membros continuam aqui.", escreva "Squad inativo, sem projeto agora." e
-  deixe o resto no FAQ.
-
 ## Layout estável
 
 Nada pisca, pula, corta ou se reorganiza no primeiro carregamento, na navegação nem depois de uma ação.
````
