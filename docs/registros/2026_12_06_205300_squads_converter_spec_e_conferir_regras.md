---
area: squads
tipo: Correção da spec
orb: Squads
specs: [docs/squads.md, docs/metricas.md]
commit_conferido: a89bf4f228ae1e9791477fd701e5893dde62fcf8
corrige: 2026_12_05_174823_denuncias_consolidar_decisoes_e_trabalho_parcial_do_mvp_3f904e3
---

# Squads: spec atual, histórico preservado e divergências explícitas

## O que mudou

- A spec segue as seções do modelo de registros, com status, último registro, base conferida e orb responsável.
- O histórico anterior foi reconstruído em 37 registros, a partir dos diffs originais das quatro specs de Squads. O replay reproduziu as quatro versões de `a89bf4f` byte a byte. Os timestamps são os de autoria, em Brasília.
- A conferência de `src/mocks/squads.ts`, `src/mocks/db.ts`, ações de projetos/membros/candidaturas e schema substituiu descrições obsoletas do código: atividade 7/14/3, eleição 7/3/3, saída imediata, sucessão/interino, continuidade do subcapitão, revisão do rascunho, pausa/retomada e realocação por função.
- O modelo registra `decisions` e `squad_delivery_decisions`, sem exigir contexto no formulário de decisão de entrega. Board em Feito só produz entrega se há PR merged; o cenário de webhook perdido explicita essa condição.
- O evento `squad_project_created` inclui staff e capitão; a abertura automática de eleição registra evento. O catálogo próprio de métricas é reconciliado com as chamadas reais, sem mudar contratos de outras orbs.
- Permanecem Em aberto: encerramento direto por `closeProject`/`endProject` sem exigir critérios cumpridos; política de candidaturas/reservas na pausa; prazo curto da sucessão e duração/prorrogação do afastamento ainda sem confirmação. Os valores 2/30/30/7 encontrados no código não viram decisão por estarem implementados.

## Por quê

A spec dizia que fluxos já presentes não existiam e descrevia prazos removidos. Isso confundia regra aprovada, implementação e entrega verificada. A organização atual não aprova propostas nem corrige os bugs do código.

## Specs atualizadas

- `docs/squads.md`: seções atuais, fluxos, regras, modelos, ações, debug, estado na main e Em aberto.
- `docs/metricas.md`: somente eventos dos domínios desta orb.

Fonte da convenção: `docs/registros/README.md`. As decisões anteriores continuam nos registros históricos com o commit original; este arquivo não atribui nova decisão ao time.
