---
area: produto
tipo: Correção da spec
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT.md]
commit_conferido: ff3eca7
---

# Squads: projeto criado pelo capitão e regras aprovadas das POCs

## O que mudou

- `PRODUCT.md` alterado (+1 −1 linhas).

## Por quê

- ADR-0003: a staff ou o capitão do próprio squad criam o projeto; só a staff aloca o capitão.
- docs/squads.md: as regras das POCs de squads aprovadas pela Dandan (tamanho, candidatura por função, lista de espera, contestação, transferência, atividade, sucessão e os números de Regras dos squads).

## Specs atualizadas

- PRODUCT.md

## Diff original

Reconstruído de `git show ff3eca7`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT.md b/PRODUCT.md
index 4a233eb..f39b1a5 100644
--- a/PRODUCT.md
+++ b/PRODUCT.md
@@ -28,7 +28,7 @@ O He4rt Hub é a referência da trajetória dos membros da comunidade He4rt Deve
 - O Hub fica linkado em todos os pontos de contato da comunidade: site, descrição e mensagem fixada do grupo de WhatsApp, Discord e redes. Não existe fluxo dedicado de migração; a pessoa chega ao Hub por qualquer um desses meios.
 - Visitantes leem o perfil público. Participar de squad, validar, se candidatar e editar perfil exigem login.
 - A identidade tem uma fonte oficial única, compartilhada por Hub, Basement e Job Finder, e nenhuma funcionalidade mantém cópia divergente dela. Integrações preservam origem, integridade e histórico dos dados, e a indisponibilidade de um parceiro não compromete registros já consolidados.
-- Papéis: membro, capitão de squad, validador, staff (administração) e super admin. A staff qualificada pelo super admin habilita validadores por área, a partir de prova técnica, revisa o teste de entrada, cadastra vagas, cria squads e projetos, aloca o capitão e concede conquistas manuais. O super admin pode tudo, inclusive trocar o capitão e tirar ou realocar membros, sempre com motivo registrado no log do squad. O capitão responde apenas pelo próprio squad.
+- Papéis: membro, capitão de squad, validador, staff (administração) e super admin. A staff qualificada pelo super admin habilita validadores por área, a partir de prova técnica, revisa o teste de entrada, cadastra vagas, cria squads e projetos, aloca o capitão e concede conquistas manuais. O super admin pode tudo, inclusive trocar o capitão e tirar ou realocar membros, sempre com motivo registrado no log do squad. O capitão responde apenas pelo próprio squad, e também cria os projetos dele.
 - Comportamento exato, limites e casos de exceção vivem nos documentos complementares (squads, validação, métricas, competências, privacidade e integrações) e no código; este arquivo registra apenas o que precisa continuar verdadeiro.
 
 ## Capabilities and Constraints
````
