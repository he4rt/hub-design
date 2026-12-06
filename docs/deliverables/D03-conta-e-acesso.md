# D03 · Conta e acesso

| Campo | Valor |
| --- | --- |
| Onda | 1 · Conta e perfil |
| Etapa do `PRODUCT.md` | 1 (identidade) |
| Corte proposto | Núcleo |
| Depende de | D01 |
| Perguntas | Q-MVP-05 (identidade com Basement/Job Finder), Q-ID-01, Q-ID-02 (18+ externo), Q-ID-07 (termos), Q-ID-08 (confirmação de e-mail) |
| Estado no protótipo | Cadastro, login, limite e onboarding feitos; OAuth Discord/Google sem teste real; 18+ só no cadastro próprio |

## Objetivo

Primeira etapa do funil: "Conta no Hub" (`PRODUCT_METRICS.md` § Funnel). A pessoa cria conta com
e-mail ou login social, prova ter 18 anos, aceita termos e coleta, responde o onboarding e chega ao
Hub. Sem isso nada mais acontece.

## Escopo

**Núcleo**
- Cadastro com nome, e-mail, username, nascimento e senha; um checkbox para termos e aviso de coleta.
- Bloqueio abaixo de 18 sem gravar nada, inclusive identidade social pendente.
- Login com e-mail e senha; mensagem genérica; 5 erros por e-mail e guard → 15 minutos de espera, com
  a mesma resposta exista ou não a conta.
- Login e cadastro social com GitHub, Discord e Google, com a identidade presa ao **ID do provedor**.
  E-mail verificado de conta existente vincula; não verificado pede a senha; desconhecido vai ao
  cadastro.
- Recuperar senha (link de uso único, 60 min) e criar ou trocar senha em Configurações, encerrando as
  outras sessões `web`.
- Onboarding de 4 perguntas (objetivo, áreas, ponto de partida, idiomas), com o gate **no servidor**.
- Login da staff em `/admin/login`.

**Complemento**
- Confirmação de e-mail com tela (Q-ID-08).
- Entrada de contas vindas da Basement e do Job Finder, com 18+ (Q-MVP-05, Q-ID-02).

**Fora**
- Limite de login configurável pelo super admin (`proximos-passos.md`).
- MFA (não citado no `PRODUCT.md`).

## Regras

| Regra | Fonte |
| --- | --- |
| 18+ sem exceção, inclusive contas externas; abaixo disso nada é gravado | `PRODUCT.md:9, 117` |
| Login social com Discord, GitHub e Google; botões visíveis mesmo sem credencial | `PRODUCT.md:11`; `proximos-passos.md` |
| GitHub opcional para entrar | `PRODUCT.md:11` |
| Username 3-30 `[a-z0-9-]`, único, imutável; senha ≥ 8 | `identidade-e-perfil.md` § Cadastro |
| 5 erros, 15 minutos | `identidade-e-perfil.md` § Login (aprovado) |
| Onboarding: só idiomas é pulável; o app abre depois dele | `identidade-e-perfil.md` § Onboarding |

## Medição

`account_created`, `login_locked` (com o guard, sem e-mail). `onboarding_step_completed` está no
código e fora do contrato: Q-MET-02.

## Referência no protótipo

- Telas: `/app/login`, `/app/register`, `/app/forgot-password`, `/app/reset-password/:token`,
  `/app/onboarding`, `/app/terms`, `/app/usage-data`, `/admin/login`.
- Ações: `src/modules/panel-app/features/auth/actions.ts`; OAuth em `server/social-oauth.ts` e
  `server/github.ts`; limite em `server/login-throttle.ts`.
- Doc: `docs/identidade-e-perfil.md` § Cadastro, Login, Onboarding; `docs/integracoes.md`.

## Não portar

- X-01: login social sem senha quando a conta já tem qualquer vínculo do provedor.
- X-03: handle mutável (username ou e-mail) como chave da identidade social.
- X-09 e R-02: gate de onboarding e 18+ só na tela ou só no cadastro próprio.

## Critérios de aceite

```gherkin
Feature: Conta e acesso

  Scenario: Cadastro de maior de idade
    Given uma visitante com nascimento em 2000-03-10
    When ela se cadastra com username "ana-souza" e aceita termos e coleta
    Then a conta é criada sem onboarding concluído
    And ela é levada ao onboarding

  Scenario: Cadastro de menor de idade não guarda nada
    Given uma visitante com nascimento há 17 anos
    When ela envia o cadastro
    Then nenhuma conta é criada
    And nenhum dado informado fica gravado nem vai para eventos

  Scenario: Quinto erro de senha bloqueia por 15 minutos
    Given 4 tentativas erradas para "ana@he4rt.dev" no guard web
    When a quinta tentativa erra
    Then o login desse e-mail espera 15 minutos
    And a resposta é a mesma para um e-mail sem conta

  Scenario: Login social com e-mail não verificado pede senha
    Given a conta de Ana tem GitHub vinculado
    And uma identidade Discord diferente informa o e-mail de Ana sem verificação
    When essa identidade tenta entrar
    Then o Hub pede a senha de Ana
    And não abre sessão

  Scenario: App fechado antes do onboarding, também no servidor
    Given Ana não concluiu o onboarding
    When uma requisição chama uma ação do /app que não é do onboarding
    Then a ação é recusada

  Scenario: Botões sociais visíveis sem credenciais
    Given o ambiente sem credenciais do Discord
    When a visitante abre /app/login
    Then o botão do Discord aparece
```
