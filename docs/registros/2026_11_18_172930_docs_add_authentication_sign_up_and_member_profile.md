---
area: docs
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [README.md]
commit_conferido: 774d023
---

# feat: add authentication, sign-up and member profile

## O que mudou

- `README.md` alterado (+6 −3 linhas).

## Por quê

Shared He4rt identity across Hub, Basement and Job Finder, with Discord,
GitHub and Google (simulated) plus e-mail and password. Social logins only
link automatically when the provider confirms the e-mail.

- One-screen account sign-up with required birth date; under 18 is blocked
  without creating an account or keeping any data. Optional e-mail
  verification with a reminder on the home.
- Profile questions one per screen (objective, areas, starting point,
  languages), resuming at the first unanswered one.
- Profiles are born private and published from the settings.
- Completeness gates actions through canDo instead of the public profile.
- Linked accounts, GitHub suggestions, next steps on the home, password
  recovery and a separate admin login.
- Simulated PostHog events in the debug log. Mock storage moves to v4.

## Specs atualizadas

- README.md

## Diff original

Reconstruído de `git show 774d023`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/README.md b/README.md
index 9ca0fe4..ebf4839 100644
--- a/README.md
+++ b/README.md
@@ -4,8 +4,10 @@ Protótipo navegável do He4rt Hub: Vite, React 19 com React Compiler, TypeScrip
 componentes baseados em Radix. Todos os dados e ações são mockados no navegador.
 
 - `/`: landing page
-- `/app`: área do membro (login com qualquer usuário mockado e a senha `password`)
-- `/admin`: painel administrativo
+- `/app`: área do membro. Login com `ana@he4rt.dev` / `password`; `carla@basement.dev` e
+  `pedro@jobfinder.dev` são contas criadas na Basement e no Job Finder (identidade compartilhada) que
+  ainda não responderam as perguntas do Hub. Discord, GitHub e Google são simulados.
+- `/admin`: painel administrativo, com login próprio (`daniel@he4rt.dev` / `password`)
 
 ```sh
 bun install
@@ -13,6 +15,7 @@ bun run dev
 ```
 
 A sidebar de debug (Alt+D) mostra as ações da tela atual, simula latência e falhas, reseta os dados
-e lista o log de ações.
+e lista o log de ações, incluindo os eventos que iriam para o PostHog (`posthog: …`). O banco mockado
+fica no localStorage em `he4rt:mock-db:v4`.
 
 As convenções do projeto estão em [AGENTS.md](./AGENTS.md).
````
