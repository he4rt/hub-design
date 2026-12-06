---
area: docs
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [AGENTS.md]
commit_conferido: 7ff9e26
---

# Quem segue, encerramento com a staff, Pedidos e Regras dos squads, telas refeitas e perfil só registra

## O que mudou

- `AGENTS.md` alterado (+10 −0 linhas).

Seções novas ou renomeadas:

- Texto na tela

## Por quê

- Capitão escolhe quem segue para o projeto novo; quem segue tem 3 dias para "Não vou continuar";
  quem não segue recebe retorno privado.
- Capitão pede o encerramento; a staff aprova ou recusa com motivo (novo pedido em 7 dias).
- Pedidos: fila única da staff. Regras dos squads: números no banco, só o super admin muda, com motivo.
- Troca de capitão encerra a participação do antigo; 13 eventos de métrica novos.
- Critérios de avaliação saem das telas; filtro do catálogo corrigido.
- Entregas (lista, pendente, aceita), candidaturas do capitão, convite, Mural e FAQ refeitos.
- HelpPopover e regra de texto curto no AGENTS.md e no design system.
- Conquistas seguem a origem, sem botão de ocultar; perfil só registra; Showcase com
  "Não mostrar no perfil"; experiência do validador nasce pública.

## Specs atualizadas

- AGENTS.md

## Diff original

Reconstruído de `git show 7ff9e26`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/AGENTS.md b/AGENTS.md
index f81b405..88d2595 100644
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -207,6 +207,16 @@ uma tela, e o `.md` e o `.preview.html` de cada componente em `docs/design-syste
   Componentes de `ui/` usam o prefixo `ui-`.
 - Estados vêm dos atributos do Radix (`[data-state='checked']`) ou de `data-*` próprios.
 
+## Texto na tela
+
+- Curto e direto. Aviso, estado vazio, subtítulo e descrição de seção têm uma frase com o fato e, se
+  houver, a ação. Nada de explicar a regra no corpo da tela.
+- Explicação (regra, motivo, "como funciona", o que acontece depois) vai para um FAQ atrás do ícone de
+  interrogação, com `<HelpPopover>` (`src/components/ui/help-popover.tsx`), ao lado do título da seção.
+- Ex.: em vez de "Este squad está inativo: não há projeto encaminhado agora. Um squad nunca é encerrado,
+  e o log e o histórico dos membros continuam aqui.", escreva "Squad inativo, sem projeto agora." e
+  deixe o resto no FAQ.
+
 ## Layout estável
 
 Nada pisca, pula, corta ou se reorganiza no primeiro carregamento, na navegação nem depois de uma ação.
````
