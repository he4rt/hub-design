# Domínio: validação, áreas, competências, Matriz e conquistas

Documentos de origem: `docs/validation.md` (774 linhas), `docs/competencias.md`,
`docs/achievements/*.md`, parte de `docs/metricas.md`. Etapa 2, exceto conquistas manuais (MVP, sem
etapa) e conquistas automáticas e XP (Etapa 4).

## Modelo

| Entidade | Onde | Campos que importam |
| --- | --- | --- |
| Pedido de habilitação | `ValidatorApplication`, `db.ts:614-639` | área principal e secundária, experiência em orientar, contribuição, links, cargo, empresa, consentimento, decisão com motivo e como melhorar |
| Validador | `Validator`, `db.ts:646-680` | áreas aprovadas, pausa, saída, suspensão, pedido de área nova, última oferta |
| Pedido de validação | `ValidationRequest`, `db.ts:691-722` | brief (contribuição, área, focos, pergunta), status, validador, recusas, conflitos, `supersedesId`, indicação, melhoria |
| Validação | `Validation`, `db.ts:731-758` | snapshot do validador (nome, cargo, empresa), competência, contexto, contribuição, pontos fortes, pontos de melhoria com sugestão, conflito, `insufficientEvidence`, `published`, `readAt` |
| Contestação | `db.ts:793-807` | rodada 1 ou 2, alvo (mesmo validador ou outro), pontos, motivo, decisão |
| Indicação do capitão | `ValidationNomination`, `db.ts:768-787` | convite → aceite cria pedido |
| Matriz | `SkillMatrix`, `db.ts:1350-1364` | autoavaliação privada por área, hoje e meta |
| Enquete do objetivo | `ObjectiveCheckIn`, `db.ts:810-824` | uma por membro por mês |
| Conquista manual | `StaffAchievement`, `AchievementGrant`, `db.ts:1523-1544` | criada, concedida e revogada pela staff, com motivo |

## Fluxo do pedido de validação

```text
 membro com entrega aceita ──pede (brief)──► [queued]
                                                │ distribuição automática: área aprovada, janela < 3,
                                                │ não é o membro, sem conflito de squad, não recusou antes;
                                                │ área principal primeiro, depois quem espera há mais tempo
                                                ▼
                         ┌──recusa com motivo / 3 dias sem resposta──┐
                         ▼                                           │
                     [queued] (frente da fila)              [offered] ─┘
                         ▲                                     │ validador aceita
                         │ conflito / 7 dias sem registro /    ▼
                         │ pausa / saída / suspensão      [assigned] ──staff reatribui──► [assigned]
                         └─────────────────────────────────────┤
                                                               │ registra (rascunho → registrado)
 membro cancela (só em queued) ──► [cancelled]                 ▼
                                                          [recorded] ── privada; o membro lê e decide publicar
```

Contestação: rodada 1 (membro aponta pontos, motivo ≥ 20) gera pedido novo com `supersedesId`; rodada 2
é decidida pelo super admin fora do caso (`upheld` ou `corrected`). Não há rodada 3.

## Regras principais

| # | Regra | Fonte |
| --- | --- | --- |
| V1 | Habilitação: área principal + secundária opcional, só desenvolvimento; LinkedIn e GitHub vinculados, perfil público, cargo e empresa ou "sem vínculo" | `PRODUCT.md:79` |
| V2 | Só staff qualificada pelo super admin aprova, área por área, com roteiro único visível a quem pede | `PRODUCT.md:33, 79` |
| V3 | Recusa com motivo, justificativa e como melhorar; novo pedido 30 dias depois | `PRODUCT.md:79` |
| V4 | Pedir validação exige GitHub e uma entrega aceita que credite o membro | `PRODUCT.md:11`; `validation.md:181` |
| V5 | Uma validação por entrega e área; de novo só com entrega nova ou PR de melhoria | `PRODUCT.md:81` |
| V6 | Janela de 3 abertas (oferecidas + aceitas) por validador; fila única | `PRODUCT.md:80` |
| V7 | Oferta: 3 dias para responder; aceita: 7 dias para registrar; lembrete 24 h antes | `validation.md:254-258, 723` (fixos no código) |
| V8 | Conflito: validador é ou foi de qualquer squad do membro, ou já declarou conflito com ele | `PRODUCT.md:52`; `src/mocks/validation.ts:210-219` |
| V9 | Registro: contexto, contribuição, ≥ 1 ponto forte e ≥ 1 de melhoria com evidência e sugestão; conflito declarado; moderação | `PRODUCT.md:72` |
| V10 | Evidência insuficiente é registrada, mas não leva a "Validado" | `PRODUCT.md:73` |
| V11 | Imutável; chega privada; publicar exige ter lido e perfil público; publica inteira | `PRODUCT.md:72, 76` |
| V12 | Aviso de escopo na adesão, no pedido e em toda validação | `PRODUCT.md:77` |
| V13 | Indicação do capitão é convite; só o aceite cria pedido; sem duplicar na mesma área | `PRODUCT.md:82` |
| V14 | Validador fica indisponível para outro: membro e capitão veem "aguardando outro validador"; motivo só para a staff | `PRODUCT.md:80` |
| V15 | Conquista manual: staff cria, concede e revoga com motivo; não gera XP | `PRODUCT.md:65` |
| V16 | Conquista nunca nasce de recusa nem é visível só para a pessoa | `PRODUCT.md:84` |

Nenhum número da validação é configurável no protótipo; a tela de regras da validação não existe
(`pendencias-mvp.md` § Sem entrega completa).

## Áreas: cinco listas, nenhuma compartilhada

`PRODUCT.md:114`: "As áreas vêm da validação, e as demais telas as seguem." O código tem:

| Lista | Valores | Onde |
| --- | --- | --- |
| Área do perfil | 8 (front, back, full-stack, mobile, qa, devops, data-ai, cybersec) | `src/lib/member-profile.ts:14-23` |
| `VALIDATION_AREAS` | front-end, back-end, mobile | `src/mocks/validation.ts:8` |
| Função de squad (`RoleId`) | as mesmas 3, outro tipo; `CHECK` no schema | `db.ts:278`; `schema.sql:815, 867` |
| Catálogo `project_areas` | liga e desliga só essas 3 | `panel-admin/features/squads/areas/actions.ts:16` |
| Área da Matriz | front-end, back-end, cybersec, qa (sem mobile) | `panel-app/features/matriz/matriz/lib/skills.ts:7-12` |

"Competência" também muda de forma: texto livre "Área: focos" na validação, chave fixa na Matriz,
texto livre no conhecimento declarado. É o item "Competências e Matriz" de `pendencias-mvp.md`.

## Telas do protótipo

| Rota | Quem | O que faz |
| --- | --- | --- |
| `/app/validation` | membro | minhas validações e pedidos, convites de indicação |
| `/app/validation/:validation` | membro | ler, publicar, contestar |
| `/app/validation/requests/create` | membro | pedir validação |
| `/app/validation/nominations` | capitão | indicar membro |
| `/app/validation/validator-application` | membro | pedir habilitação |
| `/app/validation/queue`, `/queue/:request`, `/queue/settings` | validador | ofertas, registro, pausa, saída, área nova |
| `/app/matriz` | membro | autoavaliação (rotulada "teste" no menu) |
| `/admin/validation/validators`, `/queue`, `/records`, `/contestations` | staff | habilitar, reatribuir, ler registros, decidir contestação |
| `/admin/squads/areas` | staff | catálogo de áreas |
| `/admin/community/achievements` | staff | conquistas manuais |

## Dependências

- Squads: entregas aceitas com créditos, funções do projeto, histórico de participação (conflito),
  capitão ativo (indicação).
- Identidade: GitHub, LinkedIn, perfil publicado, cargo e empresa, travas do validador ativo.
- Notificações: tipo `validation`, filtro "Validação" no sino.
- Plataforma: scheduler (o `setInterval` de 60 s vira job), moderação.
- Medição: a North Star depende de `validation_recorded` chegar ao PostHog.

## Defeitos e lacunas deste domínio

- **Evidência insuficiente conta como "Validado"** na jornada, na conquista #61 e na trajetória
  (`src/mocks/achievements.ts:236-238, 309, 399`; `src/lib/trajectory/graph.ts:323-338`). Fere
  `PRODUCT.md:73`. Achado de leitura.
- **O capitão lê a validação privada** do membro indicado (`server/actions.ts:313-315`;
  `nominations/pages/index.tsx:142`). Fere `PRODUCT.md:76`, mas `squads.md:323` diz que o capitão lê o
  resultado. Pergunta Q-VAL-02.
- **Veredito "Confirma a competência / Retorno para crescer"** em validação vinda de indicação
  (`db.ts:762`). Nenhum documento o define, e ele parece aprovação (`PRODUCT.md:72`).
- **Matriz com XP, conquistas na página e senioridade** (`skills.ts:14-20, 90-94`), contra
  `PRODUCT.md:46, 65` e `competencias.md:31`.
- Enquete do objetivo envia a resposta no evento (`panel-app/features/matriz/matriz/check-ins/actions.ts:25`).
  Bloqueio de privacidade já registrado em `pendencias-mvp.md`.
- Roteiro de 4 critérios da habilitação não é gravado; staff aprova só com checkbox por área.
