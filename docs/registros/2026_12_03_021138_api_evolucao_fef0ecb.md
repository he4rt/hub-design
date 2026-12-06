---
area: api
tipo: Funcionalidade
orb: Backend relacional com autenticação
specs: [docs/api.md]
commit_conferido: fef0ecb078860ed96d287ebf0ce63ad3381baa28
---

# Capitão por convite, subcapitão, atividade, extensões, brasão e telas refeitas

## O que mudou

O commit “Capitão por convite, subcapitão, atividade, extensões, brasão e telas refeitas” alterou o contrato ou o mapeamento relacional nos arquivos listados abaixo. O patch completo está no commit de origem; este registro limita-se à fronteira da API, sem duplicar a spec de produto de outra orb. `docs/api.md` é criada somente na rodada de 2026-12-06; não existia na data histórica.

## Por quê

Reconstrução histórica a partir do Git, sem atribuir uma nova decisão ao time. O timestamp do nome é a data de autoria real (`%ad`) do commit, convertida para Brasília: 2026-12-03T02:11:38-03:00. A data de commit (`%cI`) é 2026-12-03T05:11:38Z; não substitui a data de autoria nem a data de uma reunião. A reconstrução foi feita em 2026-12-06.

Fonte: [`fef0ecb`](https://github.com/he4rt/hub-design/commit/fef0ecb078860ed96d287ebf0ce63ad3381baa28). O conteúdo abaixo retrata aquela revisão, não garante que a regra histórica continue vigente; o estado atual está nas specs.

## Specs atualizadas

- `docs/api.md`

## Evidência preservada

Arquivos da fronteira da API alterados:

- `server/actions.ts`
- `server/database/schema.sql`

Mensagem original do commit (sem trailers de autoria):

> - Staff convida o capitão; a pessoa aceita ou recusa. Sucessor escolhido no aviso de saída.
> - Votação de subcapitão (inscrição e votação de 7 dias), que assume na saída do capitão.
> - Atividade: aviso aos 10 dias, lugar livre aos 20.
> - Duração em semanas; duas extensões pelo capitão, a terceira em Pedidos.
> - Brasão do squad; aba Histórico em Meu squad; squad inativo mostra o motivo e a ação.
> - Entrega pendente e candidaturas do capitão refeitas, com os números das Regras.
> - Página pública do projeto, entrada em Explorar squads, Teste de entrada, Salvos e perfil.
> - O ícone de ajuda fica só onde explica regra; a seção do AGENTS.md saiu.

```text
server/actions.ts          | 12 +++++--
 server/database/schema.sql | 81 ++++++++++++++++++++++++++++++++++++++++++++--
 2 files changed, 89 insertions(+), 4 deletions(-)
```
