---
area: design
tipo: Criação
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/design-system/README.md, docs/design-system/components/Avatar.md, docs/design-system/components/Avatar.preview.html, docs/design-system/components/Button.md, docs/design-system/components/Button.preview.html, docs/design-system/components/Callout.md, docs/design-system/components/Callout.preview.html, docs/design-system/components/Card.md, docs/design-system/components/Card.preview.html, docs/design-system/components/Cover.preview.html, docs/design-system/components/SidebarNav.md, docs/design-system/components/SidebarNav.preview.html, docs/design-system/components/StatusChip.md, docs/design-system/components/StatusChip.preview.html, docs/design-system/components/Tabs.md, docs/design-system/components/Tabs.preview.html, docs/design-system/components/TextField.md, docs/design-system/components/TextField.preview.html, docs/design-system/components/TrailLog.md, docs/design-system/components/TrailLog.preview.html, docs/design-system/estados.md]
commit_conferido: 1bdb88c
---

# docs: the design system in docs/design-system and the style guide

## O que mudou

- `docs/design-system/README.md` criado (+73 −0 linhas).
- `docs/design-system/components/Avatar.md` criado (+3 −0 linhas).
- `docs/design-system/components/Avatar.preview.html` criado (+15 −0 linhas).
- `docs/design-system/components/Button.md` criado (+5 −0 linhas).
- `docs/design-system/components/Button.preview.html` criado (+15 −0 linhas).
- `docs/design-system/components/Callout.md` criado (+5 −0 linhas).
- `docs/design-system/components/Callout.preview.html` criado (+15 −0 linhas).
- `docs/design-system/components/Card.md` criado (+7 −0 linhas).
- `docs/design-system/components/Card.preview.html` criado (+15 −0 linhas).
- `docs/design-system/components/Cover.preview.html` criado (+45 −0 linhas).
- `docs/design-system/components/SidebarNav.md` criado (+7 −0 linhas).
- `docs/design-system/components/SidebarNav.preview.html` criado (+15 −0 linhas).
- `docs/design-system/components/StatusChip.md` criado (+5 −0 linhas).
- `docs/design-system/components/StatusChip.preview.html` criado (+15 −0 linhas).
- `docs/design-system/components/Tabs.md` criado (+3 −0 linhas).
- `docs/design-system/components/Tabs.preview.html` criado (+15 −0 linhas).
- `docs/design-system/components/TextField.md` criado (+5 −0 linhas).
- `docs/design-system/components/TextField.preview.html` criado (+15 −0 linhas).
- `docs/design-system/components/TrailLog.md` criado (+5 −0 linhas).
- `docs/design-system/components/TrailLog.preview.html` criado (+15 −0 linhas).
- `docs/design-system/estados.md` criado (+31 −0 linhas).

Seções novas ou renomeadas:

- He4rt Hub
- Princípios visuais
- Cor
- Tipografia
- Layout
- Sidebar
- O que o Hub não faz (anti-padrões)
- Iconografia
- Vocabulário na interface
- Voz
- Avatar
- Button
- Callout
- Card
- SidebarNav
- StatusChip
- Tabs
- TextField
- TrailLog
- Estados e chips

## Por quê

The README, the states table and each component of the He4rt Hub Design
System move into docs/design-system, and the Estilo section of AGENTS.md
points to them, with the token names, StateChip and the anti-patterns.

## Specs atualizadas

- docs/design-system/README.md
- docs/design-system/components/Avatar.md
- docs/design-system/components/Avatar.preview.html
- docs/design-system/components/Button.md
- docs/design-system/components/Button.preview.html
- docs/design-system/components/Callout.md
- docs/design-system/components/Callout.preview.html
- docs/design-system/components/Card.md
- docs/design-system/components/Card.preview.html
- docs/design-system/components/Cover.preview.html
- docs/design-system/components/SidebarNav.md
- docs/design-system/components/SidebarNav.preview.html
- docs/design-system/components/StatusChip.md
- docs/design-system/components/StatusChip.preview.html
- docs/design-system/components/Tabs.md
- docs/design-system/components/Tabs.preview.html
- docs/design-system/components/TextField.md
- docs/design-system/components/TextField.preview.html
- docs/design-system/components/TrailLog.md
- docs/design-system/components/TrailLog.preview.html
- docs/design-system/estados.md

## Diff original

Reconstruído de `git show 1bdb88c`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

As prévias `.html` alteradas não entram no diff; leia-as com `git show 1bdb88c`.

````diff
diff --git a/docs/design-system/README.md b/docs/design-system/README.md
new file mode 100644
index 0000000..9bad5d1
--- /dev/null
+++ b/docs/design-system/README.md
@@ -0,0 +1,73 @@
+# He4rt Hub
+
+Sistema visual do He4rt Hub, a plataforma que registra a trajetória dos membros da He4rt Developers: o que cada pessoa aprendeu, praticou, entregou e teve validado por gente de verdade. "Da comunidade para a comunidade" é a âncora. O sistema serve o app do membro, o painel de capitão e validador e o painel administrativo.
+
+## Princípios visuais
+
+1. **Trajetória, não placar.** Nada no visual estimula competição: sem ranking, sem medalha brilhante, sem barra de progresso competindo por atenção. XP aparece em `text-muted`, sempre com a palavra *reconhecimento* por perto.
+2. **Roxo com peso, não com brilho.** A identidade roxa vive em dois lugares: a sidebar em `ink` (o roxo mais escuro) e a ação primária em `brand`. O resto da tela é quase neutro (`bg`, `surface`, `border`) para que o conteúdo, que é texto de pessoas sobre pessoas, respire. Sem gradientes.
+3. **Evidência é texto, texto se lê.** Validações, retornos e anotações são lidos pelo membro. Tipografia de corpo em Inter 14/21, colunas no máximo ~720px, muted sempre acima de 4.5:1.
+4. **Bordas, não sombras.** Cards, inputs e divisores usam `border`. A única sombra do sistema é a da tab ativa.
+5. **Cada informação tem um dono.** O que vem do GitHub (repositório, PR, board) aparece sempre em `mono` com a referência inteira e um link "Abrir no GitHub"; o que é do Hub (pessoas, candidaturas, entregas aceitas, validações) aparece em `sans`. O leitor sabe de onde cada coisa veio só pela fonte.
+
+## Cor
+
+- Fundo da página é `bg` (#F7F6FB), não branco. Cards são `surface` por cima dele.
+- `brand` (#6A2FE0) é só para a ação principal de cada tela e para o item ativo da navegação. Uma por tela.
+- `brand-soft` + `brand-soft-text` marcam competências (critérios de avaliação) e seleção em listas. Competência é a única coisa que ganha chip roxo; estados usam a família semântica.
+- Estados: `success` (aprovado, aceito, merged, registrada), `warning` (pendente, devolvida, vacancy, obrigatório), `info` (em andamento: aguardando revisão, atribuído), `neutral` (inativo, rascunho, não técnica). Cores que precisam ser distinguidas também diferem em luminosidade.
+- Recusar e devolver usam `danger-text` sobre `surface` com `border-strong`. Nunca botão vermelho sólido: a ação exige motivo, e o visual pede a mesma calma.
+- Tema escuro inverte `bg`/`surface` para roxos profundos e mantém a sidebar ainda mais escura (`ink` #0C0519) para preservar a hierarquia.
+
+## Tipografia
+
+- **Space Grotesk** para títulos (`display`, `stat`, `title`, `heading`, `subheading`). `stat` existe para números que são conteúdo (capacidade do validador), nunca para placar de perfil. Geométrica e com personalidade de dev, sem parecer corporativa.
+- **Inter** para todo o texto corrido e controles.
+- **JetBrains Mono** exclusivamente para referências ao GitHub (`he4rt/painel-eventos#31`), nomes de time (`squad-orbita`) e atalhos.
+- Fontes hospedadas no Google Fonts: Inter 400–700, Space Grotesk 500–700, JetBrains Mono 400–500.
+
+## Layout
+
+- Shell: sidebar fixa de `sidebar-w` (272px) em `ink` à esquerda; `main` com topbar de `topbar-h` e conteúdo com padding `space-8` e largura máxima `content-max`.
+- Em telas estreitas a sidebar empilha acima do conteúdo (flex-wrap); a topbar quebra linha; boards largos rolam dentro de uma caixa.
+- Grid de conteúdo: 2 colunas (7/5 ou 8/4) para contexto + ação; 3 colunas para cards de projeto; 4 para resumo.
+
+## Sidebar
+
+A sidebar é a espinha do produto e segue a jornada do `PRODUCT.md`:
+
+| Grupo | Itens | Regra |
+| --- | --- | --- |
+| Trajetória | Início, Meu perfil, Trajetória, Diário de aprendizado | sempre visíveis |
+| Desenvolvimento | Squads, Meu squad, Minhas validações | sempre visíveis |
+| Oportunidades | Vagas exclusivas | com cadeado até o membro ter squad ou validação |
+| Capitão · *Squad* | Candidaturas, Entregas | só aparece para o capitão, com contagem |
+| Validador | Fila de validação, Registradas por mim | só aparece para validador habilitado |
+
+Abaixo dos grupos, um card "Quero validar" em `ink-2` para quem ainda não é validador. No rodapé, o membro: avatar, nome, `@github · papel`. O capitão é um papel por squad, por isso o grupo leva o nome do squad.
+
+## O que o Hub não faz (anti-padrões)
+
+Lista de tells de interface genérica que esta UI evita de propósito. Quem for construir uma tela nova confere aqui antes.
+
+- **Placar.** Nada de fileira de cartões com número grande e rótulo pequeno. O Início abre com a trajetória da pessoa (o TrailLog na horizontal), e resumo vira frase: "1 validação registrada, publicada no perfil".
+- **Metadados encadeados com ponto-médio** (`A · B · C`). Metadado é frase curta com vírgula e ponto, ou duas linhas. Contagem em aba vai entre parênteses: `Entregas (2)`.
+- **Rótulo em caixa alta com tracking** acima de seções. Rótulos de grupo usam `group-label` em caixa normal; seções dentro de card usam `subheading` em Space Grotesk.
+- **Seta `→` em botão ou link.** O texto do botão diz o que acontece: "Enviar candidatura", e pronto.
+- **Ícone em caixinha colorida** ao lado de cada item de lista. Lista é texto com um fio `border` entre itens.
+- **Gradiente, sombra em tudo, borda esquerda colorida em card.** A única sombra é a da tab ativa; destaque é fundo sólido ou borda `brand-soft-border`.
+- **Uma palavra colorida no título.** O nome é He4rt Hub, em uma cor. A marca é o quadrado com o 4, não a letra destacada.
+- **Monospace decorativa.** `mono` só para referências ao GitHub, que é informação (de onde o dado veio), nunca para rótulos pequenos ou atalhos.
+- **Copy de slogan sob o título.** A linha abaixo do título da página diz algo que a pessoa usa ("Toda recusa vem com retorno") ou não existe.
+
+## Iconografia
+
+Ícones em traço (stroke 1.75, 24 viewBox), inline SVG, tamanho 18 na navegação e 16 em chips e botões. Sem emoji. Os ícones de GitHub são `merge` e `branch`; não se desenha a marca do GitHub.
+
+## Vocabulário na interface
+
+A pessoa é **membro**; o time é **squad**; quem conduz é **capitão**; o registro de avaliação é **validação**; quem registra é **validador**; a publicação do feed é **publicação**; a insígnia é **conquista**; o registro de evolução é **trajetória**; o que sustenta uma validação é **evidência**. **Vacancy** é squad sem capitão. Nunca: certificado, nota, aprovação, selo, talento, job board. O nome é sempre **He4rt**, com o 4.
+
+## Voz
+
+Direta, honesta e de comunidade. Fala com o membro como colega: "Você decide quem entra" em vez de "O usuário poderá selecionar". Toda recusa vem acompanhada de caminho ("o que fortalecer para a próxima"). O Hub nunca promete prazo que os voluntários não conseguem cumprir, e a interface diz isso.
diff --git a/docs/design-system/components/Avatar.md b/docs/design-system/components/Avatar.md
new file mode 100644
index 0000000..3c85596
--- /dev/null
+++ b/docs/design-system/components/Avatar.md
@@ -0,0 +1,3 @@
+# Avatar
+
+Iniciais em Space Grotesk 700 sobre `brand-soft`/`brand-soft-text`; na sidebar, `nav-active`/`on-ink`. Tamanhos 24, 32, 36, 48. Grupos sobrepostos com `margin-left: -6px` e anel de 2px em `surface`. Quando houver foto do GitHub, ela substitui as iniciais no mesmo círculo; nunca quadrado.
diff --git a/docs/design-system/components/Button.md b/docs/design-system/components/Button.md
new file mode 100644
index 0000000..d196309
--- /dev/null
+++ b/docs/design-system/components/Button.md
@@ -0,0 +1,5 @@
+# Button
+
+Cinco variantes, uma ação primária por tela. `primary` usa `brand` e é o único botão sólido colorido da tela. `secondary` para a alternativa (salvar rascunho, ver próxima). `ghost` para ações em texto dentro de cabeçalhos de card. `danger` para recusar e devolver: texto `danger-text` sobre `surface`, nunca fundo vermelho, porque a ação sempre exige motivo. `dark` só sobre o banner em `ink` (teste de entrada).
+
+Altura `control-h` (40px), pequena `control-h-sm` (36px) em cabeçalhos de card. Ícone de 16px à esquerda, gap `space-2`. Raio `radius-md`. Foco: anel 2px `focus` com offset 2px.
diff --git a/docs/design-system/components/Callout.md b/docs/design-system/components/Callout.md
new file mode 100644
index 0000000..fac29fe
--- /dev/null
+++ b/docs/design-system/components/Callout.md
@@ -0,0 +1,5 @@
+# Callout
+
+Nota de regra do produto, em `caption`+ (13px) com ícone 16px. Duas variantes: `brand-soft` para regras que protegem o membro (uma candidatura por projeto, publicar só com perfil ligado) e `warning` para consequências irreversíveis (validação imutável, moderação antes de salvar). Sem borda esquerda; o fundo tingido basta.
+
+Banner em `ink`: um só por tela, para o marco que muda o que o membro pode fazer (teste de entrada aprovado). Quadrado `nav-active` com ícone 22px, título `heading` 16px, meta em `on-ink-muted` com referências em `mono`.
diff --git a/docs/design-system/components/Card.md b/docs/design-system/components/Card.md
new file mode 100644
index 0000000..7aa2def
--- /dev/null
+++ b/docs/design-system/components/Card.md
@@ -0,0 +1,7 @@
+# Card
+
+Superfície padrão: `surface`, borda `border`, raio `radius-lg`, padding `space-5`, gap interno 14px. Sem sombra. O cabeçalho é `subheading` em Space Grotesk à esquerda e, opcionalmente, um chip ou botão `ghost` pequeno à direita.
+
+Variante de resumo (stat): rótulo `caption` em `text-muted`, número em `stat`, legenda `caption`. Ícone de 18px em `brand` no canto.
+
+Bloco `inset` (`surface-2`, raio `radius-md`) para contexto que vem de fora do Hub: o PR, o item do board, o contexto do capitão. Dentro dele, referências ao GitHub em `mono`.
diff --git a/docs/design-system/components/SidebarNav.md b/docs/design-system/components/SidebarNav.md
new file mode 100644
index 0000000..6b16bbd
--- /dev/null
+++ b/docs/design-system/components/SidebarNav.md
@@ -0,0 +1,7 @@
+# SidebarNav
+
+A sidebar em `ink`, 272px, com o wordmark (quadrado `brand-bright` com o 4, nome em Space Grotesk, lema em `on-ink-label`), grupos com rótulo `group-label` em caixa normal e itens de 40px com ícone 18px.
+
+Estados do item: repouso `on-ink-text`; hover `ink-2`; ativo `nav-active` com `on-ink` e `aria-current="page"`; bloqueado `on-ink-label` com cadeado à direita (Vagas antes do membro ter squad ou validação). Contagens em pílula `brand-bright`.
+
+Grupos contextuais (Capitão · *nome do squad*, Validador) só aparecem para quem tem o papel. Sem borda esquerda no item ativo e sem gradiente: o fundo sólido já marca.
diff --git a/docs/design-system/components/StatusChip.md b/docs/design-system/components/StatusChip.md
new file mode 100644
index 0000000..c8c10ae
--- /dev/null
+++ b/docs/design-system/components/StatusChip.md
@@ -0,0 +1,5 @@
+# StatusChip
+
+Chip de estado em pílula (24px, `label`). Quatro famílias semânticas (`success`, `warning`, `info`, `neutral`) para estados do domínio, e `comp` (`brand-soft`) só para competências: o roxo em chip significa "critério de avaliação", nunca estado. A tabela completa estado → família está na seção *Estados e chips*.
+
+A `tag` (raio `radius-sm`, borda) marca stacks, nível e filtros: é descritiva, não estado. A `count` é a pílula de contagem na navegação e em cabeçalhos.
diff --git a/docs/design-system/components/Tabs.md b/docs/design-system/components/Tabs.md
new file mode 100644
index 0000000..f49fea1
--- /dev/null
+++ b/docs/design-system/components/Tabs.md
@@ -0,0 +1,3 @@
+# Tabs
+
+Duas formas. **Segmentada** (`surface-2`, tab ativa em `surface` com `shadow-tab`, a única sombra do sistema) para filtros de lista. **Em linha** (sublinhado 2px `brand` sob a tab ativa, borda `border` abaixo) para seções de uma entidade, como as abas de Meu squad. Contagens vão no texto da tab com ponto médio (`Entregas · 2`), não em pílula.
diff --git a/docs/design-system/components/TextField.md b/docs/design-system/components/TextField.md
new file mode 100644
index 0000000..1adf150
--- /dev/null
+++ b/docs/design-system/components/TextField.md
@@ -0,0 +1,5 @@
+# TextField
+
+Input e textarea com rótulo `body-strong` 13px acima, borda `border-strong`, raio `radius-md`, altura `control-h`. Placeholder em `text-faint`; dica abaixo em `caption` `text-muted`. Campos obrigatórios de retorno (recusa de candidatura, devolução de entrega) levam a pílula `obrigatório` em `warning` ao lado do rótulo: no Hub, obrigatório significa "o membro vai ler isso".
+
+Checkbox e radio nativos com `accent-color: brand`, 18px e 16px. Rótulo sempre clicável (`<label>` envolvendo).
diff --git a/docs/design-system/components/TrailLog.md b/docs/design-system/components/TrailLog.md
new file mode 100644
index 0000000..a7feb7f
--- /dev/null
+++ b/docs/design-system/components/TrailLog.md
@@ -0,0 +1,5 @@
+# TrailLog
+
+O motivo visual do Hub: uma trilha vertical de pontos ligados, usada no log do squad, no histórico do membro, nos passos do teste de entrada e no "o que acontece ao aceitar". A linha é `border` (2px); o ponto (10px) toma a cor da família do evento: `success-text` para aceito/aprovado, `brand-bright` para movimento (entrou, iniciou), `warning-text` para devolvido, `text-faint` para passado/concluído sem destaque.
+
+Título em `body` 500, meta em `caption` `text-muted` com autor e tempo. O log nunca apaga: entradas devolvidas e encerradas continuam na trilha.
diff --git a/docs/design-system/estados.md b/docs/design-system/estados.md
new file mode 100644
index 0000000..ace80a8
--- /dev/null
+++ b/docs/design-system/estados.md
@@ -0,0 +1,31 @@
+# Estados e chips
+
+Mapa dos estados do domínio para a família semântica de cor. Um estado nunca muda de família entre telas.
+
+| Estado | Entidade | Família | Texto do chip |
+| --- | --- | --- | --- |
+| `provisioning` | projeto | neutral | Preparando |
+| `active` | projeto, squad | success | Ativo |
+| `inactive` | squad | neutral | Inativo |
+| vacancy | squad sem capitão | warning | Sem capitão · vacancy |
+| `open` | teste de entrada | info | Aguardando revisão |
+| `approved` | teste de entrada | success | Teste aprovado |
+| `closed` | teste de entrada | neutral | Fechado sem merge |
+| `pending` | candidatura, entrega | warning | Pendente |
+| `accepted` | candidatura | success | Aceita |
+| `declined` | candidatura | neutral | Recusada com retorno |
+| devolvida | entrega | warning | Devolvida |
+| `queued` | pedido de validação | neutral | Na fila |
+| `assigned` | pedido de validação | info | Atribuído a um validador |
+| `in-review` | validação | warning | Em revisão do admin |
+| `recorded` | validação | success | Registrada |
+| evidência insuficiente | validação | neutral | Evidência insuficiente |
+| contestação aberta | validação | warning | Revisão em andamento |
+| Técnica / Não técnica | item do board | brand-soft / neutral | Técnica · Não técnica |
+| competência | critério de avaliação | brand-soft | nome da competência |
+
+Regras:
+
+- Chip é `label` (12/600) em pílula de 24px de altura, padding 0 10px.
+- Um chip de família semântica nunca leva ícone; o ícone fica no botão ou no título ao lado.
+- Contagens em navegação usam pílula 20px em `brand-bright` com `on-brand`.
````
