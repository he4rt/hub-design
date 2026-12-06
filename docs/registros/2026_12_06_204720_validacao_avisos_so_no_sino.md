---
area: validacao
tipo: Correção da spec
orb: 7K - Validadores
specs: [docs/validation.md]
commit_conferido: a89bf4f
corrige: 2026_12_04_094208_validacao_avisos_no_sino
---

# Avisos da validação só no sino

## O que mudou

Estado na main deixa de dizer que os avisos também aparecem num painel lateral aberto pela fila: esse painel saiu em `5122d2b`. Os avisos estão só no sino, com o filtro "Validação" em `/app/notifications`. Em "Decidido em 04/12", os avisos apenas no sino deixam de ser "código parcial": falta só a verificação integrada.

## Por quê

Auditoria de 06/12: a spec ficou atrás do commit `5122d2b`.

## Specs atualizadas

- docs/validation.md: Estado na main
