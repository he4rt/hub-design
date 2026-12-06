---
area: produto
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT.md]
commit_conferido: a0576cb
---

# Validadores: habilitação, fila com ofertas e configurações do validador

## O que mudou

- `PRODUCT.md` alterado (+6 −5 linhas).

## Por quê

- Habilitação: página do programa antes do formulário; especialização
  principal e secundária; orientação com medidor de resposta; referências e
  certificações; modal de envio e status do pedido (em análise, recusado com
  motivo, justificativa, o que melhorar e contagem para pedir de novo,
  aprovado com boas-vindas). A recusa da staff no admin traz os mesmos campos.
- Fila: o pedido é oferecido ao validador, que lê no painel lateral antes de
  aceitar ou recusar com motivo; a recusa devolve o pedido à fila e ele não
  volta ao mesmo validador. Listas separadas de pedidos na fila e aceitos para
  validar, com o prazo de registro.
- Configurações do validador: áreas entre as aprovadas, pausa e saída do time
  pedidas com motivo e aprovadas pela staff, com o status do pedido.
- Modelo, schema, leitura e gravação atualizados juntos; docs/validation.md e
  PRODUCT.md descrevem o fluxo.

## Specs atualizadas

- PRODUCT.md

## Diff original

Reconstruído de `git show a0576cb`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT.md b/PRODUCT.md
index 7e9f457..478bee6 100644
--- a/PRODUCT.md
+++ b/PRODUCT.md
@@ -28,7 +28,7 @@ O He4rt Hub é a referência da trajetória dos membros da comunidade He4rt Deve
 - O Hub fica linkado em todos os pontos de contato da comunidade: site, descrição e mensagem fixada do grupo de WhatsApp, Discord e redes. Não existe fluxo dedicado de migração; a pessoa chega ao Hub por qualquer um desses meios.
 - Visitantes leem o perfil público. Participar de squad, validar, se candidatar e editar perfil exigem login.
 - A identidade tem uma fonte oficial única, compartilhada por Hub, Basement e Job Finder, e nenhuma funcionalidade mantém cópia divergente dela. Integrações preservam origem, integridade e histórico dos dados, e a indisponibilidade de um parceiro não compromete registros já consolidados.
-- Papéis: membro, capitão de squad, validador, staff (administração) e super admin. A staff habilita validadores a partir de prova técnica, revisa o teste de entrada, cadastra vagas, cria squads e projetos, aloca o capitão e concede conquistas manuais. O super admin pode tudo, inclusive trocar o capitão e tirar ou realocar membros, sempre com motivo registrado no log do squad. O capitão responde apenas pelo próprio squad.
+- Papéis: membro, capitão de squad, validador, staff (administração) e super admin. A staff qualificada pelo super admin habilita validadores por área, a partir de prova técnica, revisa o teste de entrada, cadastra vagas, cria squads e projetos, aloca o capitão e concede conquistas manuais. O super admin pode tudo, inclusive trocar o capitão e tirar ou realocar membros, sempre com motivo registrado no log do squad. O capitão responde apenas pelo próprio squad.
 - Comportamento exato, limites e casos de exceção vivem nos documentos complementares (squads, validação, métricas, competências, privacidade e integrações) e no código; este arquivo registra apenas o que precisa continuar verdadeiro.
 
 ## Capabilities and Constraints
@@ -45,7 +45,7 @@ O que existe, uma linha cada, em quatro domínios:
 
 - **Preparação para o squad:** antes de entrar em um squad o membro monta o perfil, registra a trajetória e tem acesso ao material que cobre o teste de entrada.
 - **Squads:** times de projeto colaborativo em repositórios da organização He4rt no GitHub, conduzidos por um capitão. Cada projeto nasce no Hub com objetivo, critérios de aceite e critérios de avaliação. A entrada tem duas camadas: o teste de entrada, um pull request merged num repositório da He4rt e revisado por uma pessoa da staff, cujo conteúdo é publicado antes; e a candidatura, que o capitão aceita ou recusa, sempre com retorno construtivo.
-- **Validação:** registro da avaliação do trabalho individual, feito por validador habilitado de fora do squad, em geral alguém já no mercado, que funciona como uma recomendação para o portfólio do membro, com contexto, contribuição, pontos fortes, pontos de melhoria, avaliador identificado e conflito de interesse declarado.
+- **Validação:** registro da avaliação do trabalho individual, feito por validador habilitado na área da competência e de fora do squad, em geral alguém já no mercado. É um retorno técnico sobre o trabalho entregue num projeto, numa competência, que o membro usa no portfólio, com contexto, contribuição, pontos fortes, pontos de melhoria, avaliador identificado e conflito de interesse declarado.
 - **Histórico de participação:** projetos, responsabilidades, entregas, contribuições técnicas e não técnicas e validações.
 - **Log do squad:** registro permanente do que cada squad fez, projeto a projeto, que serve de referência e de currículo para os membros.
 
@@ -66,10 +66,11 @@ Regras que toda funcionalidade precisa manter:
 - **Validação não é certificado.** Não é nota, aprovação ou selo: é registro de evidência, com avaliador identificado e conflito de interesse declarado, e só é registrada com pontos fortes e pontos de melhoria. Prevê o caso de evidência insuficiente. É imutável, e correção ou contestação acontece por novo registro que não oculta o anterior.
 - **O capitão não valida o próprio squad.** Ele registra o contexto; quem valida é de fora do squad.
 - **A validação é da pessoa, não do squad.** Todo histórico distingue o que foi o membro do que foi o time.
-- **Validação é privada por padrão.** Só aparece no perfil público quando o membro escolhe publicar, uma a uma e sempre inteira. Cargo e empresa do validador aparecem só quando ele autoriza.
+- **Validação é privada por padrão.** Só aparece no perfil público quando o membro escolhe publicar, uma a uma e sempre inteira. Cargo, empresa e certificações do validador sempre aparecem; quem não tem vínculo aparece como autônomo ou sem vínculo atual.
+- **A validação tem escopo de projeto.** Ela fala do trabalho entregue naquele projeto, naquela competência. Não avalia a pessoa como profissional, não é indicação, recomendação de contratação nem garantia de vaga, e o validador fala por si, não pela empresa em que trabalha. A interface diz isso na adesão, no pedido e em toda validação.
 - **Quem valida não ganha com a contratação de quem validou.** Se houver retribuição ao validador, é pela validação feita, nunca pelo emprego de quem foi avaliado.
-- **Validador é habilitado pela administração.** Quem quer validar procura a administração e apresenta prova técnica de capacidade: currículo, certificações, perfis, arquivos e contribuições, dentro e fora da comunidade. Sem bagagem técnica suficiente o pedido não é aprovado, mas a recusa não é permanente e a pessoa pode pedir de novo depois de evoluir.
-- **O validador tem limite.** Cada validador tem uma janela de 3 validações abertas ao mesmo tempo. O que excede entra em uma fila única e é distribuído automaticamente para o validador que liberar espaço. A plataforma não promete prazo de atendimento que os validadores não conseguem cumprir.
+- **Validador é habilitado pela administração.** Quem quer validar declara sua especialização, uma área principal e uma secundária opcional, conta por que quer validar e apresenta prova técnica de capacidade: currículo, certificações, perfis e contribuições, dentro e fora da comunidade, com LinkedIn e GitHub vinculados e perfil público ligado. A staff qualificada pelo super admin aprova cada área por um roteiro de critérios único, que quem pede também vê, e o validador só recebe pedidos das áreas aprovadas, primeiro da principal. Sem bagagem técnica suficiente o pedido não é aprovado, mas a recusa não é permanente: vem com motivo, justificativa e como melhorar, e a pessoa pode pedir de novo 30 dias depois.
+- **O validador tem limite.** Cada validador tem uma janela de 3 validações abertas ao mesmo tempo. O que excede entra em uma fila única e é distribuído automaticamente para o validador que liberar espaço. Um pedido oferecido ocupa uma vaga até o validador aceitar ou recusar; sem resposta ou sem registro no prazo, ele volta para a fila. O validador pode pedir pausa, com justificativa aprovada pela staff. A plataforma não promete prazo de atendimento que os validadores não conseguem cumprir.
 - **Projeto de squad é da comunidade, o mérito é de quem fez.** Repositórios ficam sob a organização He4rt, e todos os membros que contribuíram são creditados no README, nos arquivos que assinaram e em toda divulgação do projeto, inclusive nas redes sociais.
 - **Acesso a vaga vem de evidência.** O piso é ter participado de squad ou ter validação registrada; XP, tempo de comunidade e conquistas nunca são requisito.
 - **XP é reconhecimento, não competência.** Não libera acesso, não aparece em ranking e não é calculado por mensagem, voz ou presença.
````
