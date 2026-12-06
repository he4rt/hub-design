---
area: design
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/README.md, docs/design-system/components/Avatar.md, docs/design-system/components/Button.md, docs/design-system/components/Card.md, docs/design-system/components/SidebarNav.md, docs/design-system/components/StatusChip.md, docs/design-system/components/Tabs.md, docs/design-system/estados.md]
commit_conferido: 0237c6f
---

# feat: tokens do Técnico no app

## O que mudou

- `docs/design-system/README.md` alterado (+19 −12 linhas).
- `docs/design-system/components/Avatar.md` alterado (+1 −1 linhas).
- `docs/design-system/components/Button.md` alterado (+1 −1 linhas).
- `docs/design-system/components/Card.md` alterado (+1 −1 linhas).
- `docs/design-system/components/SidebarNav.md` alterado (+1 −1 linhas).
- `docs/design-system/components/StatusChip.md` alterado (+1 −1 linhas).
- `docs/design-system/components/Tabs.md` alterado (+1 −1 linhas).
- `docs/design-system/estados.md` alterado (+2 −2 linhas).

Seções novas ou renomeadas:

- Forma e movimento

## Por quê

Geist e Geist Mono no lugar de Inter, Space Grotesk e JetBrains Mono, título
da página com 32px (26px no celular), raios 8/14/20 e controles de 44px.
Links e referências ao GitHub em roxo (--brand-text); chips de competência e
área em lilás (--brand-tint). Novos tokens de sombra para overlays
(--shadow-float), de continuação (--fade-continuation) e de movimento
(--dur-*, --ease-*), com prefers-reduced-motion global no base.css. Os nomes
dos tokens não mudam, só os valores. AGENTS.md e docs/design-system seguem as
novas regras de roxo, sombra, fonte e movimento.

## Specs atualizadas

- docs/design-system/README.md
- docs/design-system/components/Avatar.md
- docs/design-system/components/Button.md
- docs/design-system/components/Card.md
- docs/design-system/components/SidebarNav.md
- docs/design-system/components/StatusChip.md
- docs/design-system/components/Tabs.md
- docs/design-system/estados.md

## Diff original

Reconstruído de `git show 0237c6f`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/design-system/README.md b/docs/design-system/README.md
index ed36bbf..c3fa7e3 100644
--- a/docs/design-system/README.md
+++ b/docs/design-system/README.md
@@ -5,28 +5,29 @@ Sistema visual do He4rt Hub, a plataforma que registra a trajetória dos membros
 ## Princípios visuais
 
 1. **Trajetória, não placar.** Nada no visual estimula competição: sem ranking, sem medalha brilhante, sem barra de progresso competindo por atenção. XP aparece em `text-muted`, sempre com a palavra *reconhecimento* por perto.
-2. **Roxo com peso, não com brilho.** A identidade roxa vive em dois lugares: a sidebar em `ink` (o roxo mais escuro) e a ação primária em `brand`. O resto da tela é quase neutro (`bg`, `surface`, `border`) para que o conteúdo, que é texto de pessoas sobre pessoas, respire. Sem gradientes.
-3. **Evidência é texto, texto se lê.** Validações, retornos e anotações são lidos pelo membro. Tipografia de corpo em Inter 14/21, colunas no máximo ~720px, muted sempre acima de 4.5:1.
-4. **Bordas, não sombras.** Cards, inputs e divisores usam `border`. A única sombra do sistema é a da tab ativa.
+2. **Roxo com peso, não com brilho.** O roxo marca a identidade: o logo, a ação primária, o item ativo da navegação, os links e referências ao GitHub, as competências e áreas e a trajetória. O resto da tela é neutro (`bg`, `surface`, `border`) para que o conteúdo, que é texto de pessoas sobre pessoas, respire. Sem gradientes.
+3. **Evidência é texto, texto se lê.** Validações, retornos e anotações são lidos pelo membro. Tipografia de corpo em Geist 14/21, colunas no máximo ~720px, muted sempre acima de 4.5:1.
+4. **Bordas, não sombras.** Cards, inputs e divisores usam `border`. Sombra só na tab ativa (`shadow-tab`) e no que flutua sobre a página: menus, popovers e dialogs (`shadow-float`).
 5. **Cada informação tem um dono.** O que vem do GitHub (repositório, PR, board) aparece sempre em `mono` com a referência inteira e um link "Abrir no GitHub"; o que é do Hub (pessoas, candidaturas, entregas aceitas, validações) aparece em `sans`. O leitor sabe de onde cada coisa veio só pela fonte.
 
 ## Cor
 
 - Os neutros vêm de uma paleta cinza: #F2F2F2, #BFBFBF, #8C8C8C, #404040 e #0D0D0D (`--gray-100` a `--gray-900`). No claro, o fundo da página é `bg` (#F2F2F2) e os cards são `surface` branco por cima dele.
-- `brand` (#6A2FE0) é só para a ação principal de cada tela e para o item ativo da navegação. Uma por tela.
-- `brand-soft` + `brand-soft-text` marcam competências (critérios de avaliação) e seleção em listas. Competência é a única coisa que ganha chip roxo; estados usam a família semântica.
+- `brand` (#6A2FE0) é o fundo do logo, da ação principal de cada tela (uma por tela) e do item ativo da navegação.
+- `brand-text` (#6A2FE0; #B18CFF no escuro) é a cor dos links, das referências ao GitHub e dos destaques de texto.
+- `brand-tint` + `brand-tint-text` (lilás) marcam competências (critérios de avaliação) e as áreas do perfil: são os únicos chips roxos; estados usam a família semântica. `brand-soft` é neutro: avatar e seleção em listas.
 - Estados: `success` (aprovado, aceito, merged, registrada), `warning` (pendente, devolvida, vacancy, obrigatório), `info` (em andamento: aguardando revisão, atribuído), `neutral` (inativo, rascunho, não técnica). Cores que precisam ser distinguidas também diferem em luminosidade.
 - Recusar e devolver usam `danger-text` sobre `surface` com `border-strong`. Nunca botão vermelho sólido: a ação exige motivo, e o visual pede a mesma calma.
 - O tema escuro fica perto do preto: a página abaixo de #0D0D0D, os cards e a sidebar em #0D0D0D, texto #F2F2F2 e apoio #BFBFBF. A sidebar acompanha o tema: branca com texto #0D0D0D no claro, #0D0D0D no escuro, separada da página por uma borda. O membro escolhe o tema no menu; sem escolha, vale o do sistema.
-- Por enquanto o roxo fica só no logo, na ação principal e no item ativo da navegação. Chips de competência, avatares, pontos da trilha e o anel de foco usam os neutros.
+- Na trajetória o roxo é a linha do membro e os nós; os ramos dos squads usam as cores de metrô (`lane-1` a `lane-5`). Avatares e o anel de foco ficam neutros.
 - No Feed e nas discussões de projeto do Fórum, azul orienta contexto, documentos e conversa; âmbar destaca a dúvida no Fórum e o marcador de uma publicação salva. Nas reações, verde significa “Isso me ajudou”, azul acompanha aprendizado e âmbar acompanha “Inspirador”. A cor fica nos ícones, links e fundos discretos; ícone e rótulo explicam o significado sem depender dela. Um projeto pessoal nunca recebe verde de aprovação ou validação.
 
 ## Tipografia
 
-- **Space Grotesk** para títulos (`display`, `stat`, `title`, `heading`, `subheading`). `stat` existe para números que são conteúdo (capacidade do validador), nunca para placar de perfil. Geométrica e com personalidade de dev, sem parecer corporativa.
-- **Inter** para todo o texto corrido e controles.
-- **JetBrains Mono** exclusivamente para referências ao GitHub (`he4rt/painel-eventos#31`), nomes de time (`squad-orbita`) e atalhos.
-- Fontes hospedadas no Google Fonts: Inter 400–700, Space Grotesk 500–700, JetBrains Mono 400–500.
+- **Geist** em tudo: títulos (`display`, `stat`, `title`, `heading`, `subheading`), texto corrido e controles. A hierarquia vem de peso, tamanho e tracking apertado (−0.04em no título da página, −0.02em nos demais títulos), nunca de uma segunda família. Sem serifa.
+- O título da página (`display`) tem 32/38 no desktop e 26/32 no celular. `stat` existe para números que são conteúdo (capacidade do validador), nunca para placar de perfil.
+- **Geist Mono** exclusivamente para referências ao GitHub (`he4rt/painel-eventos#31`), nomes de time (`squad-orbita`) e atalhos.
+- Fontes hospedadas no Google Fonts: Geist 400–700, Geist Mono 400–500.
 
 ## Layout
 
@@ -54,14 +55,20 @@ Lista de tells de interface genérica que esta UI evita de propósito. Quem for
 
 - **Placar.** Nada de fileira de cartões com número grande e rótulo pequeno. O Início abre com a trajetória da pessoa (o TrailLog na horizontal), e resumo vira frase: "1 validação registrada, publicada no perfil".
 - **Metadados encadeados com ponto-médio** (`A · B · C`). Metadado é frase curta com vírgula e ponto, ou duas linhas. Contagem em aba vai entre parênteses: `Entregas (2)`.
-- **Rótulo em caixa alta com tracking** acima de seções. Rótulos de grupo usam `group-label` em caixa normal; seções dentro de card usam `subheading` em Space Grotesk.
+- **Rótulo em caixa alta com tracking** acima de seções. Rótulos de grupo usam `group-label` em caixa normal; seções dentro de card usam `subheading`.
 - **Seta `→` em botão ou link.** O texto do botão diz o que acontece: "Enviar candidatura", e pronto.
 - **Ícone em caixinha colorida** ao lado de cada item de lista. Lista é texto com um fio `border` entre itens.
-- **Gradiente, sombra em tudo, borda esquerda colorida em card.** A única sombra é a da tab ativa; destaque é fundo sólido ou borda `brand-soft-border`.
+- **Gradiente, sombra em tudo, borda esquerda colorida em card.** Card não tem sombra; ela fica na tab ativa e no que flutua (menus, popovers, dialogs). Destaque é fundo sólido ou borda `brand-soft-border`. A exceção ao gradiente é a sombra de continuação (`fade-continuation`), que esmaece os últimos itens acima de "Carregar mais".
 - **Uma palavra colorida no título.** O nome é He4rt Hub, em uma cor. A marca é o quadrado com o 4, não a letra destacada.
 - **Monospace decorativa.** `mono` só para referências ao GitHub, que é informação (de onde o dado veio), nunca para rótulos pequenos ou atalhos.
 - **Copy de slogan sob o título.** A linha abaixo do título da página diz algo que a pessoa usa ("Toda recusa vem com retorno") ou não existe.
 
+## Forma e movimento
+
+- Raios `radius-sm` 8, `radius-md` 14 (botões, inputs, itens da navegação), `radius-lg` 20 (cards). Chips, badges, avatares e toggles são pílula ou círculo.
+- Controles com 44px (`control-h`); o pequeno, em cabeçalho de card, com 40px (`control-h-sm`).
+- Toda mudança de estado é suave: cor, borda e fundo em `dur-fast`; abrir, fechar e trocar de vista em `dur-medium` com `ease-out` na entrada e `ease-in` na saída; troca de tema e de página em `dur-slow`, com View Transitions. `ease-spring` só para um retorno pequeno, como uma reação. Com `prefers-reduced-motion`, nada se move.
+
 ## Iconografia
 
 Ícones em traço (stroke 1.75, 24 viewBox), inline SVG, tamanho 18 na navegação e 16 em chips e botões. Sem emoji. Os ícones de GitHub são `merge` e `branch`; não se desenha a marca do GitHub.
diff --git a/docs/design-system/components/Avatar.md b/docs/design-system/components/Avatar.md
index 3c85596..c0cb222 100644
--- a/docs/design-system/components/Avatar.md
+++ b/docs/design-system/components/Avatar.md
@@ -1,3 +1,3 @@
 # Avatar
 
-Iniciais em Space Grotesk 700 sobre `brand-soft`/`brand-soft-text`; na sidebar, `nav-active`/`on-ink`. Tamanhos 24, 32, 36, 48. Grupos sobrepostos com `margin-left: -6px` e anel de 2px em `surface`. Quando houver foto do GitHub, ela substitui as iniciais no mesmo círculo; nunca quadrado.
+Iniciais em Geist 700 sobre `brand-soft`/`brand-soft-text`; na sidebar, `nav-active`/`on-ink`. Tamanhos 24, 32, 36, 48. Grupos sobrepostos com `margin-left: -6px` e anel de 2px em `surface`. Quando houver foto do GitHub, ela substitui as iniciais no mesmo círculo; nunca quadrado.
diff --git a/docs/design-system/components/Button.md b/docs/design-system/components/Button.md
index d196309..f9f2627 100644
--- a/docs/design-system/components/Button.md
+++ b/docs/design-system/components/Button.md
@@ -2,4 +2,4 @@
 
 Cinco variantes, uma ação primária por tela. `primary` usa `brand` e é o único botão sólido colorido da tela. `secondary` para a alternativa (salvar rascunho, ver próxima). `ghost` para ações em texto dentro de cabeçalhos de card. `danger` para recusar e devolver: texto `danger-text` sobre `surface`, nunca fundo vermelho, porque a ação sempre exige motivo. `dark` só sobre o banner em `ink` (teste de entrada).
 
-Altura `control-h` (40px), pequena `control-h-sm` (36px) em cabeçalhos de card. Ícone de 16px à esquerda, gap `space-2`. Raio `radius-md`. Foco: anel 2px `focus` com offset 2px.
+Altura `control-h` (44px), pequena `control-h-sm` (40px) em cabeçalhos de card. Ícone de 16px à esquerda, gap `space-2`. Raio `radius-md`. Foco: anel 2px `focus` com offset 2px.
diff --git a/docs/design-system/components/Card.md b/docs/design-system/components/Card.md
index 7aa2def..a307d0e 100644
--- a/docs/design-system/components/Card.md
+++ b/docs/design-system/components/Card.md
@@ -1,6 +1,6 @@
 # Card
 
-Superfície padrão: `surface`, borda `border`, raio `radius-lg`, padding `space-5`, gap interno 14px. Sem sombra. O cabeçalho é `subheading` em Space Grotesk à esquerda e, opcionalmente, um chip ou botão `ghost` pequeno à direita.
+Superfície padrão: `surface`, borda `border`, raio `radius-lg`, padding `space-5`, gap interno 14px. Sem sombra. O cabeçalho é `subheading` à esquerda e, opcionalmente, um chip ou botão `ghost` pequeno à direita.
 
 Variante de resumo (stat): rótulo `caption` em `text-muted`, número em `stat`, legenda `caption`. Ícone de 18px em `brand` no canto.
 
diff --git a/docs/design-system/components/SidebarNav.md b/docs/design-system/components/SidebarNav.md
index 6b16bbd..353255b 100644
--- a/docs/design-system/components/SidebarNav.md
+++ b/docs/design-system/components/SidebarNav.md
@@ -1,6 +1,6 @@
 # SidebarNav
 
-A sidebar em `ink`, 272px, com o wordmark (quadrado `brand-bright` com o 4, nome em Space Grotesk, lema em `on-ink-label`), grupos com rótulo `group-label` em caixa normal e itens de 40px com ícone 18px.
+A sidebar em `ink`, 272px, com o wordmark (quadrado `brand-bright` com o 4, nome em Geist, lema em `on-ink-label`), grupos com rótulo `group-label` em caixa normal e itens de 40px com ícone 18px.
 
 Estados do item: repouso `on-ink-text`; hover `ink-2`; ativo `nav-active` com `on-ink` e `aria-current="page"`; bloqueado `on-ink-label` com cadeado à direita (Vagas antes do membro ter squad ou validação). Contagens em pílula `brand-bright`.
 
diff --git a/docs/design-system/components/StatusChip.md b/docs/design-system/components/StatusChip.md
index c8c10ae..4603d73 100644
--- a/docs/design-system/components/StatusChip.md
+++ b/docs/design-system/components/StatusChip.md
@@ -1,5 +1,5 @@
 # StatusChip
 
-Chip de estado em pílula (24px, `label`). Quatro famílias semânticas (`success`, `warning`, `info`, `neutral`) para estados do domínio, e `comp` (`brand-soft`) só para competências: o roxo em chip significa "critério de avaliação", nunca estado. A tabela completa estado → família está na seção *Estados e chips*.
+Chip de estado em pílula (24px, `label`). Quatro famílias semânticas (`success`, `warning`, `info`, `neutral`) para estados do domínio, e `comp` (`brand-tint`, lilás) só para competências e áreas: o roxo em chip significa "critério de avaliação" ou área do membro, nunca estado. A tabela completa estado → família está na seção *Estados e chips*.
 
 A `tag` (raio `radius-sm`, borda) marca stacks, nível e filtros: é descritiva, não estado. A `count` é a pílula de contagem na navegação e em cabeçalhos.
diff --git a/docs/design-system/components/Tabs.md b/docs/design-system/components/Tabs.md
index f49fea1..3bcaa93 100644
--- a/docs/design-system/components/Tabs.md
+++ b/docs/design-system/components/Tabs.md
@@ -1,3 +1,3 @@
 # Tabs
 
-Duas formas. **Segmentada** (`surface-2`, tab ativa em `surface` com `shadow-tab`, a única sombra do sistema) para filtros de lista. **Em linha** (sublinhado 2px `brand` sob a tab ativa, borda `border` abaixo) para seções de uma entidade, como as abas de Meu squad. Contagens vão no texto da tab com ponto médio (`Entregas · 2`), não em pílula.
+Duas formas. **Segmentada** (`surface-2`, tab ativa em `surface` com `shadow-tab`) para filtros de lista. **Em linha** (sublinhado 2px `brand` sob a tab ativa, borda `border` abaixo) para seções de uma entidade, como as abas de Meu squad. Contagens vão no texto da tab com ponto médio (`Entregas · 2`), não em pílula.
diff --git a/docs/design-system/estados.md b/docs/design-system/estados.md
index 5b9a6fe..d00186a 100644
--- a/docs/design-system/estados.md
+++ b/docs/design-system/estados.md
@@ -21,8 +21,8 @@ Mapa dos estados do domínio para a família semântica de cor. Um estado nunca
 | `recorded` | validação | success | Registrada |
 | evidência insuficiente | validação | neutral | Evidência insuficiente |
 | contestação aberta | validação | warning | Revisão em andamento |
-| Técnica / Não técnica | item do board | brand-soft / neutral | Técnica · Não técnica |
-| competência | critério de avaliação | brand-soft | nome da competência |
+| Técnica / Não técnica | item do board | brand-tint / neutral | Técnica · Não técnica |
+| competência | critério de avaliação | brand-tint | nome da competência |
 | `unavailable` | repositório de projeto pessoal | neutral | Repositório indisponível |
 
 Regras:
````
