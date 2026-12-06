# Fórum (legado)

| | |
|---|---|
| Status | Legado |
| Último registro | 2026_12_06_205300_forum_spec_legada |
| Conferido com a main | 2026-12-06, commit a89bf4f |
| Orb responsável | Documentação MVP (integração) |

## Resumo

O Fórum foi o espaço de perguntas e respostas do protótipo (`/app/discussions`). O Showcase o substituiu
(`PRODUCT.md`, Comunidade; decidido em 3f904e3). **Nada aqui é escopo aprovado:** esta spec só descreve o
que restou no código, para que quem for alinhar os remanescentes saiba o que existe. Não use este texto
como regra do produto nem crie tela nova a partir dele.

## Decisões

| Tema | Decisão | Origem |
| --- | --- | --- |
| Substituição | O Showcase substitui o Fórum; rotas e textos antigos de discussão que restem no código não são escopo aprovado | `PRODUCT.md`, 3f904e3 |
| Remanescentes | Alinhar os remanescentes é pendência técnica, não nova decisão sobre manter o Fórum | `docs/feed.md`, `docs/pendencias-mvp.md` |
| Eventos | `discussion_*` são remanescentes do Fórum, não escopo do MVP | `PRODUCT_METRICS.md`, `docs/metricas.md` |

## Telas e rotas

Todas em `src/modules/panel-app/features/community/discussions/`, no `AppLayout` largo.

| Rota | O que faz | Página |
| --- | --- | --- |
| `/app/discussions` | Lista com busca, filtro por status (ex.: sem resposta) e categoria | `pages/index.tsx` |
| `/app/discussions/new` | Abrir discussão; aceita `?post=` e `?project=` para ligar o contexto | `pages/create.tsx` |
| `/app/discussions/:discussionId` | Discussão, respostas e a solução marcada | `pages/show.tsx` |
| `/app/discussions/:discussionId/feedback` | Protótipo de retorno a um projeto com modelos em Markdown | `pages/feedback.tsx` |

Entradas que ainda levam ao Fórum:

- \"Tirar dúvida no Fórum\" no menu do projeto compartilhado no Feed (`feed/components/post-card.tsx`).
- `/app/projects/:projectId` redireciona à conversa do projeto (`feed/pages/project.tsx`), para links antigos.
- O app não tem item de menu para o Fórum; só o `design-lab` mostra um.
- No perfil, o link antigo `?aba=forum` leva à aba Showcase.

## Regras

- Visitante lê; abrir discussão, responder e marcar solução exigem sessão.
- Categorias: Dúvida, Discussão técnica e Aprendizado (`modules/panel-app/lib/discussions.ts`).
- Contexto opcional: um squad, um projeto de squad ou uma publicação do próprio autor. Só dá para ligar
  uma publicação que o autor compartilhou no Feed ou mostrou no perfil (`canLinkPost`).
- A conversa de um projeto pessoal herda o acesso de membro da publicação, nunca a escolha de perfil
  público dela (`src/lib/discussions.ts`, `canReadDiscussion`); a API recorta o estado com a mesma regra.
- Sem curtidas nem votos: o autor marca a resposta que resolveu, e só ele marca ou desmarca.
- Título com pelo menos 10 caracteres, texto com 20, resposta com 10.
- Título, texto e resposta passam pela moderação automática.

## Modelo de dados

- `Discussion` (`src/mocks/db.ts`): `id`, `title`, `category`, `authorId`, `body`, `createdAt`,
  `context` (`{ type: 'squad' | 'project' | 'post', id }` ou nulo), `replies`, `solvedReplyId`.
- `DiscussionReply`: `id`, `authorId`, `body`, `createdAt`.
- Tabelas `discussions` e `discussion_replies` em `server/database/schema.sql`.

## Ações e erros

| Ação | Função | Erros esperados |
| --- | --- | --- |
| `panel-app.discussions.store` | `createDiscussion` | sem sessão; título curto; sem categoria; texto curto; contexto que não existe; publicação que não é do autor ou não é visível; moderação |
| `panel-app.discussions.replies.store` | `replyToDiscussion` | sem sessão; discussão indisponível; resposta curta; moderação |
| `panel-app.discussions.solution.update` | `setDiscussionSolution` | sem sessão; discussão inexistente; quem não é o autor; resposta de outra discussão |

## Eventos

`discussion_created`, `discussion_replied` e `discussion_solution_changed`, com as propriedades em
`docs/metricas.md`. Não fazem parte do contrato do MVP.

## Ações de debug

- Fórum: gerar 30 discussões, esvaziar o fórum, mostrar só as sem resposta, buscar com e sem resultado.
- Discussão: abrir com solução, sem resposta, inexistente, dúvida de projeto com e sem documentos, gerar
  20 respostas, ver como visitante, entrar para responder.
- Nova discussão: dados válidos, título curto, título e texto ofensivos, abrir a partir de publicação ou
  projeto, vincular projeto pessoal, ver como visitante.
- Retorno: preencher retorno construtivo ou curto, trocar modelo.

## Estado na main

Todo o código acima está na main e funciona, mas fora do escopo aprovado.

## Em aberto

- Revisar rotas, links, eventos e cópia de Fórum ainda no código, como pede `docs/pendencias-mvp.md`:
  retirar ou levar ao Showcase. Isso depende de decisão do time sobre o destino das discussões semeadas.
