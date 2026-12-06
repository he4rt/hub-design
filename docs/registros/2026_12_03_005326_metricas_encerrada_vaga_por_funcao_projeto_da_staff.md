---
area: metricas
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT_METRICS.md]
commit_conferido: 96e11d5
---

# Encerrada, vaga por função, projeto da staff por função e perfil só com o que é dos squads

## O que mudou

- `PRODUCT_METRICS.md` alterado (+1 −1 linhas).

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

- PRODUCT_METRICS.md

## Diff original

Reconstruído de `git show 96e11d5`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT_METRICS.md b/PRODUCT_METRICS.md
index 9a2646c..917c1af 100644
--- a/PRODUCT_METRICS.md
+++ b/PRODUCT_METRICS.md
@@ -79,7 +79,7 @@ XP é reconhecimento no perfil. Não libera acesso, não aparece em ranking e n
 | trajectory_record_added         | Registro novo na trajetória                           |
 | squad_test_submitted            | Pull request do teste de entrada aberto               |
 | squad_test_approved             | Pull request do teste de entrada merged pela staff    |
-| squad_project_created           | Projeto de squad criado pela staff                    |
+| squad_project_created           | Projeto de squad criado pela staff ou pelo capitão    |
 | squad_application_submitted     | Candidatura enviada a um projeto                      |
 | squad_application_decided       | Capitão aceita ou recusa uma candidatura              |
 | squad_joined                    | Membro entra em um squad                              |
````
