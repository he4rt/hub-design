---
area: docs
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Daniel Reis)
specs: [CLAUDE.md]
commit_conferido: d78ce89
---

# docs: adapt Laravel panel guidelines to the mock SPA

## O que mudou

- `CLAUDE.md` alterado (+98 −23 linhas).

Seções novas ou renomeadas:

- Grupos e features
- Fronteiras
- Renderização
- Layout estável
- Ações mockadas = controllers
- Antes de concluir

Seções retiradas ou renomeadas:

- Verificação

## Por quê

Bring the parts of the panel frontend and panel PHP rules that apply to
this prototype into CLAUDE.md: feature groups and boundaries, rendering,
stable layout, mock actions named after REST controller verbs, and the
final browser checklist. Rename the existing mock actions to match.

## Specs atualizadas

- CLAUDE.md

## Diff original

Reconstruído de `git show d78ce89`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/CLAUDE.md b/CLAUDE.md
index 9e2f9c4..dbe9591 100644
--- a/CLAUDE.md
+++ b/CLAUDE.md
@@ -11,6 +11,9 @@ SPA em Vite + React 19 (React Compiler) + TypeScript + React Router, servida em
 **Tudo é mockado.** Não existe backend, API nem `fetch`. Toda ação “acontece” no banco fake em memória
 (`src/mocks/db.ts`, persistido no localStorage) e aparece no painel de debug.
 
+O objetivo é que cada tela daqui seja portada para o Laravel sem redesenho: mesma estrutura de pastas,
+mesmos recursos e o mesmo comportamento. Na dúvida, faça como o Laravel faria.
+
 ## Comandos
 
 Use sempre **Bun**, nunca npm, pnpm ou yarn.
@@ -49,27 +52,50 @@ src
         ├── routes.tsx        # RouteObject do módulo
         ├── components        # componentes usados por várias features do módulo
         ├── features
-        │   └── <feature>[/<sub-feature>]
-        │       ├── actions.ts      # ações mockadas (o “controller”)
-        │       ├── components      # componentes só desta feature
-        │       └── pages           # uma página por arquivo
+        │   ├── auth          # telas de visitante; fica fora dos grupos
+        │   ├── home          # dashboard do módulo; a única feature sem grupo
+        │   └── <grupo>
+        │       └── <feature>[/<sub-feature>]
+        │           ├── actions.ts      # ações mockadas (o “controller”)
+        │           ├── components      # componentes só desta feature
+        │           ├── hooks
+        │           └── pages           # uma página por arquivo
         ├── hooks
         ├── layouts
         └── lib
 ```
 
-Exemplo, seguindo o panel-app do Laravel: `features/account/settings/{components,pages}`,
-`features/auth/{components,pages}`, `features/home/pages/{dashboard,welcome}.tsx`,
-`layouts/{app-layout,auth-layout}.tsx`, `hooks/use-account.ts`.
+### Grupos e features
+
+Toda feature fica num grupo: `features/<grupo>/<feature>/`, em kebab-case. Os grupos são os mesmos do
+Laravel (`src/Features/<Group>/<Feature>/`):
+
+| Módulo        | Grupo     | Features                                   |
+| ------------- | --------- | ------------------------------------------ |
+| `panel-admin` | `setup`   | `users`, `teams`, `roles`                  |
+| `panel-admin` | `system`  | `activity`, `mails`, `settings`, `docs`    |
+| `panel-admin` | `account` | `profile`                                  |
+| `panel-app`   | `account` | `settings`, `two-factor-setup`             |
+
+- Ao planejar uma feature nova, sugira o grupo e diga por quê. Quando nenhum grupo serve, sugira um novo
+  e pergunte antes de criar.
+- Um grupo é um agrupamento estável, não o título da seção no menu. Não mova a feature quando só o
+  título muda.
+- O nome da página não leva o grupo: `features/setup/users/pages/index.tsx` é a página `users/index`.
+- Uma parte da feature com recursos e tipos próprios é uma sub-feature com a mesma estrutura:
+  `features/setup/teams/members/`.
+- Crie só as pastas que a feature usa; não deixe pastas vazias.
 
-Regras:
+### Fronteiras
 
-- Crie só as pastas que a feature usa; não deixe pastas vazias.
-- O código fica no nível mais baixo que o usa: feature → módulo → `src/`. Suba um nível só quando um
-  segundo consumidor precisar.
+- O código fica no nível mais baixo que o usa: feature → módulo (`components`, `hooks`, `lib`) → `src/`.
+  Suba um nível só quando um segundo consumidor precisar, mesmo que as duas features estejam no mesmo
+  grupo.
+- Uma feature nunca importa o interior de outra feature.
 - Um módulo nunca importa de outro módulo. O que for compartilhado sobe para `src/`.
 - Ignore o Wayfinder e o `generated/` do Laravel: as rotas são declaradas no `routes.tsx` de cada
   módulo, e os links usam caminhos literais (`/app/settings/profile`).
+- Ao mover uma feature, mantenha as URLs.
 
 ## Convenções de código
 
@@ -79,12 +105,23 @@ Regras:
   Use caminho relativo só para arquivos da mesma feature (`../actions`, `../components/users-table`)
   e no `routes.tsx` do módulo (`./features/...`).
 - Imports sem extensão.
-- O React Compiler memoiza automaticamente: não use `useMemo`, `useCallback` nem `memo`.
 - Formulários usam `<form action>` + `useActionState` do React 19.
 - Texto de interface em português (pt-BR); código, nomes e comentários em inglês.
 
+### Renderização
+
+- O React Compiler está ligado e memoiza sozinho: não use `useMemo`, `useCallback` nem `memo`.
+- Derive valores das props durante o render, ou resete uma subárvore com `key`. Nunca copie props para
+  state com um efeito.
+- Leia `window`, `matchMedia`, `localStorage` ou a hora por `useSyncExternalStore` (ou um hook baseado
+  nele, como `useStore`), nunca durante o render nem num efeito de montagem que seta state.
+- Nunca declare um componente dentro de outro.
+- Uma lista que adiciona, remove ou reordena itens usa um id estável como `key`, nunca o índice. Linha
+  nova sem id ganha um `rowId` só do cliente (`crypto.randomUUID()`), removido antes de enviar à ação.
+
 ## Componentes (`src/components/ui`)
 
+- Antes de criar um componente, reuse o que já existe em `src/components` e `src/components/ui`.
 - Todo componente do design system usa um primitivo do Radix (`radix-ui`) quando ele existe
   (Dialog, Select, Switch, Tabs, Tooltip…). Só use elemento nativo quando o Radix não tem primitivo
   (Input, Card, Table), e diga isso num comentário de uma linha.
@@ -100,22 +137,57 @@ Regras:
 O CSS será trocado por um novo design system, então mantenha-o isolado e substituível:
 
 - Cores, espaçamentos, raios, fontes e sombras vêm só de `src/styles/tokens.css` (`var(--…)`).
-  Nada de valores de cor soltos fora dele.
+  Nada de cor, fonte ou raio soltos fora dele.
+- Profundidade vem dos tokens de superfície (`--color-surface`, `--color-surface-raised`), não de
+  sombra nova nem de fundo tingido.
 - CSS puro, um arquivo ao lado do componente (`button.tsx` + `button.css`), importado pelo componente.
 - Classes prefixadas pelo nome do componente, no estilo BEM: `.users-table`, `.users-table__empty`.
   Componentes de `ui/` usam o prefixo `ui-`.
 - Estados vêm dos atributos do Radix (`[data-state='checked']`) ou de `data-*` próprios.
 
+## Layout estável
+
+Nada pisca, pula, corta ou se reorganiza no primeiro carregamento, na navegação nem depois de uma ação.
+
+- Um controle tem o mesmo tamanho desabilitado, carregando ou habilitado. Mantenha o rótulo fixo e
+  coloque um spinner ao lado, em vez de trocar o texto.
+- UI condicional (banner, erro, confirmação inline) reserva seu espaço ou sobrepõe o conteúdo. Uma
+  confirmação inline cabe no espaço do controle que ela substitui.
+- Logo depois de uma ação, o controle sob o ponteiro não vira um controle destrutivo.
+- Números, contagens e contadores usam `font-variant-numeric: tabular-nums`.
+- Texto longo (nome, e-mail, URL) usa `min-width: 0` com `text-overflow: ellipsis` ou `line-clamp`, e o
+  texto completo no `title`.
+- Dialog e popover ficam limitados à viewport (`dvh`) e rolam por dentro, com header e footer fixos
+  quando as ações sairiam da tela. Sem barra de rolagem dupla e sem rolar a página por trás.
+- A página cabe na largura de um celular; uma tabela larga rola dentro da própria caixa.
+- Input usa pelo menos 16px de fonte abaixo de 768px, para o iOS não dar zoom.
+
 ## Mocks
 
-- O banco fake é `db` em `src/mocks/db.ts`. Leia nos componentes com `useDb(selector)`; o selector deve
+- O banco fake é `db` em `src/mocks/db.ts`. Os tipos dele espelham as Data classes do Laravel que a
+  página vai receber (mesmos campos; datas em ISO 8601).
+- Leitura é síncrona, como as props de uma página Inertia: use `useDb(selector)`. O selector deve
   devolver um valor que já existe no estado (filtre e conte fora dele) para não re-renderizar em loop.
-- Toda ação que no sistema real chamaria o backend fica no `actions.ts` da feature e passa por
-  `mockAction(nome, input, handler)`. Ela aplica a latência configurada, falha quando “Falhar próxima
-  ação” está ligado e registra a chamada no log de debug.
-- Nomeie ações como `<módulo>.<feature>.<ação>`: `panel-admin.users.delete`.
-- Erros esperados (validação, permissão) lançam `MockError` com a mensagem para o usuário; mostre-a
-  com `errorMessage(error)`.
+  Nunca carregue dados num efeito de montagem.
+- Busca, filtro e paginação ficam na URL (`useSearchParams`) e são aplicados no cliente.
+- Toda escrita fica no `actions.ts` da feature e passa por `mockAction(nome, input, handler)`. Ela aplica
+  a latência configurada, falha quando “Falhar próxima ação” está ligado e registra a chamada no log.
+- Uma intenção do usuário é uma ação mockada.
+
+### Ações mockadas = controllers
+
+- O nome da ação é `<módulo>.<recurso>.<verbo>`, com os verbos REST do controller que ela vai virar:
+  `index`, `show`, `store`, `update`, `destroy`. Ex.: `panel-admin.users.destroy`,
+  `panel-app.settings.profile.update`, `panel-app.session.store` (login).
+- Nunca invente um verbo: encontre o recurso que a ação cria, altera ou remove. Personificar um usuário
+  é `panel-admin.users.impersonation.store`, não `users.impersonate`.
+- A função exportada mantém o nome de negócio (`deleteUser`, `login`).
+- As checagens (permissão e validação) ficam na ação, nunca na página. Um erro esperado lança
+  `MockError` com a mensagem para o usuário; a página só mostra `errorMessage(error)`.
+- Quando a ação recusa algo, a UI esconde ou desabilita o controle lendo a mesma regra, para um botão
+  nunca aparecer para uma ação que será recusada.
+- Um botão que dispara uma ação fica desabilitado enquanto ela roda, para um duplo clique não enviar
+  duas vezes.
 - Novos dados de seed entram em `seed` no `db.ts`. Quem já abriu o app precisa clicar em “Resetar dados
   mockados” para ver o novo seed.
 
@@ -135,7 +207,10 @@ useDebugActions('Usuários', [
 ])
 ```
 
-## Verificação
+## Antes de concluir
 
-Mudança visual: rode o app, abra as telas afetadas, use as ações de debug para passar pelos estados
-(vazio, erro, carregando, com dados) e confira o resultado no navegador.
+- Rode `bun run build` e `bun run lint`.
+- Abra as telas afetadas no navegador em 1440×900, 1366×650 e 390×844, no tema claro e no escuro.
+- Use as ações de debug para passar por cada estado: vazio, erro, carregando (latência de 3000ms) e
+  com muitos dados.
+- Abra, selecione, feche e abra de novo cada overlay que você mudou, com teclado e com toque.
````
