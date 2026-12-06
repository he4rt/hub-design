---
area: showcase
tipo: Decisão
orb: Showcase
specs: [docs/showcase.md]
commit_conferido: a89bf4f
---

# Spec do Showcase no modelo de registros

## O que mudou

`docs/showcase.md` passa a mostrar só o estado atual, com a tabela de cabeçalho (status, último registro, conferência, orb) e as seções na ordem do modelo: Resumo, Decisões, Fluxos, Telas e rotas, Regras, Modelo de dados, Ações e erros, Eventos, Ações de debug, Estado na main, Em aberto. A política inteira (princípios, P1 a P9, edição e exclusão, R1 a R3, V1 a V4, M1 a M3, comportamento esperado, responsabilidades e princípio para casos novos) entrou em Regras, sem cortes. A nota "Estado em 05/12" virou a seção Estado na main, e as decisões operacionais pendentes e a ordem de implementação foram para Em aberto. O histórico passa a ser estes registros, reconstruídos do `git log` com o horário de Brasília de cada commit.

## Por quê

O Daniel aprovou o [modelo de documentação do Hub](https://ampcode.com/artifacts/modelo-de-documentacao-do-hub-fa2e2fd4-1443-47d3-92cf-9119f98f816d) e pediu que todas as specs o sigam, sem perder nada.

## Specs atualizadas

- docs/showcase.md: reorganizada no modelo
