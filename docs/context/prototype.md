# Como o protótipo funciona e como ele vira Laravel

O protótipo é uma SPA navegável com backend exploratório. Ele serve de **especificação executável**:
telas, regras e nomes de ação. Não é código para copiar; é o comportamento a reproduzir no Laravel.

## Arquitetura

```text
  ┌──────────────────────┐  POST /api/actions/<nome>   ┌───────────────────────────┐
  │ SPA (Vite + React 19)│ ──────────────────────────► │ API Bun (server/index.ts) │
  │ /, /app, /admin      │ ◄────────────────────────── │ guards web e admin        │
  │ useDb(selector)      │  estado recortado por quem  │ server/actions.ts         │
  └──────────┬───────────┘  lê (GET /api/state)        └─────────────┬─────────────┘
             │ mockAction(nome, input, handler)                      │ mesma função do actions.ts
             │ latência, falha simulada, log de debug                │ roda numa transação
             ▼                                                       ▼
  ┌──────────────────────┐                            ┌───────────────────────────┐
  │ Sidebar de debug     │                            │ SQLite (schema.sql,       │
  │ Alt+D, atalhos por   │                            │ nomes de tabela Laravel)  │
  │ tela, log de ações   │                            │ + inbox/outbox GitHub     │
  └──────────────────────┘                            └─────────────┬─────────────┘
                                                                    │ webhooks / REST
                                                      ┌─────────────▼─────────────┐
                                                      │ GitHub App (opcional),    │
                                                      │ OAuth, Resend (opcional)  │
                                                      └───────────────────────────┘
```

- Cada export de um `actions.ts` é uma ação mockada. O plugin do `vite.config.ts` troca a chamada
  local por `POST /api/actions/<nome>`; a API lê o estado, roda o mesmo handler e grava numa transação
  (`AGENTS.md` § Backend).
- A API confere quem age: o primeiro parâmetro (`userId`, `actorId`, `memberId`, `validatorId`) tem
  de ser o usuário da sessão (`server/actions.ts:98-100`).
- A leitura é o estado inteiro recortado por audiência: staff vê tudo, membro vê o dele e o que os
  outros mostram, visitante vê o público (`server/actions.ts:246-372`).
- Ações autenticadas têm chave de idempotência com recibo de 48 h (`README.md` § Persistência).

## Convenções que viram contrato no Laravel

| Protótipo | Laravel | Observação |
| --- | --- | --- |
| `src/modules/<módulo>/features/<grupo>/<feature>/` | `app-modules/<módulo>/src/Features/<Group>/<Feature>/` | Mesma árvore de pastas (`AGENTS.md` § Estrutura) |
| Ação `<módulo>.<recurso>.<verbo>` (verbos REST) | Controller + rota nomeada | `panel-admin.users.destroy` → `UsersController@destroy` |
| `MockError('mensagem')` na ação | `ValidationException` / Form Request | Checagens sempre na ação, nunca na página |
| Tipos em `src/mocks/db.ts` | Data classes passadas como props Inertia (`AGENTS.md` § Mocks) | Datas em ISO 8601 |
| `server/database/schema.sql` | Migrations | Nomes de tabela e coluna já seguem Laravel |
| Guards `web` (`hub_session`) e `admin` (`hub_admin_session`) | Guards `web` e `admin` | Sessões separadas, 14 dias ociosos (`server/auth.ts:21`) |
| `track(evento, props)` grava em `analytics_events` | Evento de domínio + listener PostHog | Não há SDK no protótipo |
| `notify()` / `notifyOnce()` | Notifications (canal `database`) | Só sino; sem e-mail |
| `settle*()` antes de cada leitura | Jobs agendados (Scheduler) | Ver "Relógios" abaixo |
| `useDebugActions` e sidebar de debug | Factories, seeders, testes | Não portar a sidebar |
| `src/components/ui` (Radix) | Componentes do design system | `docs/design-system/` |

## Relógios: o protótipo não tem scheduler de verdade para squads

Todos os prazos de squads (24 h de saída, ofertas, convites, eleição 7/3/3, inatividade, sucessão)
rodam **de forma preguiçosa**, dentro de cada leitura ou ação: `settleSquadPeople`,
`settleMemberExits`, `settleOffers`, `settleInvites`, `settleSubcaptainVotes`
(`server/actions.ts:116-129, 270`). Só a validação tem um `setInterval` de 60 s
(`server/index.ts:18-19`).

No Laravel, cada `settle*` vira um job agendado e idempotente. Isso é trabalho de plataforma que
nenhum documento de produto lista; está no entregável D01.

## O que é real e o que é simulado

| Peça | Estado no protótipo | Evidência |
| --- | --- | --- |
| Senhas bcrypt, sessões, guards, limite de login 5/15 min | Real | `server/auth.ts`, `server/login-throttle.ts` |
| OAuth GitHub | Real quando há credenciais | `server/github.ts:257, 301-341` |
| OAuth Discord e Google | Código escrito, nunca testado com provedor; simulado em debug | `server/social-oauth.ts`; testes só cobrem casos negativos (`social-oauth.test.ts:24-45`) |
| GitHub App (repositório, time, board, webhooks, fila com retry) | Real quando configurado; fake HTTP nos testes | `server/github-*.ts`, `README.md` § GitHub |
| Lista de issues do teste de entrada por label | Só simulada; o webhook não trata `issues` | `server/github-sync.ts:366-397` |
| Leitura de repositório pessoal (Feed, Showcase) | Só repositórios semeados | `src/mocks/repositories.ts` |
| E-mail (reset, confirmação) | Caixa local; Resend opcional | `server/mail.ts`, `README.md` § Recuperação |
| PostHog e Clarity | Ausentes; eventos só na tabela local | `src/mocks/analytics.ts:154-160` |
| Moderação automática | Lista local de poucas palavras | `src/lib/moderation.ts:4`, `src/mocks/squads.ts:517-527` |
| Sincronização com Basement e Job Finder | Ausente; só o campo `origin` e o seed | `src/mocks/db.ts:54-120` |
| Notificações | Só no banco (sino); Mural simula envio por decisão | `src/mocks/notifications.ts`, `docs/mural.md` |

## O que não portar

- `src/modules/design-lab` (`/design-lab/*`): prova de conceito temporária, cerca de 3,6 mil linhas,
  ainda com links para o Fórum (`src/modules/design-lab/routes.tsx:9-11`).
- `src/modules/panel-app/features/community/discussions` (Fórum): substituído pelo Showcase
  (`PRODUCT.md:64`). Lista completa de restos em `contradictions.md` § Fórum.
- Sidebar de debug, atalhos "Entrar como", "Novo usuário" do admin (cria usuários falsos sem aceite de
  termos, `src/modules/panel-admin/features/setup/users/actions.ts:20-43`).
- Migrações de bancos antigos (`server/database/migrate-*.ts`, caminho legado `criterionId` da
  validação): `PRODUCT.md:9` diz que não há base antiga de contas.
- `home_banners` com tipo `partner` (`schema.sql:461`): nenhuma tela lê, e toca o princípio 8.

## Estado do build e dos testes (06/12/2026, depois de `bun install`)

| Comando | Resultado |
| --- | --- |
| `bun run build` | Passa |
| `bun run lint` | 2 avisos: `users-table.tsx:12` (Fast Refresh) e `captain-succession.tsx:37` (`Date.now()` no render). Os mesmos citados em `docs/pendencias-mvp.md` |
| `bun test` | 244 testes, **221 passam, 23 falham** |

`docs/pendencias-mvp.md` diz "os 260 testes passaram". Hipótese: as falhas vêm do ambiente, porque as
suítes HTTP exigem o banco descartável em `.amp/in/orb-backup/` (`tests/notifications.test.ts:29`
recusa outro caminho) e o protótipo foi feito no orb do Amp. Para confirmar: rodar `bun test` dentro
do orb (`amp orb services ensure`) e comparar a contagem.

## Comandos

```sh
bun install
bun run api       # API na porta 3001; HUB_DEBUG=1 liga o modo debug
bun run dev       # Vite com proxy de /api
bun run db:fresh  # recria o SQLite com o seed (apaga os dados)
```

Logins do seed: membro `ana@he4rt.dev`, admin `daniel@he4rt.dev`, senha `password`.
