---
area: docs
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [AGENTS.md, README.md]
commit_conferido: 9f39ee1
---

# feat: relational backend in Bun and SQLite behind every screen

## O que mudou

- `AGENTS.md` alterado (+39 −9 linhas).
- `README.md` alterado (+5 −4 linhas).

Seções novas ou renomeadas:

- Backend (`server/`)

## Por quê

The prototype's model becomes a relational schema (server/database/schema.sql,
56 tables with Laravel naming, foreign keys, enum checks and partial unique
indexes) seeded from src/mocks/db.ts.

Every exported function of the actions modules now runs on the API: a Vite
plugin wraps them, mockAction keeps latency, simulated failure and the debug
log in the browser and posts the call, and server/actions.ts runs the same
function against the database state and writes the result in one transaction.
Answers carry the state cut for whoever is signed in.

Authentication works like Laravel guards: separate /app and /admin sessions in
the sessions table, HttpOnly cookies, bcrypt passwords, and actor checks on the
first userId/actorId/memberId/validatorId parameter. With HUB_DEBUG=1 the debug
sidebar's direct store changes and reset reach the database too. /api browses
the tables.

## Specs atualizadas

- AGENTS.md
- README.md

## Diff original

Reconstruído de `git show 9f39ee1`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/AGENTS.md b/AGENTS.md
index 8aa6bf6..852b05d 100644
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -11,8 +11,9 @@ SPA em Vite + React 19 (React Compiler) + TypeScript + React Router, servida em
 | `/app`     | `src/modules/panel-app`    | `app-modules/panel-app/resources/js`  |
 | `/admin`   | `src/modules/panel-admin`  | `app-modules/panel-admin/resources/js`|
 
-**Tudo é mockado.** Não existe backend, API nem `fetch`. Toda ação “acontece” no banco fake em memória
-(`src/mocks/db.ts`, persistido no localStorage) e aparece no painel de debug.
+**O backend é exploratório.** As ações dos `actions.ts` rodam numa API em Bun + SQLite (`server/`), que
+grava no banco relacional e devolve o estado que a tela lê com `useDb`. Toda ação aparece no painel de
+debug. O modelo e as regras continuam sendo os do protótipo, para portar ao Laravel.
 
 O objetivo é que cada tela daqui seja portada para o Laravel sem redesenho: mesma estrutura de pastas,
 mesmos recursos e o mesmo comportamento. Na dúvida, faça como o Laravel faria.
@@ -27,6 +28,8 @@ bun run dev          # dev server
 bun run build        # typecheck (tsc -b) + build
 bun run lint         # oxlint
 bun add <pkg>        # nova dependência
+bun run api          # API (server/) em watch, na porta 3001
+bun run db:fresh     # recria o SQLite com o seed do protótipo
 ```
 
 Antes de concluir uma mudança, rode `bun run build` e `bun run lint`.
@@ -34,6 +37,31 @@ Antes de concluir uma mudança, rode `bun run build` e `bun run lint`.
 No orb, `amp orb services ensure` sobe o dev server declarado em `.amp/services.yaml` com portais para
 `/`, `/app` e `/admin`.
 
+## Backend (`server/`)
+
+A API em Bun + SQLite (`bun:sqlite`) roda ao lado do Vite, que faz proxy de `/api` (mesma origem, cookies
+de primeira parte).
+
+- `server/database/schema.sql` é o modelo relacional de todo o `MockDb`, com nomes de tabela e coluna do
+  Laravel (cada tabela vira uma migration). Mudou um tipo em `db.ts`? Mude o schema, o `write-state.ts`
+  e o `read-state.ts` juntos. Valores calculados (completude, conquistas, jornada) não são gravados.
+- Ações: o plugin do `vite.config.ts` envolve cada export dos `actions.ts` (e de `src/mocks/github.ts`)
+  com `remote` (`src/mocks/api.ts`). No navegador, `mockAction` aplica latência, falha simulada e log,
+  e manda a chamada para `POST /api/actions/<nome>`. A API (`server/actions.ts`) lê o estado do banco,
+  roda a mesma função com o mesmo handler e grava o resultado numa transação. Então as checagens
+  continuam na ação, e não há segunda implementação delas.
+- A API confere quem age: ações do `panel-admin` exigem a sessão de admin da staff; o primeiro parâmetro
+  `userId`, `actorId`, `memberId` ou `validatorId` tem de ser o usuário logado.
+- Leitura: `GET /api/state` e cada resposta trazem o estado recortado para quem está logado (a staff vê
+  tudo; o membro, o que é dele e o que os outros mostram à comunidade; o visitante, o público). Hash de
+  senha nunca sai da API.
+- Autenticação como os guards do Laravel: `web` (/app) e `admin` (/admin) com sessões e cookies
+  separados, sessões na tabela `sessions`, senhas em bcrypt. Senha do seed: `password`.
+- Modo debug (`HUB_DEBUG=1`, ligado no `.amp/services.yaml`): os atalhos de debug que mudam o store
+  direto (“Entrar como Rafael”, “Esvaziar o fórum”) viram um patch em `POST /api/debug/state`, e
+  “Resetar dados mockados” recarrega o seed. Sem ele, a API recusa os dois e os webhooks simulados.
+- `/api` abre um explorador das tabelas.
+
 ## Estrutura
 
 `src/` espelha `resources/js` do Laravel; cada módulo espelha `app-modules/<módulo>/resources/js`, para
@@ -48,7 +76,7 @@ src
 ├── debug                     # sidebar de debug e useDebugActions
 ├── hooks                     # hooks compartilhados
 ├── lib                       # utilitários sem React (cn, store…)
-├── mocks                     # backend fake: db.ts e mock-action.ts
+├── mocks                     # store (db.ts), mockAction e o cliente da API (api.ts)
 ├── styles                    # tokens.css (design tokens) e base.css
 └── modules
     └── <módulo>              # landing | panel-app | panel-admin
@@ -194,14 +222,16 @@ Nada pisca, pula, corta ou se reorganiza no primeiro carregamento, na navegaçã
 
 ## Mocks
 
-- O banco fake é `db` em `src/mocks/db.ts`. Os tipos dele espelham as Data classes do Laravel que a
-  página vai receber (mesmos campos; datas em ISO 8601).
+- O store é `db` em `src/mocks/db.ts`, com o estado que a API mandou. Os tipos dele espelham as Data
+  classes do Laravel que a página vai receber (mesmos campos; datas em ISO 8601).
 - Leitura é síncrona, como as props de uma página Inertia: use `useDb(selector)`. O selector deve
   devolver um valor que já existe no estado (filtre e conte fora dele) para não re-renderizar em loop.
   Nunca carregue dados num efeito de montagem.
 - Busca, filtro e paginação ficam na URL (`useSearchParams`) e são aplicados no cliente.
-- Toda escrita fica no `actions.ts` da feature e passa por `mockAction(nome, input, handler)`. Ela aplica
-  a latência configurada, falha quando “Falhar próxima ação” está ligado e registra a chamada no log.
+- Toda escrita fica numa função exportada do `actions.ts` da feature e passa por
+  `mockAction(nome, input, handler)`, chamado antes de qualquer `await`. Ela aplica a latência
+  configurada, falha quando “Falhar próxima ação” está ligado, registra a chamada no log e roda o
+  handler na API. O handler só usa o que vem nos argumentos e no `db`, porque roda no servidor.
 - Uma intenção do usuário é uma ação mockada.
 
 ### Ações mockadas = controllers
@@ -218,8 +248,8 @@ Nada pisca, pula, corta ou se reorganiza no primeiro carregamento, na navegaçã
   nunca aparecer para uma ação que será recusada.
 - Um botão que dispara uma ação fica desabilitado enquanto ela roda, para um duplo clique não enviar
   duas vezes.
-- Novos dados de seed entram em `seed` no `db.ts`. Quem já abriu o app precisa clicar em “Resetar dados
-  mockados” para ver o novo seed.
+- Novos dados de seed entram em `seed` no `db.ts`. Rode `bun run db:fresh` (ou clique em “Resetar dados
+  mockados”) para ver o novo seed.
 
 ## Sidebar de debug
 
diff --git a/README.md b/README.md
index ebf4839..2ea641f 100644
--- a/README.md
+++ b/README.md
@@ -1,7 +1,7 @@
 # He4rt Hub (protótipo mockado)
 
 Protótipo navegável do He4rt Hub: Vite, React 19 com React Compiler, TypeScript, React Router e
-componentes baseados em Radix. Todos os dados e ações são mockados no navegador.
+componentes baseados em Radix. Os dados ficam numa API exploratória em Bun + SQLite (`server/`).
 
 - `/`: landing page
 - `/app`: área do membro. Login com `ana@he4rt.dev` / `password`; `carla@basement.dev` e
@@ -11,11 +11,12 @@ componentes baseados em Radix. Todos os dados e ações são mockados no navegad
 
 ```sh
 bun install
-bun run dev
+bun run api   # API na porta 3001 (HUB_DEBUG=1 liga o modo debug)
+bun run dev   # Vite, com proxy de /api
 ```
 
 A sidebar de debug (Alt+D) mostra as ações da tela atual, simula latência e falhas, reseta os dados
-e lista o log de ações, incluindo os eventos que iriam para o PostHog (`posthog: …`). O banco mockado
-fica no localStorage em `he4rt:mock-db:v4`.
+e lista o log de ações. O banco fica em `server/database/hub.sqlite`; `bun run db:fresh` recria com o
+seed, e `/api` mostra as tabelas.
 
 As convenções do projeto estão em [AGENTS.md](./AGENTS.md).
````
