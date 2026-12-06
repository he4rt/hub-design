---
area: docs
tipo: Correção da spec
orb: Documentação MVP (integração)
specs: [README.md]
commit_conferido: a89bf4f
---

# README: Discord e Google usam OAuth quando configurados

## O que mudou

O README dizia: "GitHub usa OAuth quando configurado; Discord e Google são simulados somente em debug." Agora diz que GitHub, Discord e Google usam o OAuth do provedor quando configurados (`server/github.ts` e `server/social-oauth.ts`), que sem as credenciais Discord e Google ficam no diálogo simulado do modo debug, e que a configuração e o aceite real nos provedores continuam pendentes.

## Por quê

O commit a785773 (2026-12-04 21:06:24) implementou o login e o vínculo com Discord e Google pelo OAuth do provedor. Apontado pela orb Backend relacional com autenticação na auditoria de 06/12.

## Specs atualizadas

- README.md: lista de ambientes, item /app
