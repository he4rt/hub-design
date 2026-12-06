# API e persistência relacional

| | |
| --- | --- |
| Status | Em uso na main |
| Último registro | 2026_12_06_204854_api_contrato_recibos_e_migracoes |
| Conferido com a main | 2026-12-06, commit a89bf4f |
| Orb responsável | Backend relacional com autenticação |

## Resumo

Backend exploratório em Bun (`Bun.serve`) e SQLite (`bun:sqlite`) que roda junto do Vite. O proxy de `/api` mantém cookies de primeira parte. O contrato de negócio continua nos `actions.ts`; não há uma segunda implementação dos controllers no servidor. O port previsto é para Laravel, com nomes relacionais de tabelas e colunas.

O banco principal guarda contas, perfis e trajetória, Feed, remanescentes do Fórum, Showcase, Mural, Matriz, squads/projetos/entregas, validação, notificações, denúncias e eventos. A existência de tabelas não significa que os lotes parciais do MVP estejam concluídos. Ver [`pendencias-mvp.md`](./pendencias-mvp.md).

Autenticação de produto: [`identidade-e-perfil.md`](./identidade-e-perfil.md) e [`staff.md`](./staff.md). Recorte por audiência: [`privacidade.md`](./privacidade.md). OAuth, GitHub e e-mail: [`integracoes.md`](./integracoes.md).

## Decisões

| Tema | Contrato atual | Fonte |
| --- | --- | --- |
| Stack | Bun + SQLite, sem serviço de banco separado | `server/index.ts`, `server/database/connection.ts` |
| Fonte de escrita | Mesma função exportada por `actions.ts`, executada na API | `vite.config.ts`, `src/mocks/api.ts`, `server/actions.ts` |
| Leitura | Store síncrono abastecido pela resposta da API, lido com `useDb` | `src/mocks/api.ts` |
| Guard | `web` e `admin` independentes; a identidade do ator vem da sessão | `server/auth.ts`, `authorize` |
| Atomicidade | Modelo, recibo de sucesso e intenções GitHub persistem na mesma transação principal | `persist`, `replaceRows`, `enqueueGithubEffects` |
| Recuperação | Recibos por sessão e payload; fila GitHub durável com processamento pelo menos uma vez | `execute`, `server/github-queue.ts` |
| Evolução do banco | Migrar ao abrir, sem recriar os dados existentes | `open`, `migrateSchema` |
| Reset | `db:fresh` é destrutivo e só serve para fixtures descartáveis | `server/database/seed.ts` |
| Métricas | Eventos persistidos localmente, não enviados ao PostHog/Clarity | `src/mocks/analytics.ts` |

## Fluxos

### Leitura e ação

1. Antes do primeiro render, `loadServerState` pede `GET /api/state`. A tela continua lendo `useDb`, sem carregar dados em efeitos de montagem.
2. O plugin Vite envolve exports de `modules/**/actions.ts` e `mocks/github.ts` com `remote`. `mockAction` captura a chamada antes do primeiro `await`, mantém latência/falha simulada/log e envia o corpo `{ module, export, args }`.
3. A API só aceita módulos descobertos pela lista correspondente. O segmento `:name` da URL é descritivo: a função executada vem de `module` e `export`, não desse segmento.
4. `withContext` serializa as ações no processo; `stateFor` lê o relacional, aplica as sessões e os acertos temporais, e o handler refaz permissões/validações.
5. `persist` grava o estado com senhas em bcrypt e intenções externas na transação principal. `syncSession` atualiza os cookies e a sessão conforme o resultado da ação.
6. Sucesso responde `{ output, tracked, state }`. `MockError` responde 422 com `{ message, field, tracked, state }`. O estado também pode mudar numa recusa esperada; não existe rollback automático de toda recusa de negócio. Erros de autorização, de transporte e falhas inesperadas não prometem esse envelope completo.
7. O cliente aplica `state` antes de apresentar o erro. Ao voltar à aba, uma nova leitura entra na mesma fila do cliente, sem cruzar com uma escrita pendente. Não há WebSocket ou envio automático de mudanças a outras abas.

### Resposta perdida e replay

1. O cliente cria um UUID por chamada autenticada fora dos módulos de autenticação e dos webhooks simulados, enviando `Idempotency-Key`.
2. Em falha de rede, tenta uma vez a mesma requisição com a mesma chave. Não repete automaticamente respostas HTTP 4xx/5xx. Dois cliques que criam chamadas novas não compartilham necessariamente a chave; a tela ainda precisa desabilitar a ação enquanto roda.
3. O servidor autoriza antes de procurar o recibo. A chave é opcional no protocolo; sem ela não há deduplicação por recibo.
4. O escopo é o SHA-256 de `[guard, sessionId, userId]`. O payload é o SHA-256 de `JSON.stringify({ module, export, args })`; ordem e representação serializada fazem parte da comparação.
5. Um recibo válido com o mesmo payload devolve o `output` gravado sem reexecutar o handler nem reenviar eventos/intenções GitHub. A resposta inclui o recorte do estado lido naquele momento, não uma cópia antiga do estado.
6. A mesma chave no mesmo escopo com outro payload dá 409. Chave fora do formato UUID dá 400. Outra sessão/guard tem outro escopo.
7. O recibo só é criado no sucesso, na mesma transação do modelo e da outbox GitHub, e vence em 48 horas. Recibos vencidos são removidos quando outro sucesso com chave é persistido. Depois do vencimento, a chamada pode executar de novo.
8. Não recebem recibo: callbacks confiáveis internos (`trusted`), módulos de autenticação, `mocks/github`, download `exportMyData`, chamadas sem sessão autenticada e rotas de debug. Recusa de negócio não grava recibo de sucesso. A exclusão da conta encerra a sessão, então uma repetição posterior pode falhar na autorização antes do replay.

### Efeitos externos

O sucesso local não depende de uma chamada síncrona ao GitHub. `github_jobs` guarda os trabalhos `provision`, `access`, `readme`, `webhook` e `sweep`. O 202 do webhook assinado significa gravação durável, não efeito concluído. A entrega é deduplicada pelo identificador do GitHub.

O claim usa transação imediata, lease de 300 segundos e token de posse. Um lease vencido permite recuperação após interrupção; completar/falhar exige o mesmo token. O retry tem espera exponencial limitada a uma hora, sem limite terminal de tentativas GitHub. Isso não promete exatamente uma execução remota: recursos e acessos são reconciliados. Erros persistidos não guardam corpo privado ou resposta do provedor.

O worker GitHub inicia com a API quando configurado. A varredura de validação roda a cada minuto. O worker opcional de e-mail roda a cada cinco segundos quando Resend está configurado; sua caixa SQLite é separada, com até cinco tentativas. Não há transação distribuída entre banco principal, caixa de e-mail e provedores.

### Migrações e preservação

1. `open()` habilita WAL, chaves estrangeiras e `busy_timeout=5000`; `migrateGithub` cria as tabelas operacionais com `IF NOT EXISTS`.
2. Se já existe `users`, rodam as migrações específicas de conteúdo antes de sincronizar o schema: apresentação do perfil, Feed, capa, remoções, idiomas, Mural, reações, responsabilidades, certificações, revisão da validação e saída do capitão. A ordem está em `server/database/connection.ts`.
3. `migrateSchema` constrói um SQLite em memória com `schema.sql` e compara as definições das tabelas. Cria as ausentes; nas alteradas, copia as linhas para uma tabela temporária, substitui a original e recria índices declarados.
4. Coluna removida sem declaração em `DROPPED` interrompe a migração. Coluna nova `NOT NULL` sem default precisa de `BACKFILL`; consentimento, aprovação ou área nunca são inventados para preencher o passado.
5. A reconstrução do schema roda em transação, com FKs temporariamente desligadas e `foreign_key_check` antes do commit. Uma violação interrompe a transação. As migrações específicas anteriores e a migração posterior de avisos não formam uma única transação global com essa reconstrução.
6. Depois da sincronização, `migrateNotices` copia avisos antigos para `notifications` (inclusive expiração) e retira a tabela legada. A remoção da revisão inicial de validações devolve `in-review` para `draft`, sem inventar aprovação; a saída do capitão converte dados do modelo de aviso antigo conforme sua migração específica.
7. Banco novo sem `users` recebe o schema e o seed. `bun run db:fresh` recria as tabelas e recarrega o seed, apagando os dados anteriores; não é caminho de atualização de um banco existente.

O mecanismo atual não é o runner de migrations versionadas do Laravel: usa schema canônico, migrações específicas e declarações de backfill/descarte. Não há tabela de versões nem comando de rollback. Os registros de documentação em `docs/registros/` não executam DDL.

## Telas e rotas

| Método e rota | Contrato/acesso |
| --- | --- |
| `GET /api/health` | `{ ok, debug }`, sem autenticação |
| `GET /api/state` | Estado recortado para visitante, sessão `web` e/ou `admin` |
| `POST /api/actions/:name` | JSON `{ module, export, args }`, com autorização por módulo/ator |
| `GET /api`, `/api/tables`, `/api/tables/:name` | Explorador e consultas: somente debug + sessão staff; até 200 linhas por tabela |
| `POST /api/debug/state` | Patch de fixtures, somente `HUB_DEBUG=1` |
| `POST /api/debug/reset` | Recarrega seed e encerra sessões, somente debug |
| OAuth, manifest, webhooks, jobs e e-mail | Rotas e controles específicos em [`integracoes.md`](./integracoes.md) |

## Regras

### Identidade e fronteiras

- Módulos `panel-admin` exigem a sessão `admin` de staff/super admin; os demais exigem `web`, salvo ações públicas de autenticação.
- Se o primeiro parâmetro é `userId`, `actorId`, `memberId` ou `validatorId`, ele deve ser o usuário da sessão. As ações ainda conferem propriedade, papel e regra de domínio.
- Fora do debug, `socialLogin` direto do navegador é recusado; a identidade vem do callback OAuth. O vínculo de provedores também vem do callback, exceto LinkedIn declarado.
- Sessões têm id aleatório de 32 bytes, cookie `HttpOnly`, `SameSite=Lax`, `Path=/` e prazo de 14 dias; a API expira a sessão por inatividade. Trocar de identidade gera outra sessão. Não há flag `Secure` no construtor atual do cookie.
- Requisição não GET com `Origin` de host diferente de `x-forwarded-host`, `host` ou URL é recusada. É comparação de host; não é um middleware CSRF completo com token nem uma checagem de origem quando o cabeçalho está ausente. O proxy confiável faz parte da fronteira atual.
- Debug permite personificar contas e alterar fixtures sem os guards normais. Não deve ser habilitado para dados sensíveis nem exposição pública de produção.

### Escrita relacional

- `replaceRows` substitui as linhas do modelo em transação e confere FKs antes de concluir. Tabelas operacionais preservadas: `sessions`, `pending_social_identities`, `login_attempts`, `github_jobs`, `github_resources`, `github_identities`, `action_receipts`.
- A fila em memória serializa os handlers de um processo; ela não é um lock distribuído para múltiplas instâncias. A arquitetura exploratória é de uma API gravando o snapshot relacional.
- A leitura e a gravação precisam acompanhar o schema e `MockDb` juntas. Conquistas/jornada são calculadas dos fatos; não viram contadores editáveis no banco.
- O SQLite principal fica em `server/database/hub.sqlite` ou `DB_PATH`; a caixa de e-mail em `<banco>.mail.sqlite` ou `MAIL_DB_PATH`. Credenciais ficam fora do repositório.

## Modelo de dados

| Recurso | Campos/fronteira |
| --- | --- |
| `action_receipts` | PK `(scope, key)`; `payload_hash`, `output` JSON, `expires_at` em epoch ms. Guarda só o resultado da ação, não todo o estado |
| `sessions` | Guard, usuário (pode ser nulo no cadastro social pendente), IP, agente e datas; cookie só carrega o id |
| `pending_social_identities` | Identidade do provedor aguardando cadastro/vínculo, presa à sessão |
| `login_attempts` | Tentativas/espera por guard e e-mail; não é apagada pela regravação do modelo |
| `github_jobs` | Tipo, chave única de deduplicação, payload, status, tentativas, disponibilidade, lease/token e erro sanitizado |
| `github_resources`, `github_identities` | Recursos reconciliáveis; id numérico GitHub ligado a um usuário local único |
| `profile_revisions` | Autor, coleção, registro, operação, snapshot e data; conteúdo anterior privado de edição/exclusão |
| `squad_delivery_decisions` | Decisão aceita/devolvida, ator, motivo e data; histórico preservado mesmo após reenvio/aceite |
| `analytics_events` | Evento, propriedades e data; histórico relacional sem o limite do log visual |
| Caixa separada | `auth_mail_tokens` (digest/propósito/dono/e-mail/validade/uso) e `auth_mail_outbox` (mensagem, estado e retry) |

Os modelos de domínio completos ficam nas specs responsáveis; `schema.sql`, `read-state.ts` e `write-state.ts` são a fonte concreta do mapeamento. O histórico de decisões de entrega aparece em `SquadDelivery.decisions`; o recorte externo limpa esse histórico. Uma contestação respondida pela reavaliação usa `answered`; não equivale às decisões finais `upheld` e `corrected` da staff. Os ajustes de seus modelos foram encaminhados às responsáveis de `squads.md` e `validation.md`.

## Ações e erros

| HTTP | Caso e mensagem |
| --- | --- |
| 400 | JSON inválido: “O corpo da requisição precisa ser JSON.”; chave inválida: “Idempotency-Key inválida.” |
| 401 | Falta de guard: “Entre no Hub.” ou “Entre na administração.” |
| 403 | Papel/ator incorreto: “Só a administração.” ou “Esta ação é de outra conta.”; host de origem diferente: “Origem não permitida.” |
| 404 | Módulo/export fora do contrato: “Ação desconhecida.”; rota inexistente ou explorador fora do debug: “Rota não encontrada.” |
| 409 | Recibo da mesma chave/escopo com outro payload: “Esta chave já foi usada com outra ação.” |
| 422 | `MockError` da ação, com mensagem de negócio e campo quando houver |
| 500 | Falha inesperada, resposta genérica “Algo deu errado.” |

Recibo não substitui validação nem controle de concorrência do domínio. Em especial, uma chamada sem chave ou com chave nova precisa continuar segura pelas próprias regras da ação.

## Eventos

A API persiste os eventos que os handlers registram em `analytics_events` e retorna os novos em `tracked` para o log do navegador. Replay de recibo devolve `tracked: []`. Não há evento de conversão inventado só porque a rota respondeu 200. O catálogo e os bloqueios de propriedades estão em [`metricas.md`](./metricas.md); PostHog e Clarity não estão integrados.

## Ações de debug

Alt+D mantém latência, falhar próxima ação, mudanças diretas de fixture e reset. O patch tenta preservar campos/linhas que o recorte não enviou à tela, mas é ferramenta de desenvolvimento, não contrato de edição normal. Explorer, manifest e caixa de e-mail precisam também de sessão administrativa. Tokens, payloads GitHub e senhas têm mascaramento específico no explorador; a caixa privada não é exportada no estado.

## Estado na main

- API, persistência, guards, recibos, fila GitHub e migração de bancos existentes estão implementados no snapshot conferido.
- `bun run api` e `bun run dev` rodam separadamente; `amp orb services ensure` sobe os serviços declarados em `.amp/services.yaml`. `API_PORT` deve coincidir com o proxy Vite. Seed padrão usa `password` e não é credencial de produção.
- Há testes HTTP com SQLite descartável para acesso/recibos/e-mails/ciclo de squad e testes da integração GitHub contra servidor fake. Presença desses testes não é evidência de que passaram nesta rodada documental, nem aceite de um provedor real.
- Este documento descreve o backend existente, não declara concluídos os fluxos parciais de produto, configuração de provedores ou implantação em produção.

## Em aberto

- **Aniversários:** `docs/achievements/spec.md`, `validation.md` e `entities.md` do domínio de conquistas prometem repetição anual e `occurrence`. `memberAchievements` calcula apenas o primeiro aniversário de 12 meses desde `onboardedAt`, sem `occurrence`. A regra inicial de 30 dias e a de seis meses existem. Alinhar o contrato/implementação das repetições sem inventar decisão nesta rodada; nenhuma regra foi alterada.
- **Privacidade da enquete:** `answerObjectiveCheckIn` ainda grava `objective` e `progress` no evento. Não confundir com `objectiveProgress` dos posts, já limpo no recorte. Bloqueio registrado em `privacidade.md` e `metricas.md`.
- **Operação além da exploração:** múltiplas instâncias, política de retenção/limpeza operacional, backup/restauração e rollback de schema não têm contrato de produção validado por esta spec. A serialização local e a migração por schema canônico não prometem essas capacidades.
- **Integrações externas:** configuração, credenciais, callbacks, aceite real e entrega de e-mail continuam nos estados definidos em `integracoes.md`; código existente não comprova serviço configurado.
