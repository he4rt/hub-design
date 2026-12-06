# D01 · Plataforma base

| Campo | Valor |
| --- | --- |
| Onda | 0 · Plataforma |
| Etapa do `PRODUCT.md` | transversal (nenhum documento de produto lista este trabalho) |
| Corte proposto | Núcleo |
| Depende de | — |
| Perguntas | Q-ID-09 (provedor de e-mail), Q-COM-12 (tipos e canais de notificação) |
| Estado no protótipo | Guards e notificações in-app feitos; moderação e log parciais; scheduler ausente |

## Objetivo

Dar a todos os outros entregáveis as peças que eles usam: dois painéis com guards separados, papéis,
notificações, moderação automática, log de atividade da staff e um scheduler para prazos. No
protótipo essas peças estão espalhadas em `src/mocks/` e nos `settle*` preguiçosos; no Laravel elas
precisam existir antes da primeira feature.

## Escopo

**Núcleo**
- Guards `web` (`/app`) e `admin` (`/admin`) com sessões e cookies separados; ociosidade de 14 dias.
- Papéis `member`, `admin`, `super-admin` e a qualificação `approvesValidators` (staff que habilita
  validadores). Capitão, subcapitão e validador são derivados do domínio, não papéis fixos.
- Autorização: o ator de toda ação é o usuário da sessão; ações do `/admin` exigem o guard `admin`.
- Notificações no banco: sino com as 3 mais recentes, "99+" acima de 99, página com 20 por carga e
  filtros Todas, Não lidas e Validação; marcar lida e marcar todas; preferências por grupo
  (convite, candidatura, inatividade, entrega, pedido à staff), e os demais tipos obrigatórios.
- Serviço de moderação automática chamado por toda ação que grava texto de membro.
- Log de atividade da staff com autor, ação, alvo e motivo.
- Scheduler com jobs idempotentes para os prazos dos entregáveis seguintes.
- Envio de e-mail transacional (recuperação de senha, confirmação), com fila e nova tentativa.

**Fora**
- Notificação por e-mail ou push de eventos do produto (Q-COM-12).
- Sidebar de debug, personificação, "Novo usuário" do admin.

## Regras

| Regra | Fonte |
| --- | --- |
| Cada pessoa lê só as próprias notificações; tipo desligado nem é criado | `notificacoes-e-ajuda.md` § Preferências |
| Avisos de validação ficam no sino, com filtro na página; sem painel duplicado | `proximos-passos.md` § Decisões fechadas |
| Nada contorna a moderação | `PRODUCT.md:91` |
| Checagens ficam na ação, nunca na tela | `AGENTS.md` § Ações mockadas |
| Links de recuperação: aleatórios, uso único, 60 min, presos ao e-mail atual | `README.md` § Recuperação |

## Medição

Sem evento de produto próprio. Entrega a infraestrutura de evento que o D02 consome.

## Referência no protótipo

- Guards e sessões: `server/auth.ts`; recorte de estado: `server/actions.ts:246-372`.
- Notificações: `src/mocks/notifications.ts`, `src/modules/panel-app/components/notification-bell.tsx`,
  `/app/notifications`.
- Moderação: `src/lib/moderation.ts`, `moderate`/`requireText` em `src/mocks/squads.ts:517-534`.
- Log: `src/mocks/activity.ts`, `/admin/system/activity`.
- Prazos preguiçosos a transformar em jobs: `server/actions.ts:116-129`; `setInterval` da validação
  em `server/index.ts:18-19`.
- E-mail: `server/mail.ts`, `server/mail-auth.ts`.

## Não portar

- Lista de 5 a 8 palavras como moderação (`src/lib/moderation.ts:4`): o serviço precisa de uma fonte
  de termos mantida pela staff ou de um provedor.
- Prazos avaliados só quando alguém lê a tela.

## Critérios de aceite

```gherkin
Feature: Plataforma base

  Scenario: Sessões de membro e de staff são independentes
    Given a staff Daniel logada em /admin
    When Daniel sai do /app
    Then a sessão de /admin continua ativa

  Scenario: Ação feita em nome de outra pessoa é recusada
    Given a membro Ana logada
    When uma requisição chama uma ação com o userId de Bruno
    Then a ação é recusada com "Esta ação é de outra conta."
    And nada é gravado

  Scenario: Tipo de notificação desligado não é criado
    Given a membro Ana desligou avisos de candidatura
    When o capitão decide a candidatura de Ana
    Then nenhuma notificação de candidatura é criada para Ana

  Scenario: Sino mostra as três mais recentes
    Given Ana tem 5 notificações não lidas
    When Ana abre o sino
    Then ela vê as 3 mais recentes
    And o contador mostra 5

  Scenario: Prazo vence sem ninguém abrir a tela
    Given uma saída de squad agendada para 24 horas atrás
    When o scheduler roda
    Then a saída é efetivada uma única vez
    And rodar o job de novo não muda nada

  Scenario: Texto ofensivo é barrado
    Given um texto com termo bloqueado
    When qualquer ação de membro tenta gravá-lo
    Then a ação é recusada com a mensagem de moderação
```
