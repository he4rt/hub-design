---
area: validacao
tipo: Funcionalidade
orb: 7K - Validadores
specs: [docs/validation.md]
commit_conferido: c1ac66c
---

# Especializações, pedido em três perguntas e retornos

## O que mudou

- Adicionar especialização: o validador pede uma área ainda não aprovada; a aprovação soma a área. Card de status do pedido e modal de recusa com motivo, justificativa e como melhorar.
- Saída e suspensão do validador com devolutiva neutra.
- O pedido do membro passa a ter três perguntas: o que fez (entrega, cartões de participação e contribuição), em qual área quer feedback e onde o validador deve olhar (focos, dúvida e trecho).
- Recebidas em cards recolhíveis com um único status no cabeçalho.
- Nova seção "Bancos de antes de Validadores" sobre a migração de dados antigos.

## Por quê

Pedidos do Daniel para um feedback mais preciso e para o validador acompanhar a própria atuação. Registro reconstruído do histórico do git, com o horário de autoria do commit em Brasília.

## Specs atualizadas

- docs/validation.md: Resumo, Decisões, Fluxos, Modelo de dados, Telas, Endpoints
