# D02 · Medição (PostHog e Clarity)

| Campo | Valor |
| --- | --- |
| Onda | 0 · Plataforma |
| Etapa do `PRODUCT.md` | 1 ("medição de uso", `PRODUCT.md:150`) |
| Corte proposto | Núcleo |
| Depende de | D01 |
| Perguntas | Q-MET-01 (configuração), Q-MET-02 (eventos fora do contrato), Q-VAL-01 (o que conta para a North Star) |
| Estado no protótipo | Eventos gravados só numa tabela local; nenhum SDK |

## Objetivo

O `PRODUCT.md:116` exige PostHog e Clarity "desde o primeiro dia", e o princípio 10 diz que nenhuma
funcionalidade entra sem evento definido. Sem este entregável, o funil e a North Star não são
medidos, e o MVP não tem como provar que funciona.

## Escopo

**Núcleo**
- Integração PostHog: envio de eventos de servidor depois que a transação grava.
- Integração Clarity: mapa de calor e fluxo, com dados pessoais mascarados e campos de texto ocultos.
- Aviso de coleta ao membro (aceito no cadastro, D03) e tratamento do visitante (Q-MET-01).
- Contrato de eventos: só os de `PRODUCT_METRICS.md` § Core Events. Cada entregável declara os seus.
- Painel do funil e da North Star no PostHog.
- Guarda contra dado pessoal: nenhum evento leva nome, e-mail, nascimento ou texto livre.

**Fora**
- Eventos `job_*` (Etapa 3) e `discussion_*` (Fórum, removido).

## Regras

| Regra | Fonte |
| --- | --- |
| Dados pessoais mascarados, campos de texto ocultos, aviso de coleta | `PRODUCT.md:116` |
| Evento que dispara e não está em Core Events entra no contrato ou sai do código | `PRODUCT_METRICS.md` § Usability |
| A resposta da enquete do objetivo nunca entra em propriedade de evento | `PRODUCT_METRICS.md` § Data Rules |
| Tentativa de cadastro abaixo de 18 não guarda nascimento no evento nem na gravação | idem |
| Motivo de saída do capitão, texto de denúncia, provas, retorno privado de validação e texto de ajuda ficam fora de eventos e gravações | idem |
| Cadastros e membros do Discord nunca são somados | idem |

## Medição

- Funil: `account_created` → `profile_completed` + `trajectory_record_added` → `squad_test_approved` +
  `squad_joined` → `validation_recorded`.
- North Star: membros distintos com `validation_recorded` em 30 dias. Se a validação com evidência
  insuficiente conta, depende de Q-VAL-01; o evento precisa levar `insufficientEvidence`.

## Referência no protótipo

- `src/mocks/analytics.ts` (função `track`, catálogo local de eventos).
- `docs/metricas.md`: mapa do que o código dispara, diferenças e as 11 decisões abertas da § 10.

## Não portar

- `answerObjectiveCheckIn` envia `objective` e `progress` no evento (`contradictions.md` X-04).
- Os 48 a 66 eventos fora do contrato, até Q-MET-02 ser respondida.

## Critérios de aceite

```gherkin
Feature: Medição de uso

  Scenario: Evento só sai depois que a ação grava
    Given a membro Ana preenche o cadastro
    When a transação de cadastro falha
    Then nenhum evento account_created é enviado ao PostHog

  Scenario: Evento não leva dado pessoal
    When qualquer evento do contrato é enviado
    Then as propriedades não têm nome, e-mail, data de nascimento nem texto livre

  Scenario: Resposta da enquete fica com a pessoa
    Given Ana responde à enquete mensal com "Avançando"
    When o evento objective_check_in_answered é enviado
    Then as propriedades não têm a resposta nem o objetivo

  Scenario: Gravação de sessão oculta texto
    Given Ana digita no campo "Aprendi" do Feed
    When o Clarity grava a sessão
    Then o conteúdo do campo não aparece na gravação

  Scenario: North Star conta pessoas, não validações
    Given Ana recebeu 3 validações nos últimos 30 dias
    And Bruno recebeu 1
    Then a North Star do período é 2
```
