---
area: feed
tipo: Funcionalidade
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: bc1738f
---

# Home do Feed revisada depois das revisões no portal

## O que mudou

- As reações abrem por um botão "Reagir" com um resumo curto; quem vê as contagens é escolhido no formulário e no menu da publicação.
- O card mostra a linha do autor e selos, tempo relativo e data curta; nome e foto abrem o perfil.
- "Nova publicação" abre como dialog sobre o Feed; `/app/feed/new` leva até ele.
- Comunicados oficiais da He4rt Developers podem ser fixados, e uma faixa rotulada mostra avisos da comunidade ou de parceiros.
- O Feed mostra só a comunidade; as publicações próprias e as salvas ficam no perfil.
- O app ganha a navegação lateral recolhível.

## Por quê

Revisões feitas no portal (o commit diz "after the portal reviews").

## Specs atualizadas

Registro reconstruído do commit `bc1738f` ("feat: rework the feed home after the portal reviews"), na rodada de migração para o modelo de registros. A spec só passou a existir em 04/12; o estado que este commit produziu está refletido em `docs/feed.md` até onde continua valendo.
