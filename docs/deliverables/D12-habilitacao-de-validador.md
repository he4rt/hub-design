# D12 · Habilitação de validador

| Campo | Valor |
| --- | --- |
| Onda | 3 · Trabalho validado |
| Etapa do `PRODUCT.md` | 2 |
| Corte proposto | Núcleo |
| Depende de | D04 (perfil público, LinkedIn, GitHub), D05 (staff qualificada), D06 (áreas) |
| Perguntas | Q-VAL-06 (roteiro gravado), Q-VAL-15 (aviso de escopo na adesão), Q-VAL-18 (contribuição obrigatória), Q-ID-03 (LinkedIn) |
| Estado no protótipo | Feito, sem o roteiro de critérios gravado |

## Objetivo

Sem validadores habilitados, nenhuma validação acontece e a North Star fica em zero. Este entregável
cria o caminho de quem quer validar até a aprovação por área, com recusa que ensina.

## Escopo

**Núcleo**
- Pedido: área principal e secundária opcional (só desenvolvimento), por que quer validar, experiência
  em orientar (200 a 1.200 caracteres), links e certificações, cargo e empresa ou "sem vínculo
  atual", consentimento. Exige GitHub e LinkedIn vinculados e perfil publicado; dados que faltam no
  perfil são preenchidos no formulário e gravados no perfil.
- Roteiro único de critérios visível a quem pede e usado por quem decide (Q-VAL-06).
- Staff qualificada aprova por área ou recusa com motivo, justificativa e como melhorar (cada um com
  ≥ 30 caracteres); novo pedido só 30 dias depois da recusa.
- Validador aprovado ganha travas: não despublica o perfil nem desvincula GitHub e LinkedIn (D04).
- Super admin dá e tira a qualificação de habilitar.

**Fora**
- Pedido de área adicional, pausa, saída, suspensão (D14).

## Regras

| Regra | Fonte |
| --- | --- |
| Especialização: principal + secundária opcional; prova técnica; LinkedIn e GitHub; perfil público | `PRODUCT.md:79` |
| Staff qualificada pelo super admin aprova cada área por um roteiro único que quem pede também vê | `PRODUCT.md:33, 79` |
| Recusa não é permanente: motivo, justificativa, como melhorar; de novo em 30 dias | `PRODUCT.md:79` |
| Cargo, empresa e certificações do validador sempre aparecem; sem vínculo aparece como tal | `PRODUCT.md:76` |
| Aviso de escopo da validação na adesão | `PRODUCT.md:77` (Q-VAL-15) |
| Quem valida não ganha com a contratação de quem validou | `PRODUCT.md:78` |

## Medição

`validator_application_submitted`, `validator_application_decided`.

## Referência no protótipo

- `/app/validation/validator-application`, `/admin/validation/validators`.
- Ações: `panel-app/features/validation/validator-application/actions.ts:64-184`;
  `panel-admin/features/validation/actions.ts:32-82, 205-215`.
- Testes: `tests/validation.test.ts:289, 367`.
- Doc: `docs/validation.md` § Habilitação.

## Não portar

- R-13: aviso de escopo ausente na adesão.
- X-07: LinkedIn sem verificação contando como prova.
- Aprovação só por checkbox de área, sem o roteiro registrado.
- Quem decide pode recusar o próprio pedido (o bloqueio só existe na aprovação, `actions.ts:37`).

## Critérios de aceite

```gherkin
Feature: Habilitação de validador

  Scenario: Pedido exige pré-requisitos
    Given a membro Eva sem LinkedIn vinculado
    When Eva abre o pedido de habilitação
    Then o envio fica bloqueado indicando o LinkedIn

  Scenario: Pedido completo vai para a staff qualificada
    Given Eva com GitHub, LinkedIn, perfil publicado e cargo "Dev back-end na Acme"
    When Eva pede habilitação em Back-end, com Front-end como secundária
    Then o pedido fica pendente
    And só staff qualificada ou super admin pode decidir

  Scenario: Aprovação por área
    When o staff qualificado Daniel aprova Back-end e recusa Front-end, seguindo o roteiro
    Then Eva passa a receber pedidos só de Back-end
    And o perfil de Eva fica travado como validadora ativa

  Scenario: Recusa ensina e permite voltar
    When Daniel recusa o pedido de Eva com motivo, justificativa e como melhorar
    Then Eva vê os três textos
    And Eva só pode pedir de novo 30 dias depois

  Scenario: Staff sem qualificação não decide
    Given a staff Fábio sem a qualificação de habilitar
    When Fábio tenta aprovar o pedido de Eva
    Then a ação é recusada

  Scenario: Ninguém decide o próprio pedido
    Given Daniel é staff qualificada e pediu habilitação
    When Daniel tenta aprovar ou recusar o próprio pedido
    Then a ação é recusada
```
