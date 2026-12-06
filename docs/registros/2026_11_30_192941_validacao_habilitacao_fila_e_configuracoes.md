---
area: validacao
tipo: Funcionalidade
orb: 7K - Validadores
specs: [docs/validation.md]
commit_conferido: a0576cb
---

# Habilitação, fila com ofertas e configurações do validador

## O que mudou

- Habilitação: página do programa antes do formulário, especialização principal e secundária, orientação com medidor, referências e certificações, modal de envio e status do pedido (em análise; recusado com motivo, justificativa, o que melhorar e contagem para pedir de novo; aprovado).
- Fila: o pedido é oferecido ao validador, que lê num painel lateral antes de aceitar ou recusar com motivo; a recusa devolve o pedido à fila e ele não volta ao mesmo validador. Listas separadas de pedidos na fila e aceitos para validar.
- Configurações do validador: áreas entre as aprovadas, pausa e saída pedidas com motivo e aprovadas pela staff.
- A spec ganha "Aviso de escopo", "Roteiro de aprovação", "Distribuição (funil)", "Motivos de recusa" e "Estado do protótipo".

## Por quê

Rodadas de decisão do Daniel sobre o fluxo do validador. Registro reconstruído do histórico do git, com o horário de autoria do commit em Brasília.

## Specs atualizadas

- docs/validation.md: Decisões, Fluxos, Telas, Endpoints, Estado do protótipo
