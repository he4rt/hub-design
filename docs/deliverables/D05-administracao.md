# D05 · Administração de usuários e conquistas manuais

| Campo | Valor |
| --- | --- |
| Onda | 1 · Conta e perfil |
| Etapa do `PRODUCT.md` | 1 e 2 (Administração, `PRODUCT.md:68`); conquistas manuais são MVP sem etapa (`PRODUCT.md:153`) |
| Corte proposto | Núcleo (usuários e papéis) + complemento (conquistas manuais) |
| Depende de | D03 |
| Perguntas | Q-COM-14 (advertência, duração da suspensão), Q-COM-16 (motivo e autoconcessão de conquista) |
| Estado no protótipo | Feito |

## Objetivo

A staff precisa operar o Hub desde o primeiro dia: ver quem está nele, suspender quem quebra regra,
excluir com aviso, dar papéis e qualificar quem habilita validadores. Sem isso, os squads e a
validação (ondas 2 e 3) não têm quem os opere.

## Escopo

**Núcleo**
- Lista de usuários com busca e filtros na URL.
- Suspender e reabilitar membro com motivo; suspensão encerra as sessões e recusa o login com o motivo.
- Excluir conta com motivo e aviso explícito de que é permanente.
- Mudar papel (só super admin); dar e tirar a qualificação de habilitar validadores (só super admin).
- Tudo no log de atividade (D01).

**Complemento**
- Conquistas manuais: criar (nome, descrição, glifo), conceder e revogar com motivo; o perfil mostra
  a origem. Não geram XP.

**Fora**
- Times, caixa de e-mails, banners, personificação em produção (`proximos-passos.md` § Anotações).
- Coluna "Aberta a oportunidades" na lista (Etapa 3).

## Regras

| Regra | Fonte |
| --- | --- |
| Excluir conta exige aviso explícito de permanência | `PRODUCT.md:68` |
| Suspensão e exclusão com motivo (≥ 10 caracteres) | `staff.md` § Usuários |
| Só o super admin muda papéis e exclui staff; super admin não é excluído nem suspenso pelo painel | `staff.md` |
| Staff qualificada pelo super admin habilita validadores | `PRODUCT.md:33` |
| Staff cria, concede e controla conquistas manuais, com origem identificada | `PRODUCT.md:65` |
| Conquista não nasce de recusa nem é visível só para a pessoa | `PRODUCT.md:84` |

## Medição

`account_deleted`, `staff_achievement_created`, `achievement_granted`, `achievement_revoked`.
`member_suspended` está no código e fora do contrato: Q-MET-02.

## Referência no protótipo

- `/admin/users` (`src/modules/panel-admin/features/setup/users/`).
- `/admin/community/achievements` (`panel-admin/features/community/achievements/`).
- `/admin/system/activity`.
- Doc: `docs/staff.md` § Usuários, Conquistas.

## Não portar

- Botão "Novo usuário" que cria contas falsas sem aceite de termos
  (`setup/users/actions.ts:20-43`).

## Critérios de aceite

```gherkin
Feature: Administração de usuários

  Scenario: Staff suspende membro
    Given a staff Daniel e a membro Ana com sessão ativa
    When Daniel suspende Ana com o motivo "Spam repetido no Feed"
    Then as sessões de Ana são encerradas
    And o login de Ana é recusado mostrando o motivo
    And o log de atividade registra Daniel, Ana e o motivo

  Scenario: Exclusão pede confirmação de permanência
    When Daniel abre a exclusão da conta de Ana
    Then o diálogo diz que a exclusão é permanente
    And a ação só roda com o motivo preenchido

  Scenario: Staff comum não muda papéis
    Given Daniel é admin e não é super admin
    When Daniel tenta promover Ana a admin
    Then a ação é recusada

Feature: Conquistas manuais

  Scenario: Staff concede conquista criada por ela
    Given a conquista manual "Organizou o meetup de SP"
    When Daniel concede a conquista a Ana com motivo
    Then o perfil de Ana mostra a conquista com a origem "concedida pela staff"
    And nenhum XP é gerado

  Scenario: Revogar preserva o histórico
    Given Ana tem a conquista concedida
    When Daniel revoga com motivo
    Then a conquista sai do perfil de Ana
    And a concessão e a revogação ficam no histórico da staff
```
