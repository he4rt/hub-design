---
area: api
tipo: Correção da spec
orb: Backend relacional com autenticação
specs: [docs/api.md]
commit_conferido: a89bf4f228ae1e9791477fd701e5893dde62fcf8
---

# Contrato documentado da API, recibos e migrações

## O que mudou

`docs/api.md` passa a existir para fechar a ausência de spec própria identificada na auditoria. Não é criação de um backend novo: o backend já está na main. Documenta transporte dos actions, guards/ator, recorte das respostas, serialização local, atomicidade principal e seus limites, recibos UUID por guard/sessão/payload, validade de 48h, replay, conflito 409, exceções, retry do cliente e inbox/outbox GitHub.

Também documenta migrações de conteúdo antes do schema canônico, reconstrução transacional com `BACKFILL`/`DROPPED`, conferência de FKs, preservação de tabelas operacionais e caráter destrutivo de `db:fresh`. O mecanismo exploratório não é falsamente descrito como runner versionado/rollback do Laravel. Os 44 registros `api_evolucao_*` ligam cada alteração anterior dos arquivos centrais da API/schema a seu commit real, sem fingir que esta spec já existia naquela data.

### Correções cruzadas da auditoria

- **Delivery.decisions:** a API já persiste as decisões append-only em `squad_delivery_decisions`; reenvio e aceite preservam o histórico exibido por `DeliveryHistory`. O recorte externo apaga esse histórico. O modelo de `docs/squads.md` omitia o campo. O contrato aparece no Modelo de dados da API e a atualização da spec de domínio foi encaminhada à [orb Squads](https://ampcode.com/threads/T-01a213c5-63c4-7280-a124-905c7e247f75), sem editar seu arquivo.
- **Contestation.answered:** a reavaliação registrada responde a primeira rodada usando `answered`, distinto de manter (`upheld`) ou corrigir/reenviar (`corrected`) pela staff. O modelo de `docs/validation.md` omitia esse estado. O contrato aparece nesta spec e a correção foi encaminhada à [orb Validadores](https://ampcode.com/threads/T-01a228b5-453f-747e-8735-f6823fced530).
- **Aniversários:** Em aberto registra que as specs de conquistas prometem repetição anual/`occurrence`, mas `memberAchievements` só calcula o primeiro aniversário. Não foi alterado cálculo, não foi decidido remover a repetição e não foram editadas as specs da integradora.

## Por quê

O README não era uma spec completa dos recibos, de migrações e dos limites da transação. A [convenção aprovada](https://ampcode.com/artifacts/modelo-de-documentacao-do-hub-fa2e2fd4-1443-47d3-92cf-9119f98f816d) exige estado atual por domínio e correção documental rastreável sem mudar specs de outra orb.

## Specs atualizadas

- `docs/api.md`: spec nova, em todas as seções aplicáveis do modelo.
- `docs/squads.md` e `docs/validation.md`: omissões encaminhadas às responsáveis; este lote não modifica esses arquivos nem declara as correções delas entregues.
