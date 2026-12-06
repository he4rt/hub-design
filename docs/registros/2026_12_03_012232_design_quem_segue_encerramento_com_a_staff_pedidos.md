---
area: design
tipo: Criação
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/README.md, docs/design-system/components/help-popover.md]
commit_conferido: 7ff9e26
---

# Quem segue, encerramento com a staff, Pedidos e Regras dos squads, telas refeitas e perfil só registra

## O que mudou

- `docs/design-system/README.md` alterado (+1 −0 linhas).
- `docs/design-system/components/help-popover.md` criado (+9 −0 linhas).

Seções novas ou renomeadas:

- HelpPopover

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

- docs/design-system/README.md
- docs/design-system/components/help-popover.md

## Diff original

Reconstruído de `git show 7ff9e26`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/design-system/README.md b/docs/design-system/README.md
index 7fc86a0..0142c2f 100644
--- a/docs/design-system/README.md
+++ b/docs/design-system/README.md
@@ -62,6 +62,7 @@ Lista de tells de interface genérica que esta UI evita de propósito. Quem for
 - **Uma palavra colorida no título.** O nome é He4rt Hub, em uma cor. A marca é o coração da He4rt em `brand`, não a letra destacada.
 - **Monospace decorativa.** `mono` só para referências ao GitHub, que é informação (de onde o dado veio), nunca para rótulos pequenos ou atalhos.
 - **Copy de slogan sob o título.** A linha abaixo do título da página diz algo que a pessoa usa ("Toda recusa vem com retorno") ou não existe.
+- **Parágrafo explicativo na tela.** Aviso, estado vazio e subtítulo têm uma frase curta com o fato e, se houver, a ação ("Squad inativo, sem projeto agora."). Regra, motivo e "como funciona" vão para um FAQ atrás do ícone de interrogação (`<HelpPopover>`, `src/components/ui/help-popover.tsx`), ao lado do título da seção.
 
 ## Forma e movimento
 
diff --git a/docs/design-system/components/help-popover.md b/docs/design-system/components/help-popover.md
new file mode 100644
index 0000000..f32da72
--- /dev/null
+++ b/docs/design-system/components/help-popover.md
@@ -0,0 +1,9 @@
+# HelpPopover
+
+A explicação de uma tela fica atrás de um botão de interrogação (`CircleHelp`, 16px) ao lado do título, nunca em parágrafos longos na tela. A tela guarda uma linha curta que a pessoa usa; o porquê e o como vão para o popover, em perguntas e respostas.
+
+- Use ao lado do título da página (no `status` do `PageHeader`) ou do título de uma seção.
+- Conteúdo: título opcional e uma lista `items` de pergunta e resposta (pergunta em `body-strong`, resposta em `text-muted`, um fio `border` entre pares), ou `children` livre.
+- Radix Popover: largura até 360px, `collisionPadding` de 16px, altura limitada à viewport e rolagem por dentro. Flutua com `shadow-float`.
+- O botão tem `aria-label` com o assunto ("Dúvidas sobre as entregas"), que nomeia também o popover.
+- Não use para regra que a pessoa precisa ver antes de agir (isso é `Callout`) nem para erro (isso é `FormMessage`).
````
