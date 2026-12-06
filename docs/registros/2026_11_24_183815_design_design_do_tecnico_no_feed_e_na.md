---
area: design
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/README.md, docs/design-system/components/Avatar.preview.html, docs/design-system/components/Button.md, docs/design-system/components/Button.preview.html, docs/design-system/components/Callout.preview.html, docs/design-system/components/Card.preview.html, docs/design-system/components/Cover.preview.html, docs/design-system/components/SidebarNav.md, docs/design-system/components/SidebarNav.preview.html, docs/design-system/components/StatusChip.md, docs/design-system/components/StatusChip.preview.html, docs/design-system/components/Tabs.preview.html, docs/design-system/components/TextField.preview.html, docs/design-system/components/TrailLog.preview.html]
commit_conferido: d24b3b1
---

# feat: design do Técnico no Feed e na sidebar

## O que mudou

- `docs/design-system/README.md` alterado (+3 −3 linhas).
- `docs/design-system/components/Avatar.preview.html` alterado (+1 −1 linhas).
- `docs/design-system/components/Button.md` alterado (+1 −1 linhas).
- `docs/design-system/components/Button.preview.html` alterado (+1 −1 linhas).
- `docs/design-system/components/Callout.preview.html` alterado (+1 −1 linhas).
- `docs/design-system/components/Card.preview.html` alterado (+1 −1 linhas).
- `docs/design-system/components/Cover.preview.html` alterado (+1 −1 linhas).
- `docs/design-system/components/SidebarNav.md` alterado (+3 −1 linhas).
- `docs/design-system/components/SidebarNav.preview.html` alterado (+1 −1 linhas).
- `docs/design-system/components/StatusChip.md` alterado (+1 −1 linhas).
- `docs/design-system/components/StatusChip.preview.html` alterado (+1 −1 linhas).
- `docs/design-system/components/Tabs.preview.html` alterado (+1 −1 linhas).
- `docs/design-system/components/TextField.preview.html` alterado (+1 −1 linhas).
- `docs/design-system/components/TrailLog.preview.html` alterado (+1 −1 linhas).

## Por quê

- Reações: um ícone abre as quatro, com significado no hover e animação;
  as dadas ficam em pílulas, inclusive as só de leitura do autor.
- Tooltip novo (Radix); menus, popovers e dialogs com sombra e animação
  de entrada e saída.
- Repositório em roxo no card; "Feed / Salvos" no cabeçalho de Salvos.
- Hover simples nos botões; badge tag em pílula.
- Sidebar: coração da He4rt, faixa cinza no claro, itens de 40px,
  configurações e tema sem caixa, troca de tema suave.
- Docs e previews do design system com Geist.

## Specs atualizadas

- docs/design-system/README.md
- docs/design-system/components/Avatar.preview.html
- docs/design-system/components/Button.md
- docs/design-system/components/Button.preview.html
- docs/design-system/components/Callout.preview.html
- docs/design-system/components/Card.preview.html
- docs/design-system/components/Cover.preview.html
- docs/design-system/components/SidebarNav.md
- docs/design-system/components/SidebarNav.preview.html
- docs/design-system/components/StatusChip.md
- docs/design-system/components/StatusChip.preview.html
- docs/design-system/components/Tabs.preview.html
- docs/design-system/components/TextField.preview.html
- docs/design-system/components/TrailLog.preview.html

## Diff original

Reconstruído de `git show d24b3b1`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

As prévias `.html` alteradas não entram no diff; leia-as com `git show d24b3b1`.

````diff
diff --git a/docs/design-system/README.md b/docs/design-system/README.md
index c3fa7e3..337ebce 100644
--- a/docs/design-system/README.md
+++ b/docs/design-system/README.md
@@ -18,7 +18,7 @@ Sistema visual do He4rt Hub, a plataforma que registra a trajetória dos membros
 - `brand-tint` + `brand-tint-text` (lilás) marcam competências (critérios de avaliação) e as áreas do perfil: são os únicos chips roxos; estados usam a família semântica. `brand-soft` é neutro: avatar e seleção em listas.
 - Estados: `success` (aprovado, aceito, merged, registrada), `warning` (pendente, devolvida, vacancy, obrigatório), `info` (em andamento: aguardando revisão, atribuído), `neutral` (inativo, rascunho, não técnica). Cores que precisam ser distinguidas também diferem em luminosidade.
 - Recusar e devolver usam `danger-text` sobre `surface` com `border-strong`. Nunca botão vermelho sólido: a ação exige motivo, e o visual pede a mesma calma.
-- O tema escuro fica perto do preto: a página abaixo de #0D0D0D, os cards e a sidebar em #0D0D0D, texto #F2F2F2 e apoio #BFBFBF. A sidebar acompanha o tema: branca com texto #0D0D0D no claro, #0D0D0D no escuro, separada da página por uma borda. O membro escolhe o tema no menu; sem escolha, vale o do sistema.
+- O tema escuro fica perto do preto: a página abaixo de #0D0D0D, os cards e a sidebar em #0D0D0D, texto #F2F2F2 e apoio #BFBFBF. A sidebar acompanha o tema: faixa `surface-2` com texto #0D0D0D no claro, #0D0D0D no escuro, separada da página por uma borda. O membro escolhe o tema no menu; sem escolha, vale o do sistema.
 - Na trajetória o roxo é a linha do membro e os nós; os ramos dos squads usam as cores de metrô (`lane-1` a `lane-5`). Avatares e o anel de foco ficam neutros.
 - No Feed e nas discussões de projeto do Fórum, azul orienta contexto, documentos e conversa; âmbar destaca a dúvida no Fórum e o marcador de uma publicação salva. Nas reações, verde significa “Isso me ajudou”, azul acompanha aprendizado e âmbar acompanha “Inspirador”. A cor fica nos ícones, links e fundos discretos; ícone e rótulo explicam o significado sem depender dela. Um projeto pessoal nunca recebe verde de aprovação ou validação.
 
@@ -59,7 +59,7 @@ Lista de tells de interface genérica que esta UI evita de propósito. Quem for
 - **Seta `→` em botão ou link.** O texto do botão diz o que acontece: "Enviar candidatura", e pronto.
 - **Ícone em caixinha colorida** ao lado de cada item de lista. Lista é texto com um fio `border` entre itens.
 - **Gradiente, sombra em tudo, borda esquerda colorida em card.** Card não tem sombra; ela fica na tab ativa e no que flutua (menus, popovers, dialogs). Destaque é fundo sólido ou borda `brand-soft-border`. A exceção ao gradiente é a sombra de continuação (`fade-continuation`), que esmaece os últimos itens acima de "Carregar mais".
-- **Uma palavra colorida no título.** O nome é He4rt Hub, em uma cor. A marca é o quadrado com o 4, não a letra destacada.
+- **Uma palavra colorida no título.** O nome é He4rt Hub, em uma cor. A marca é o coração da He4rt em `brand`, não a letra destacada.
 - **Monospace decorativa.** `mono` só para referências ao GitHub, que é informação (de onde o dado veio), nunca para rótulos pequenos ou atalhos.
 - **Copy de slogan sob o título.** A linha abaixo do título da página diz algo que a pessoa usa ("Toda recusa vem com retorno") ou não existe.
 
@@ -67,7 +67,7 @@ Lista de tells de interface genérica que esta UI evita de propósito. Quem for
 
 - Raios `radius-sm` 8, `radius-md` 14 (botões, inputs, itens da navegação), `radius-lg` 20 (cards). Chips, badges, avatares e toggles são pílula ou círculo.
 - Controles com 44px (`control-h`); o pequeno, em cabeçalho de card, com 40px (`control-h-sm`).
-- Toda mudança de estado é suave: cor, borda e fundo em `dur-fast`; abrir, fechar e trocar de vista em `dur-medium` com `ease-out` na entrada e `ease-in` na saída; troca de tema e de página em `dur-slow`, com View Transitions. `ease-spring` só para um retorno pequeno, como uma reação. Com `prefers-reduced-motion`, nada se move.
+- Toda mudança de estado é suave: cor, borda e fundo em `dur-fast`; abrir, fechar e trocar de vista em `dur-medium` com `ease-out` na entrada e `ease-in` na saída; troca de tema e de página em `dur-slow`, com View Transitions. `ease-spring` só para um retorno pequeno, como uma reação. Menus, popovers, tooltips e dialogs entram e saem com `shadow-float` e uma animação curta. Um botão só com ícone tem `Tooltip` com o nome da ação. Com `prefers-reduced-motion`, nada se move.
 
 ## Iconografia
 
diff --git a/docs/design-system/components/Button.md b/docs/design-system/components/Button.md
index f9f2627..9b4b423 100644
--- a/docs/design-system/components/Button.md
+++ b/docs/design-system/components/Button.md
@@ -2,4 +2,4 @@
 
 Cinco variantes, uma ação primária por tela. `primary` usa `brand` e é o único botão sólido colorido da tela. `secondary` para a alternativa (salvar rascunho, ver próxima). `ghost` para ações em texto dentro de cabeçalhos de card. `danger` para recusar e devolver: texto `danger-text` sobre `surface`, nunca fundo vermelho, porque a ação sempre exige motivo. `dark` só sobre o banner em `ink` (teste de entrada).
 
-Altura `control-h` (44px), pequena `control-h-sm` (40px) em cabeçalhos de card. Ícone de 16px à esquerda, gap `space-2`. Raio `radius-md`. Foco: anel 2px `focus` com offset 2px.
+Altura `control-h` (44px), pequena `control-h-sm` (40px) em cabeçalhos de card. Ícone de 16px à esquerda, gap `space-2`. Raio `radius-md`. Hover simples, sem linha: `secondary`, `ghost` e `danger` ganham fundo `surface-2`, `primary` escurece para `brand-hover`, em `dur-fast`. Foco: anel 2px `focus` com offset 2px.
diff --git a/docs/design-system/components/SidebarNav.md b/docs/design-system/components/SidebarNav.md
index 353255b..6d2edb1 100644
--- a/docs/design-system/components/SidebarNav.md
+++ b/docs/design-system/components/SidebarNav.md
@@ -1,7 +1,9 @@
 # SidebarNav
 
-A sidebar em `ink`, 272px, com o wordmark (quadrado `brand-bright` com o 4, nome em Geist, lema em `on-ink-label`), grupos com rótulo `group-label` em caixa normal e itens de 40px com ícone 18px.
+A sidebar em `ink`, 272px, com o wordmark (coração da He4rt em `brand` e nome em Geist; só o admin leva a linha "Administração" em `on-ink-label`), grupos com rótulo `group-label` em caixa normal e itens de 40px com ícone 18px.
 
 Estados do item: repouso `on-ink-text`; hover `ink-2`; ativo `nav-active` com `on-ink` e `aria-current="page"`; bloqueado `on-ink-label` com cadeado à direita (Vagas antes do membro ter squad ou validação). Contagens em pílula `brand-bright`.
 
 Grupos contextuais (Capitão · *nome do squad*, Validador) só aparecem para quem tem o papel. Sem borda esquerda no item ativo e sem gradiente: o fundo sólido já marca.
+
+Item em texto `on-ink-muted` que escurece no hover, sem fundo; o ativo é `nav-active`. No rodapé, o @ do GitHub em `mono` e dois ícones sem caixa, configurações e tema. A troca de tema faz um cross-fade em `dur-slow` (View Transition) e o ícone gira ao entrar. O card acima da conta é `surface` com borda.
diff --git a/docs/design-system/components/StatusChip.md b/docs/design-system/components/StatusChip.md
index 4603d73..a2513e1 100644
--- a/docs/design-system/components/StatusChip.md
+++ b/docs/design-system/components/StatusChip.md
@@ -2,4 +2,4 @@
 
 Chip de estado em pílula (24px, `label`). Quatro famílias semânticas (`success`, `warning`, `info`, `neutral`) para estados do domínio, e `comp` (`brand-tint`, lilás) só para competências e áreas: o roxo em chip significa "critério de avaliação" ou área do membro, nunca estado. A tabela completa estado → família está na seção *Estados e chips*.
 
-A `tag` (raio `radius-sm`, borda) marca stacks, nível e filtros: é descritiva, não estado. A `count` é a pílula de contagem na navegação e em cabeçalhos.
+A `tag` (pílula com borda) marca stacks, nível e filtros: é descritiva, não estado. A `count` é a pílula de contagem na navegação e em cabeçalhos.
````
