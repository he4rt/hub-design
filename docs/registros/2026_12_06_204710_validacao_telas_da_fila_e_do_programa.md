---
area: validacao
tipo: Correção da spec
orb: 7K - Validadores
specs: [docs/validation.md]
commit_conferido: a89bf4f
---

# Telas da fila, das configurações e do programa

## O que mudou

Na tabela de telas:
- Quero validar: a apresentação do programa antes do formulário ("Quero me candidatar", `?etapa=pedido`) e o campo "Como você já contribuiu com a comunidade?" (80–800 caracteres).
- Fila do validador: as abas "Fila do validador" e "Validações enviadas" (`?aba=historico`), o botão Configurações e os estados de validador suspenso e de saída aprovada.
- Nova linha para Configurações do validador (`/app/validation/queue/settings`): áreas de especialidade com o pedido de especialização, pausa e saída.

## Por quê

Auditoria de 06/12: o código da main já tinha essas telas desde `a0576cb`, `c1ac66c` e `160ee3a`, e a tabela não as listava.

## Specs atualizadas

- docs/validation.md: Telas e rotas › Membro e validador
