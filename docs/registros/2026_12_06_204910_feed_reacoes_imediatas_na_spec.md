---
area: feed
tipo: Correção da spec
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: a89bf4f
corrige: 2026_12_04_184342_feed_spec_do_feed
---

# Reações imediatas

## O que mudou

- **Regras > Reações:** a reação aparece no clique, antes da resposta da API, e só volta se a ação falhar; um segundo clique na mesma reação durante o envio é ignorado.
- **Erros esperados:** a regra "Um botão que dispara ação fica desabilitado enquanto ela roda" ganha a exceção das reações.

## Por quê

O comportamento existe desde `8af54a1` (`useOptimistic` em `reaction-bar.tsx`, conferido em a89bf4f), e a spec não o descrevia. A orb do Mural apontou o mesmo atraso em `2026_12_06_204600_mural_correcao_da_spec`.

## Specs atualizadas

- docs/feed.md: Regras (Reações), Ações e erros (Erros esperados)
