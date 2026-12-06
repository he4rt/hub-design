---
area: notificacoes
tipo: Correção da spec
orb: 7K - Validadores
specs: [docs/notificacoes-e-ajuda.md]
commit_conferido: a89bf4f
corrige: 2026_12_05_174823_notificacoes_consolidacao_do_mvp
---

# Painel de avisos da fila já removido

## O que mudou

- Sai da tabela de rotas a linha do painel "Avisos da validação" em `/app/validation/queue` (`notices-panel.tsx`, que não existe mais).
- "Quem vê o quê" passa a dizer que os avisos da validação ficam no sino, com o filtro "Validação".
- O preâmbulo, a seção "Avisos da validação, sem painel duplicado", Eventos e Estado na main deixam de tratar a retirada do painel e o filtro como parciais: estão na main desde `5122d2b`; falta a verificação integrada.

## Por quê

Auditoria de 06/12: a spec ficou atrás do commit `5122d2b`.

## Specs atualizadas

- docs/notificacoes-e-ajuda.md: preâmbulo, Telas e rotas, Regras, Eventos, Estado na main
