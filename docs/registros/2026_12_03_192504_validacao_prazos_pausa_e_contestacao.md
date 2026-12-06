---
area: validacao
tipo: Funcionalidade
orb: 7K - Validadores
specs: [docs/validation.md]
commit_conferido: 160ee3a
---

# Prazos, pausa, contestação em duas rodadas e aprovação por área

## O que mudou

- Oferta com prazo de 3 dias e registro com 7, lembrete 24 h antes e devolução à fila.
- Pausa devolve na hora os pedidos do validador e descarta rascunhos.
- Contestação em duas rodadas; a segunda vai para a staff.
- Aprovação por área só pela staff qualificada; Validações registradas no lugar da revisão das 5 primeiras.
- Aviso quando nenhum validador da área está disponível; perfil travado enquanto a pessoa valida; contribuições com a comunidade no pedido para validar.
- Spec: pedidos do membro passam a permitir pedir de novo no mesmo projeto depois de concluído; "Estado do protótipo" reescrito.

## Por quê

Respostas do Daniel (R1 a R5) na revisão de ponta a ponta do fluxo. Registro reconstruído do histórico do git, com o horário de autoria do commit em Brasília.

## Specs atualizadas

- docs/validation.md: Decisões (Pedidos do membro), Pedido de validação, Estado do protótipo
