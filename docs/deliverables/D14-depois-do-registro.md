# D14 · Publicação, contestação e operação da validação

| Campo | Valor |
| --- | --- |
| Onda | 3 · Trabalho validado |
| Etapa do `PRODUCT.md` | 2 |
| Corte proposto | Núcleo (ler e publicar) + complemento (o resto) |
| Depende de | D13 |
| Perguntas | Q-VAL-02 (o que o capitão vê), Q-VAL-04 (pausa), Q-VAL-05 (rodada 2), Q-VAL-13 (área da indicação), Q-VAL-16 (PR de melhoria), Q-ID-06 (exclusão) |
| Estado no protótipo | Feito; indicação parcial; capitão lê o registro privado |

## Objetivo

A validação só vira reputação quando o membro a publica (`PRODUCT.md:76`). O resto deste entregável
protege a validação depois que ela existe: corrigir sem apagar, dar ao validador voluntário como
pausar ou sair, e deixar o capitão indicar sem expor nada.

## Escopo

**Núcleo**
- Membro lê a validação (marca `readAt` na primeira leitura).
- Publicar e despublicar, uma a uma, inteira; exige ter lido e perfil publicado.
- Perfil público mostra a validação publicada com cargo, empresa e certificações do validador e o
  aviso de escopo.

**Complemento**
- Contestação: rodada 1 (membro aponta pontos e motivo ≥ 20; escolhe mesmo validador ou outro) gera
  pedido novo ligado ao anterior; rodada 2 decidida por quem Q-VAL-05 definir; a anterior nunca some.
- Pedido de melhoria: novo pedido na mesma entrega e área com PR que mostre a melhoria (Q-VAL-16).
- Indicação do capitão: "Quero te indicar para validação em Front-end. Topa?"; só o aceite cria o
  pedido; sem duplicar indicação na mesma área; membro e capitão veem "aguardando outro validador".
- Operação do validador: pausa com justificativa aprovada pela staff, saída, área adicional,
  suspensão pelo super admin; o que fica com ele e o que volta à fila segue Q-VAL-04.

**Fora**
- "Validação aberta" (P19), sem definição (`proximos-passos.md`).

## Regras

| Regra | Fonte |
| --- | --- |
| Privada por padrão; publica uma a uma e inteira | `PRODUCT.md:76` |
| Correção ou contestação é registro novo que não oculta o anterior | `PRODUCT.md:72` |
| Indicação é convite com aceite; nada escondido da pessoa; sem duplicar na área | `PRODUCT.md:82` |
| Validador pode pedir pausa com justificativa aprovada pela staff | `PRODUCT.md:80` |
| Para pedir de novo: entrega nova ou PR de melhoria | `PRODUCT.md:81` |

## Medição

`validation_published`, `validation_unpublished`, `validation_contested`,
`validation_nomination_created`, `validation_nomination_answered`,
`validation_request_improvement_sent`, `validator_pause_requested`, `validator_exit_requested`,
`validator_area_change_requested`.

## Referência no protótipo

- Membro: `/app/validation/:validation`, `/app/validation`.
- Capitão: `/app/validation/nominations`.
- Validador: `/app/validation/queue/settings`.
- Staff: `/admin/validation/validators`, `/admin/validation/contestations`.
- Lógica: `panel-app/features/validation/validations/actions.ts`, `nominations/actions.ts`,
  `queue/settings/actions.ts`; `src/mocks/validation-nominations.ts`;
  `panel-admin/features/validation/actions.ts:85-284`.
- Testes: `tests/validation.test.ts:158-264, 469-507`.

## Não portar

- X-05: capitão recebe o registro privado inteiro.
- Indicação em área fora das funções do projeto (`nominations/actions.ts:44`), até Q-VAL-13.
- Aviso da rodada 2 indo para quem não pode decidir.

## Critérios de aceite

```gherkin
Feature: Depois do registro

  Scenario: Publicar exige leitura e perfil publicado
    Given Ana tem uma validação registrada que ainda não leu
    When Ana tenta publicá-la
    Then a ação é recusada
    When Ana lê a validação e publica com o perfil publicado
    Then a validação aparece inteira em /members/ana com cargo e empresa da validadora

  Scenario: Despublicar tira do perfil
    Given a validação de Ana publicada
    When Ana despublica
    Then um visitante não vê mais a validação

  Scenario: Contestação não apaga a anterior
    Given Ana contesta 2 pontos da validação com motivo
    When a nova validação é registrada
    Then as duas validações continuam no histórico de Ana

  Scenario: Indicação só vira pedido com aceite
    Given a capitã Carla indica Ana em Back-end
    Then nenhum pedido de validação é criado
    When Ana aceita
    Then um pedido de validação de Ana em Back-end entra na fila

  Scenario: Indicação duplicada é recusada
    Given Carla já indicou Ana em Back-end
    When Carla tenta indicar Ana em Back-end de novo
    Then o Hub mostra a indicação existente e recusa a nova

  Scenario: Validador indisponível
    Given o pedido de Ana estava com Eva
    When Eva tem a pausa aprovada
    Then Ana e Carla veem "aguardando outro validador"
    And o motivo fica só com a staff
```
