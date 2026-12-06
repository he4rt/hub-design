---
area: conquistas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/achievements/spec.md, docs/achievements/validation.md]
commit_conferido: 96e11d5
---

# Encerrada, vaga por função, projeto da staff por função e perfil só com o que é dos squads

## O que mudou

- `docs/achievements/spec.md` alterado (+2 −2 linhas).
- `docs/achievements/validation.md` alterado (+1 −1 linhas).

## Por quê

- Candidatura aberta vira "Encerrada" quando o projeto acaba, sem recusa.
- Aceite e lista de espera contam os lugares da função.
- Staff cria projeto por função, até 8 pessoas; janela de no máximo 30 dias.
- Participação no squad sempre no perfil, com interruptor em Configurações.
- Quem saiu não abre Meu squad; visitante vê "Um membro" no projeto.
- Tela do GitHub mostra a configuração real.
- Cursos e certificações com link; certificações do validador viram cursos.
- Sai o cadastro de evidência técnica; objetivo e situação ficam com a pessoa.
- Competências, FAQ da trajetória, aba Validações sempre no perfil.
- Saem as conquistas que revelam recusa.

## Specs atualizadas

- docs/achievements/spec.md
- docs/achievements/validation.md

## Diff original

Reconstruído de `git show 96e11d5`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/achievements/spec.md b/docs/achievements/spec.md
index 0daf3e0..edb08e3 100644
--- a/docs/achievements/spec.md
+++ b/docs/achievements/spec.md
@@ -53,6 +53,8 @@ ao lado do estágio, nunca no lugar dele.
   registra o marco que a checklist de acesso repete.
 - **Privada:** a conquista segue a visibilidade do registro de origem.
 - Eventos com `*` ainda não existem e precisam ser definidos antes de construir (princípio 10).
+- As de número 36 (`second-try`, Segunda tentativa) e 40 (`came-back-stronger`, Voltei mais forte) foram
+  removidas em 03/12/2026 porque revelavam uma recusa; os outros números não mudam.
 
 ### 1. Chegada e identidade (`arrival`)
 
@@ -112,7 +114,6 @@ A 30 premia volume. Ela entra, mas o perfil nunca mostra quantas publicações o
 | --- | --- | --- | --- | --- | --- | --- | --- |
 | 34 | `pr-opened` | Pull request aberto | Abriu o PR do teste de entrada | `squad_test_submitted` | 2 | Não |  |
 | 35 | `merged` | Merged | Teste de entrada aprovado | `squad_test_approved` | 2 | Piso |  |
-| 36 | `second-try` | Segunda tentativa | Teste aprovado depois de um PR fechado sem merge | `squad_test_approved` | 2 | Não | Sim |
 | 37 | `he4rt-open-source` | Open source He4rt | PR merged na organização, fora do teste e de squad | `org_pr_merged*` | 2 | Decisão |  |
 | 38 | `maintainer` | Mantenedor | Permissão de manutenção num repositório da organização | Manual ou `membership` | M | Não |  |
 
@@ -121,7 +122,6 @@ A 30 premia volume. Ela entra, mas o perfil nunca mostra quantas publicações o
 | # | Chave | Conquista | Como desbloqueia | Evento | Etapa | Acesso | Privada |
 | --- | --- | --- | --- | --- | --- | --- | --- |
 | 39 | `applicant` | Candidato | Primeira candidatura a um squad | `squad_application_submitted` | 2 | Não | Sim |
-| 40 | `came-back-stronger` | Voltei mais forte | Aceito num squad depois de ter sido recusado | `squad_application_decided` | 2 | Não | Sim |
 | 41 | `in-squad` | No squad | Entrou no primeiro squad | `squad_joined` | 2 | Piso |  |
 | 42 | `first-delivery` | Primeira entrega | Primeira entrega aceita | `delivery_accepted` | 2 | Piso |  |
 | 43 | `technical-delivery` | Entrega técnica | Entrega aceita do tipo Técnica | `delivery_accepted` | 2 | Vaga |  |
diff --git a/docs/achievements/validation.md b/docs/achievements/validation.md
index 403e227..f4682e8 100644
--- a/docs/achievements/validation.md
+++ b/docs/achievements/validation.md
@@ -87,7 +87,7 @@ entrada.
 | `one-year-evidence` | Usar a data de cadastro | Primeira e última evidência: entrega aceita, validação registrada ou PR merged na organização |
 | `one-month-hub`, `six-months-hub`, `one-year-hub` | `createdAt` inclui contas de outros produtos | Contar a partir de `onboardedAt` |
 | `code-review` | Revisão de fachada | Só revisor creditado pelo capitão numa entrega aceita |
-| `second-try`, `came-back-stronger`, `returned-and-accepted` | Revelam uma recusa | Privadas, sempre |
+| `returned-and-accepted` | Revelam uma recusa | Privadas, sempre |
 | `seven-posts` | Publicações excluídas | Conta publicações não excluídas no momento da sétima |
 
 ## Ações de debug no protótipo
````
