---
area: feed
tipo: Correção da spec
orb: Feed da comunidade
specs: [docs/feed.md]
commit_conferido: a89bf4f
corrige: 2026_12_05_174823_feed_enquete_mensal_substitui_a_pergunta
---

# A resposta sobre o objetivo não sai para os outros

## O que mudou

- **Em aberto:** sai o item "A API entrega `objectiveProgress`", que dizia: "A tela só mostra a resposta ao autor, mas o estado que a API manda para os outros membros ainda traz o campo. O `PRODUCT.md` diz que ninguém mais a vê."
- **Quem vê o quê:** na linha "Resposta sobre o objetivo", a coluna Staff passa de "A tela não a mostra" para "Não. A API a zera no estado dos outros e nas versões antigas entregues à staff".
- **Edição e exclusão:** "Mudar o texto (ou a resposta do objetivo) marca \"editado\"" vira "Mudar o texto marca \"editado\"", porque a pergunta saiu do formulário.
- **Erros esperados:** a linha "Objetivo sem resposta | \"Escolha quanto isso aproximou você do objetivo.\"" passa a dizer que o erro não ocorre mais desde `3f904e3`, guardando a mensagem antiga.
- Não muda o problema do check-in mensal: `answerObjectiveCheckIn` ainda manda objetivo e progresso no evento (ver `metricas.md` e "Ainda não implementado").

## Por quê

Em a89bf4f, `server/actions.ts::viewState` zera `objectiveProgress` para quem não é o autor, e também nas revisões entregues à sessão de admin (linhas 279 e 321). Aviso da thread de privacidade (T-01a1ff08) em 06/12, conferido no código.

## Specs atualizadas

- docs/feed.md: Regras (Edição e exclusão, Quem vê o quê), Ações e erros (Erros esperados), Em aberto
