---
area: showcase
tipo: Correção da spec
orb: Showcase
specs: [docs/showcase.md]
commit_conferido: a89bf4f
corrige: 2026_11_30_171503_showcase_spec_da_politica
---

# Denúncia (M1) e modelo de denúncias

## O que mudou

M1 dizia que Denunciar estava pendente e propunha `panel-app.showcase.reports.store`, `panel-admin.showcase.reports.update` e a tabela `showcase_reports`. Na main, Denunciar já aparece no topo do projeto e nos retornos dos outros, pelo canal geral: diálogo `ReportDialog`, ação `panel-app.reports.store`, tabela `reports` com `target_type` `showcase-project` ou `showcase-feedback`, fila `/admin/community/reports` e decisão `panel-admin.reports.decision.store`. A spec descreve isso; a proposta `showcase_reports` e as duas ações próprias saíram; `showcase_report_created` deu lugar a `report_created`; "Denúncia enviada" e "Denúncia analisada" passaram a Feito; M3 aponta a fila geral e deixa pendentes ajuste, ocultação, remoção, restrição e histórico. O texto da política em M1, com os cinco motivos, continua; a diferença de motivos entrou em Em aberto.

## Por quê

Auditoria de 2026-12-06: o M1 e o modelo `showcase_reports` estavam desatualizados em relação ao código.

## Specs atualizadas

- docs/showcase.md: M1, M3, Comportamento esperado, Modelo de dados, Ações e erros, Eventos, Em aberto
