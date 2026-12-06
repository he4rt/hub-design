---
area: feed
tipo: Funcionalidade
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: bcb45e4
---

# Salvos sai do perfil e vira página do Feed

## O que mudou

- Salvos é uma ferramenta de leitura do Feed, em `/app/saved`, aberta por um botão discreto ao lado de "Nova publicação". No celular, as duas ações dividem a linha do título.
- Uma publicação do Feed só chega ao perfil, Trajetória incluída, quando o autor marca "Mostrar no perfil".

## Por quê

O perfil não deve repetir o Feed (texto do commit).

## Specs atualizadas

Registro reconstruído do commit `bcb45e4` ("feat: profile with Fórum tab, discreet cover and Salvos in the Feed"), na rodada de migração para o modelo de registros. A spec só passou a existir em 04/12; o estado que este commit produziu está refletido em `docs/feed.md` até onde continua valendo.
