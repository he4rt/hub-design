---
area: produto
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT.md]
commit_conferido: 4052703
---

# Quem valida não tem ligação com o membro; Matriz ligada às competências no PRODUCT

## O que mudou

- `PRODUCT.md` alterado (+4 −3 linhas).

## Por quê

Não valida quem é ou foi do mesmo squad do membro, nem quem trabalhou com ele em
outro squad. PRODUCT.md ganha a regra de telas do mesmo assunto mostrarem as mesmas
informações. proximos-passos registra a P19 como pendência do Felipe e o que a Dandan
decidiu em 04/12.

## Specs atualizadas

- PRODUCT.md

## Diff original

Reconstruído de `git show 4052703`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT.md b/PRODUCT.md
index c08cda2..9fb1609 100644
--- a/PRODUCT.md
+++ b/PRODUCT.md
@@ -41,13 +41,13 @@ O que existe, uma linha cada, em quatro domínios:
 
 - **Perfil:** dados pessoais, áreas, stacks, experiência, redes vinculadas, histórico e validações que o membro escolheu publicar.
 - **Trajetória:** cinco tipos de registro: conhecimento declarado, aprendizagem registrada (inclusive cursos vindos da Basement), experiência registrada, competência demonstrada e competência validada.
-- **Competências:** por área e nível de domínio, sem senioridade geral; estrutura comum, critérios próprios de cada competência.
+- **Competências:** por área e nível de domínio, sem senioridade geral; estrutura comum, critérios próprios de cada competência. A Matriz de competências (autoavaliação privada) se liga às competências, e as áreas vêm da validação.
 
 **Desenvolvimento**
 
 - **Preparação para o squad:** antes de entrar em um squad o membro monta o perfil, registra a trajetória e tem acesso ao material que cobre o teste de entrada.
 - **Squads:** times de projeto colaborativo em repositórios da organização He4rt no GitHub, conduzidos por um capitão. Cada projeto nasce no Hub com objetivo, critérios de aceite e as funções de que precisa, que o capitão escolhe do catálogo de áreas da validação, ajustável pela staff; função nova só entra depois que a área abre na validação. A staff cria projetos direto; o do capitão nasce como rascunho e a staff o aprova com um checklist em até 3 dias, e sem resposta no prazo o pedido fica em destaque e nada é aprovado sozinho. O Hub sorteia o brasão ao criar o squad, o capitão o personaliza e a staff não o escolhe. A entrada tem duas camadas: o teste de entrada, um pull request merged num repositório da He4rt e revisado por uma pessoa da staff, cujo conteúdo é publicado antes, e que vale para sempre e para qualquer squad; e a candidatura a uma função, que o capitão aceita ou recusa, sempre com retorno construtivo. O capitão marca cada critério da função como Essencial ou Desejável, e é apta a pessoa que cumpre todos os essenciais e metade dos desejáveis, arredondando para cima. Candidatura em aberto quando o projeto encerra aparece como "Projeto encerrado", não como recusa, e a pessoa pode se candidatar ao próximo.
-- **Validação:** registro da avaliação do trabalho individual, feito por validador habilitado na área da competência e de fora do squad, em geral alguém já no mercado. É um retorno técnico sobre o trabalho entregue num projeto, numa competência, que o membro usa no portfólio, com contexto, contribuição, pontos fortes, pontos de melhoria, avaliador identificado e conflito de interesse declarado.
+- **Validação:** registro da avaliação do trabalho individual, feito por validador habilitado na área da competência e sem ligação com o membro (nunca alguém que é ou foi do mesmo squad, nem quem trabalhou com ele em outro squad), em geral alguém já no mercado. É um retorno técnico sobre o trabalho entregue num projeto, numa competência, que o membro usa no portfólio, com contexto, contribuição, pontos fortes, pontos de melhoria, avaliador identificado e conflito de interesse declarado.
 - **Histórico de participação:** projetos, responsabilidades, entregas, contribuições técnicas e não técnicas e validações. A participação em squad aparece sempre no perfil.
 - **Log do squad:** registro permanente do que cada squad fez, projeto a projeto, que serve de referência e de currículo para os membros.
 
@@ -67,7 +67,7 @@ O que existe, uma linha cada, em quatro domínios:
 Regras que toda funcionalidade precisa manter:
 
 - **Validação não é certificado.** Não é nota, aprovação ou selo: é registro de evidência, com avaliador identificado e conflito de interesse declarado, e só é registrada com pontos fortes e pontos de melhoria. Prevê o caso de evidência insuficiente. É imutável, e correção ou contestação acontece por novo registro que não oculta o anterior.
-- **O capitão não valida o próprio squad.** Ele registra o contexto; quem valida é de fora do squad.
+- **O capitão não valida o próprio squad.** Ele registra o contexto; quem valida nunca é do squad nem trabalhou com o membro.
 - **A validação é da pessoa, não do squad.** Todo histórico distingue o que foi o membro do que foi o time.
 - **Validação é privada por padrão.** Só aparece no perfil público quando o membro escolhe publicar, uma a uma e sempre inteira. Cargo, empresa e certificações do validador sempre aparecem; quem não tem vínculo aparece como autônomo ou sem vínculo atual.
 - **A validação tem escopo de projeto.** Ela fala do trabalho entregue naquele projeto, naquela competência. Não avalia a pessoa como profissional, não é indicação nem recomendação de contratação, nem garantia de vaga, e o validador fala por si, não pela empresa em que trabalha. A interface diz isso na adesão, no pedido e em toda validação. A indicação do capitão para validação, abaixo, é outra coisa.
@@ -104,6 +104,7 @@ Excluído de propósito: ser rede social, ser portal de recrutamento, agregar va
 
 - Todo registro tem origem identificável, e correções preservam o histórico.
 - Validações identificam avaliador, competência, evidências e contexto.
+- Telas que tratam do mesmo assunto mostram as mesmas informações: competências no registro de validação, na Matriz e no perfil, por exemplo. As áreas vêm da validação, e as demais telas as seguem.
 - Informação privada nunca é publicada automaticamente.
 - A medição de uso (PostHog e Clarity) existe desde o primeiro dia, com dados pessoais mascarados, campos de texto ocultos na gravação de sessão e aviso de coleta ao membro. O time decidiu integrar as duas ferramentas; o mapa para a engenharia vive em `docs/metricas.md`.
 - O tratamento de dados segue a LGPD, com proteção específica para membros menores de idade.
````
