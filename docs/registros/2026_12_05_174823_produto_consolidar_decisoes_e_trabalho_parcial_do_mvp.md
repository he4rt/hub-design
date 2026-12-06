---
area: produto
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [PRODUCT.md]
commit_conferido: 3f904e3
---

# Consolidar decisões e trabalho parcial do MVP

## O que mudou

- `PRODUCT.md` alterado (+18 −11 linhas).

## Por quê

Atualiza PRODUCT, métricas e documentação por domínio, separando pendências
do MVP das próximas etapas. Preserva os lotes parciais de implementação,
modelagem, telas e testes para continuidade na branch de trabalho.

Verificação: build bloqueado por nominationId e improvement duplicados
em src/mocks/db.ts. Lint termina com dois avisos. Não representa MVP pronto.

## Specs atualizadas

- PRODUCT.md

## Diff original

Reconstruído de `git show 3f904e3`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/PRODUCT.md b/PRODUCT.md
index f244952..cdf0d84 100644
--- a/PRODUCT.md
+++ b/PRODUCT.md
@@ -6,6 +6,8 @@ web
 
 ## Users
 
+O Hub é para maiores de 18 anos, inclusive quando a conta vem da Basement ou do Job Finder. Não há base antiga de contas a migrar; nenhuma integração pode contornar esse requisito.
+
 Pessoas em evolução profissional em tecnologia: entrantes, juniores, plenos e quem está migrando de carreira. Na v1 o foco é desenvolvimento; produto, design, QA e infraestrutura entram nas versões seguintes, dados depois delas, e marketing fica fora do escopo. Todos percorrem a mesma jornada, mudando apenas o ponto de partida; o que trava essa pessoa é visibilidade e preparo, não falta de conteúdo. Junto delas estão os membros que já chegaram e voltam para contribuir: validar trabalho, orientar e conduzir squads, com disponibilidade limitada e muitas vezes voluntária. Os dois lados dependem um do outro. A base que a comunidade já tem é suficiente para a v1: o Hub existe primeiro para valorizar quem já está, não para buscar volume. A conta vem de login social (Discord, GitHub, Google) ou de cadastro próprio, com redes vinculadas depois. O GitHub não é exigido para entrar no Hub nem para usar o Feed e o Mural; é exigido para entrar em squad, se candidatar e pedir validação, porque é o ambiente de trabalho dos squads e a fonte da evidência técnica. Visitantes leem o perfil público sem login, e nenhuma ação é possível sem ele.
 
 ## Product Purpose
@@ -33,9 +35,9 @@ O He4rt Hub é a referência da trajetória dos membros da comunidade He4rt Deve
 
 ## Capabilities and Constraints
 
-Este arquivo descreve o produto do MVP, as etapas 1 e 2 do Release Strategy. O que vem depois, o que ainda precisa ser decidido e as ideias sem escopo estão em `docs/proximos-passos.md`.
+Este arquivo descreve o escopo decidido do MVP, as etapas 1 e 2 do Release Strategy, não uma declaração de implementação concluída. As telas, regras e integrações que ainda faltam ou estão parciais continuam pendentes **para o MVP**, em `docs/pendencias-mvp.md`. Só o que foi adiado explicitamente fica em `docs/proximos-passos.md`.
 
-O que existe, uma linha cada, em quatro domínios:
+O que o produto deve oferecer, em quatro domínios:
 
 **Identidade e trajetória**
 
@@ -59,14 +61,16 @@ O que existe, uma linha cada, em quatro domínios:
 
 - **Mural da He4rt (POC):** página oficial de novidades, comunicados, candidaturas de projetos e eventos, aberta também a visitantes. A staff publica como He4rt Developers; membros reagem, sem comentários nem ordenação por popularidade. Rascunhos e histórico editorial ficam com a staff; local e endereço de encontros presenciais exigem login. Notificações são simuladas nesta POC. Não é o mural de vagas exclusivas.
 - **Feed:** publicações de aprendizado e divulgação de projetos pessoais. No diário, o membro registra o que aprendeu e como aplicou. Uma enquete mensal ("Como você está em relação ao seu objetivo?") substitui a pergunta obrigatória em cada publicação; a resposta é só da pessoa, e a staff vê apenas números agregados, sem nomes. Um projeto publicado no Showcase pode ser divulgado também no Feed, por escolha do autor ao publicar, com os retornos no Showcase. Um projeto pessoal da conta vinculada do GitHub ganha uma prévia curta com saída para o repositório. Só aparece no perfil público por escolha do autor; não equivale a entrega de squad nem a competência validada e não gera XP de diário.
-- **Fórum:** dúvidas e discussões, inclusive sobre projetos pessoais. O membro pode vincular um projeto divulgado à discussão para reunir a dúvida, os documentos do repositório e as respostas no mesmo lugar. Pode abrir mais de uma dúvida sobre o projeto, sem criar novas publicações no Feed. Essas conversas ficam entre membros enquanto a publicação estiver no Feed; quando ela fica privada ou é excluída, só o dono mantém acesso ao histórico. A escolha de exibir o projeto no perfil público não torna a conversa pública. Discussões gerais continuam públicas, com login para participar.
-- **Progresso e conquistas (etapa 4, depois do MVP):** XP e conquistas como reconhecimento no perfil, derivados de atividade apurada pela plataforma.
-- **Notificações:** sino na barra lateral com as não lidas, as mais recentes num painel lateral e uma página com todas. Cada pessoa lê só as próprias.
-- **Administração:** moderação, canal de denúncias, vagas, squads, validadores e conquistas manuais.
+- **Showcase:** apresentação de projetos para receber retornos da comunidade, com contribuição do autor identificada, regras de convivência, edição e exclusão pelo autor e canal de denúncia. Substitui o Fórum; rotas e textos antigos de discussão que restem no código não são escopo aprovado.
+- **Reconhecimento:** a staff pode criar, conceder e controlar conquistas manuais no MVP, com tela própria e origem identificada. XP e a expansão da gamificação ficam para a etapa 4, depois do MVP.
+- **Notificações:** sino na barra lateral, painel lateral com até três recentes e página com todas, filtros Todas/Não lidas/Validação. Inclui convites de capitão e avisos da validação, sem painel duplicado. Cada pessoa lê só as próprias.
+- **Ajuda:** central por tópicos, com imagens e cópia em Markdown. Links de ajuda levam à pergunta relevante; "Ainda com dúvida?" envia uma mensagem à staff.
+- **Administração:** moderação, canal de denúncias e pedidos, usuários, squads, validadores e conquistas manuais. Excluir uma conta exige aviso explícito de que a exclusão é permanente. Cadastro de vagas pertence à etapa 3.
 
 Regras que toda funcionalidade precisa manter:
 
 - **Validação não é certificado.** Não é nota, aprovação ou selo: é registro de evidência, com avaliador identificado e conflito de interesse declarado, e só é registrada com pontos fortes e pontos de melhoria. Prevê o caso de evidência insuficiente. É imutável, e correção ou contestação acontece por novo registro que não oculta o anterior.
+- **Evidência insuficiente não é o estágio "Validado".** O registro e o retorno são preservados, mas não contam como competência validada na jornada.
 - **O capitão não valida o próprio squad.** Ele registra o contexto; quem valida nunca é do squad nem trabalhou com o membro.
 - **A validação é da pessoa, não do squad.** Todo histórico distingue o que foi o membro do que foi o time.
 - **Validação é privada por padrão.** Só aparece no perfil público quando o membro escolhe publicar, uma a uma e sempre inteira. Cargo, empresa e certificações do validador sempre aparecem; quem não tem vínculo aparece como autônomo ou sem vínculo atual.
@@ -90,10 +94,13 @@ Regras que toda funcionalidade precisa manter:
 - **Squad não é encerrado.** Um squad fica inativo quando não há projeto encaminhado ou necessidade momentânea de desenvolvimento, mas nunca é apagado nem encerrado, e o log e o histórico dos membros são preservados. Sem projeto ativo, ele sai do Explorar padrão e aparece no filtro "Inativos" ou por link direto.
 - **Um projeto ativo por vez.** O squad tem um projeto ativo, sem exceção, e o projeto pausado continua sendo o projeto do squad. A pessoa pode fazer vários projetos no mesmo squad, um depois do outro.
 - **O projeto só encerra cumprido.** Só com os critérios de aceite cumpridos: o capitão pede, e a staff confere ou devolve dizendo o que falta. O capitão não encerra por desistência; se não quer seguir, pede para sair.
+- **Pausa não é descarte.** Sem condições de continuar, o projeto fica pausado com motivo. A staff recebe lembretes para reativá-lo. Não existe encerramento sem conclusão nem estado "descartado". O interino mantém o trabalho, mas o pedido de conclusão espera o capitão voltar.
+- **Lugar pertence à função.** Todos os projetos têm funções. Aceitar alguém depende de lugar livre na função escolhida; alocar em outra função exige escolha explícita e aviso, nunca uso silencioso de um lugar de outra área.
+- **Saída de membro tem confirmação.** O membro confirma que quer sair e tem 24 horas para desfazer. Isso não impõe espera à saída do capitão, que tem regra própria.
 - **Quem segue no projeto novo é escolha do capitão.** Ele decide pessoa por pessoa. Quem é levada pode recusar em 3 dias ("Não vou continuar"), e sem resposta continua. Quem não é levada sai com o fim do projeto, sem recusa, recebe um retorno curto e privado do capitão e pode se candidatar ao próximo.
 - **Inatividade não é punição.** O capitão é avisado aos 7 dias sem atividade e pode liberar o lugar a partir de 14 dias, contados da última atividade. Contam commits da pessoa no projeto, reviews e comentários dela em PR ou issue; mexer em card do board não conta. A pessoa tem 3 dias para responder à mensagem do capitão, e liberar o lugar exige retorno escrito a ela. A staff ajusta esses números.
 - **O capitão sai na hora.** Sair é direito do voluntário, e o squad não pode parar. Não há período de transição: o motivo vai só à staff, e o squad é avisado da saída e de quem assume, sem o motivo. A staff não aprova nem recusa a saída. Assume o subcapitão; sem ele, alguém do squad convidado pelo capitão que sai, que aceita ou recusa; só em último caso a staff aloca um capitão temporário. Num afastamento temporário, o subcapitão assume como interino; sem ele, a staff convida um interino; só se ninguém assumir o projeto pausa.
-- **O Hub não bloqueia capitão sozinho.** Ao alocar um capitão, a staff vê o histórico dele: projetos que conduziu, quantos concluiu e de quantos saiu antes. A staff pode convidar o capitão de outro squad, que aceita ou recusa e, se aceita, sai do atual pela regra da saída; o convite só vale se o squad de origem já tem subcapitão pronto.
+- **Saída não gera punição automática.** Ao alocar um capitão, a staff vê o histórico dele: projetos que conduziu, quantos concluiu e de quantos saiu antes. A staff pode convidar o capitão de outro squad, que aceita ou recusa; a mudança exige motivo e subcapitão pronto no squad de origem. Separadamente, o capitão que pausou um projeto fica 14 dias sem conduzir outro, prazo ajustável em Regras dos squads.
 - **O subcapitão é eleito pelo squad.** A votação abre sozinha 7 dias depois que o capitão assume, com 3 dias de inscrição e 3 de votação, e abre outra quando o subcapitão deixa o papel ou vira capitão. No projeto novo, quem era subcapitão segue no papel, com o mesmo "Não vou continuar" de 3 dias.
 - **Participação em squad faz parte da trajetória.** Ela não sai do perfil publicado. Quem não quer aparecer deixa o perfil não publicado e aparece como "Um membro".
 - **Vagas exclusivas continuam restritas.** Vaga restrita nunca fica acessível a quem não é membro, e o mural de vagas não agrega vagas de outros sites nem compete por volume. Essa regra não restringe a leitura do Mural da He4rt, a página oficial da comunidade.
@@ -107,7 +114,7 @@ Excluído de propósito: ser rede social, ser portal de recrutamento, agregar va
 - Telas que tratam do mesmo assunto mostram as mesmas informações: competências no registro de validação, na Matriz e no perfil, por exemplo. As áreas vêm da validação, e as demais telas as seguem.
 - Informação privada nunca é publicada automaticamente.
 - A medição de uso (PostHog e Clarity) existe desde o primeiro dia, com dados pessoais mascarados, campos de texto ocultos na gravação de sessão e aviso de coleta ao membro. O time decidiu integrar as duas ferramentas; o mapa para a engenharia vive em `docs/metricas.md`.
-- O tratamento de dados segue a LGPD, com proteção específica para membros menores de idade.
+- O tratamento de dados segue a LGPD. O acesso ao Hub é 18+; uma tentativa de cadastro abaixo da idade não cria conta nem conserva os dados informados.
 
 ## Brand Commitments
 
@@ -140,9 +147,9 @@ Excluído de propósito: ser rede social, ser portal de recrutamento, agregar va
 
 ## Release Strategy
 
-1. Fundação: identidade, perfil público, trajetória, feed como diário de aprendizado, preparação para o squad e medição de uso.
+1. Fundação: identidade, perfil público, trajetória, Feed como diário de aprendizado, Showcase, Mural da He4rt, ajuda, preparação para o squad e medição de uso.
 2. Squads e validação.
 3. Vagas exclusivas.
-4. Reconhecimento: XP e conquistas.
+4. Reconhecimento: XP e expansão da gamificação. Conquistas manuais da staff já fazem parte do MVP.
 
-O MVP são as etapas 1 e 2. As seguintes estão em `docs/proximos-passos.md`.
+O MVP são as etapas 1 e 2. Entregas incompletas dessas etapas estão em `docs/pendencias-mvp.md`; não passam automaticamente para depois do MVP. As etapas futuras estão em `docs/proximos-passos.md`.
````
