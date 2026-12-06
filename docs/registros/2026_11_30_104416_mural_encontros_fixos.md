---
area: mural
tipo: Funcionalidade
orb: Mural de comunicados
specs: []
commit_conferido: fa0ecfb
---

# Encontros fixos no formulário de publicar

Registro reconstruído do commit fa0ecfb.

## O que mudou
- Ao publicar um evento, o formulário oferece Evento avulso, Reunião semanal (segunda, 21h), Aulão semanal (quarta, 19h) e Pub da He4rt (último sábado do mês, 18h, a partir de 01/01/2027).
- Um encontro fixo preenche a próxima data no horário de Brasília, a duração, a Twitch e o texto com o convite do Discord. A lista fica no código (`mural/lib/fixed-events.ts`), sem tabela.
- O Mural mostra só os posts: a agenda fixa, o calendário e a contagem para a Conf foram desfeitos a pedido do Daniel.
- O Feed ficou só com a proposta contextual: saíram a POC A, o seletor "Proposta em teste" e os atalhos de debug dela.

## Por quê
O Daniel quis manter a automação dos eventos fixos só na aba de criar postagem, sem mostrá-los no Mural.

## Specs atualizadas
- Nenhuma: a spec ainda não existia.
