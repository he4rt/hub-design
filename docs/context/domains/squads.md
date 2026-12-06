# Domínio: squads

Documentos de origem: `docs/squads.md` (1.200 linhas), parte de squads de `docs/integracoes.md`.
Etapa 2. É o domínio mais extenso do protótipo: `src/mocks/squads.ts` tem 1.968 linhas.

**Aviso de fonte:** `docs/squads.md` está atrás do código em cerca de 12 pontos marcados "decidido em
04/12, ainda não implementado" que o código já faz (ver `../contradictions.md` § Documento atrasado).
Use as seções `## Decisões` de `docs/squads.md` e o `PRODUCT.md` como intenção, e o código como estado.

## Modelo

| Entidade | Tabela | Campos que importam |
| --- | --- | --- |
| Squad | `squads` (`schema.sql:619`) | `captain_id` (nulo = Vacancy), `subcaptain_id`, brasão, `status active \| inactive` |
| Projeto | `projects` (`:642`) | `status draft \| provisioning \| active \| paused \| ended`, objetivo, público, escopo, `duration_weeks ∈ {4,6,8,12}`; índice único: um projeto não encerrado por squad (`:677`) |
| Função do projeto | `project_roles`, `project_role_criteria` | área, lugares, critérios com `essential` |
| Critério de aceite, definição de pronto | tabelas filhas de `projects` | checklist do encerramento |
| Teste de entrada | `entry_tests` (`:846`) | PK `user_id`: um por pessoa, para sempre |
| Candidatura | `squad_applications` (`:859`) | 8 estados, função, evidência por critério, retorno, convite GitHub |
| Participação | `squad_memberships` (`:810`) | função, saída agendada, quem seguiu do projeto anterior, inatividade |
| Entrega | `squad_deliveries` + créditos | nasce de PR merged ligado a um card |
| Log do squad | `squad_log_entries` | permanente |
| Regras | `squad_rules`, `squad_rule_changes` | números configuráveis, com histórico |
| Capitania | convites, saídas, afastamentos, votações de subcapitão | |

## Máquinas de estado

**Projeto**

```text
 capitão cria ──► [draft] ──staff aprova checklist (5 itens)──► [provisioning]
 staff cria ─────────────────────────────────────────────────► [provisioning]
                                                                     │ webhook: repo, time e board criados
                                                                     ▼
                  ┌──────────── staff retoma (precisa capitão) ── [active] ◄──┐
                  ▼                                                  │        │
              [paused] ◄──staff pausa (só sem capitão)───────────────┘        │
                                                                     │        │
              capitão pede encerramento ──► staff confere critérios ─┤        │
                                              devolve com o que falta┴────────┘
                                                                     ▼ aprova
                                                                 [ended]
  Sem caminho de recusa do rascunho: ProjectReview só tem 'pending' | 'approved'.
```

**Candidatura**

```text
 [pending] ──capitão aceita (lugar livre na função)──► [accepted, convite GitHub pendente]
    │  │                                                    │ membro aceita convite (webhook)
    │  └──capitão põe em espera──► [waitlisted] ──oferta──► [offered] ──membro confirma──┘
    │                                   ▲                      │ 3 dias sem resposta
    │                                   └──────────────────────┘
    ├──capitão recusa (retorno ≥ 30)──► [declined]
    ├──membro desiste──► [withdrawn]
    └──projeto encerra──► [ended] ("Projeto encerrado", não é recusa)
 convite GitHub sem aceite em 7 dias e reenvio usado ──► [invite-expired]
 aceito + convite aceito ──► participação ativa (squad_joined)
```

**Teste de entrada:** nenhum → `open` (PR aberto em repositório da organização) → `approved` (merged
por alguém da staff) ou `closed` (fechado sem merge; um PR novo reabre). Vale para sempre e para
qualquer squad (`PRODUCT.md:51`).

**Entrega:** PR merged ligado a card → `pending` → `accepted` (merge do capitão com todos os créditos
declarados) ou `returned` (capitão devolve).

## Números do domínio

| Regra | Valor | Configurável? | Decidido? | Fonte |
| --- | --- | --- | --- | --- |
| Prazo da staff para aprovar projeto do capitão | 3 dias | sim (`staff_request_days`) | sim | `PRODUCT.md:51` |
| Pessoas por squad, capitão incluso | 8 | sim | sim | `squads.md` § POCs |
| Critérios por função / essenciais | até 5 / 1 a 2 | sim | sim | `squads.md` |
| Apta | todos os essenciais + metade dos desejáveis, arredondando para cima | não | sim | `PRODUCT.md:51` |
| Retorno de decisão | ≥ 30 caracteres | não | sim | `squads.md` |
| Janela de candidatura | 3 por lugar, máx. 15, máx. 30 dias | sim | sim | `squads.md:444` |
| Oferta de lugar / convite GitHub | 3 dias / 7 dias + 1 reenvio | sim | sim | `squads.md:488` |
| Saída do membro | 24 h para desfazer | sim | sim | `PRODUCT.md:99` |
| "Não vou continuar" no projeto novo | 3 dias | sim | sim | `PRODUCT.md:100` |
| Inatividade | aviso 7, liberação 14, resposta 3 | sim | sim | `PRODUCT.md:101` |
| Eleição do subcapitão | 7 / 3 / 3 dias | sim | sim | `PRODUCT.md:104` |
| Bloqueio de quem pausou | 14 dias | sim | sim | `PRODUCT.md:103` |
| Projeto sem capitão vai ao acompanhamento | 14 dias | sim | sim | `squads.md:662` |
| Extensões sem staff | 2, de 1 a 4 semanas | sim | sim | `squads.md:388-396` |
| Prazo de cada passo da sucessão | 2 dias | sim | **não**: sugestão | `squads.md:1176` |
| Duração e prorrogação do afastamento | 30 + 30 | sim | **não**: exemplo | `squads.md:1180` |
| Lembrete de projeto pausado | 7 dias | sim | **não**: valor de implementação | `pendencias-mvp.md` |

## Telas do protótipo

| Rota | Quem | O que faz |
| --- | --- | --- |
| `/squads`, `/squads/:squad`, `/squads/:squad/projects/:project` | visitante | catálogo (filtro Inativos), página do squad e do projeto, log |
| `/app/squads/entry-test` | membro | teste de entrada, sugerir issue |
| `/app/squads/applications` | membro | minhas candidaturas, confirmar oferta, desistir |
| `/app/squads`, `/app/squads/:squad` | membro, capitão | meu squad: saída, capitania, subcapitão, inatividade, encerramento, extensão |
| `/app/squads/:squad/board`, `/history` | membro | board (leitura) e log |
| `/app/squads/:squad/applications[/:id]` | capitão | decidir candidaturas, ofertas, convites |
| `/app/squads/:squad/deliveries[/:id]` | capitão | aceitar ou devolver entregas |
| `/app/squads/:squad/projects/create`, `/:project/edit` | capitão | rascunho de projeto, configurações |
| `/app/squads/:squad/projects/:project/applications/create` | membro | candidatar-se a uma função |
| `/admin/squads`, `/create`, `/:squad`, `/:squad/projects/create` | staff | criar squad e projeto, capitão, sucessão, pausa, remover e realocar |
| `/admin/squads/entry-tests`, `/requests`, `/rules`, `/areas` | staff | teste de entrada, Pedidos, Regras, catálogo de áreas |
| `/admin/system/github` | staff | sincronização com o GitHub |

## Dependências

- Identidade: GitHub vinculado (ID numérico), aceite do código de conduta.
- Validação: áreas da validação viram funções; histórico de squad define conflito; entregas aceitas
  são a base do pedido de validação; o capitão indica para validação.
- Notificações: 9 tipos (`application-decided`, `seat-offered`, `inactivity-message`,
  `captain-invited` e outros).
- Plataforma: scheduler para todos os prazos; GitHub App com webhooks.

## Lacunas deste domínio

- Página de preparação para o squad (material do teste de entrada): **não existe** (`squads.md:246`),
  e é item da Etapa 1 (`PRODUCT.md:150`).
- Rascunho do capitão sem recusa nem devolução; o capitão não edita o rascunho
  (`panel-app/features/squads/squads/projects/actions.ts:153` exige `active`).
- Proteção de branch, merge só pelo time de capitães e rodízio de revisores: ausentes em `server/`
  (`squads.md:196-198`).
- Lista de issues do teste de entrada: só simulada.
- Catálogo de funções preso a 3 áreas por `CHECK` no schema (`schema.sql:815, 867`), contra
  "ajustável pela staff" (`PRODUCT.md:51`).
- Encerramento direto pela staff não confere critérios (`panel-admin/features/squads/squads/actions.ts:373`),
  contra `squads.md:339`.
