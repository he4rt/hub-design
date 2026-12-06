---
area: docs
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/proximos-passos.md]
commit_conferido: a785773
---

# Login e vínculo com Discord e Google pelo OAuth do provedor

## O que mudou

- `docs/proximos-passos.md` alterado (+10 −9 linhas).

## Por quê

Os botões vão ao provedor e voltam pelo callback, que roda as mesmas ações do GitHub.
Sem credenciais a API diz que o login não foi configurado. Decisões da Dandan de 04/12
em proximos-passos: só encerra concluído, staff aprova issue sugerida, avisos da
validação só no sino, P19 com o Felipe, Matriz com a Amanda.

## Specs atualizadas

- docs/proximos-passos.md

## Diff original

Reconstruído de `git show a785773`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/proximos-passos.md b/docs/proximos-passos.md
index 14cb100..8938736 100644
--- a/docs/proximos-passos.md
+++ b/docs/proximos-passos.md
@@ -66,7 +66,7 @@ quatro. O código já tem Matriz, Showcase e Mural, que o `PRODUCT.md` não cita
 | Item | Estado | Hoje no código | Fonte |
 | --- | --- | --- | --- |
 | PostHog e Clarity | Decidido em 04/12: integrar. Ainda não implementado | Os eventos só gravam numa tabela local. O aviso de coleta diz que as duas ferramentas estão ativas. O mapa para a engenharia está em `docs/metricas.md` | `docs/metricas.md` |
-| Login com Discord e Google | Fica para depois | Os botões aparecem e falham fora do modo debug | Levantamento de lacunas, 04/12 |
+| Login com Discord e Google | **Decidido em 04/12: o login existe.** OAuth escrito; falta criar o app em cada provedor e definir as credenciais | `server/social-oauth.ts`. Sem credenciais o botão mostra "login não configurado". Não testado com provedor real | `docs/integracoes.md` |
 | Excluir a própria conta | Base fixa do MVP, implementada em 04/12 pelo que os termos dizem (as validações ficam sem o nome do titular). **Em aberto:** Daniel decidiu (02/12) que as validações somem para o membro, inclusive no perfil, e ficam no histórico de quem registrou; os dois textos não batem e o time não escolheu | Configurações › Excluir conta anonimiza a conta. Excluir usuário no admin falha em quem tem registros | `docs/identidade-e-perfil.md`, `docs/validation.md`, levantamento de lacunas |
 | Personificação pela staff | Fica para depois | Só existe como atalho do painel de debug | Levantamento de lacunas, 04/12 |
 | Banners da home | Fica para depois | Há modelo e seed (`homeBanners`), sem tela | `src/mocks/db.ts` |
@@ -87,10 +87,10 @@ Amanda e Sther, além da Dandan.
 
 | # | Pergunta | Quem decide | O que bloqueia | O que já se sabe |
 | --- | --- | --- | --- | --- |
-| 1 | O que é "mudar a natureza" do teste de entrada, e quem decide? | Time | A regra "vale para sempre e para qualquer squad": sem isso não se sabe quando refazer o teste | O teste é um PR com merge, revisado por qualquer pessoa da staff. Vale para sempre |
-| 2 | Quem aprova uma issue sugerida por membro de fora? | Time | A lista de issues na página do teste de entrada, quando a sugestão vem de fora | A staff e os capitães marcam issues com um rótulo. Membros de fora podem sugerir (7K). Sem issues: "Sem issues no momento" e a opção de propor uma melhoria |
+| 1 | O que é "mudar a natureza" do teste de entrada, e quem decide? | Time | **Depois do MVP.** A regra "vale para sempre e para qualquer squad" fica como está | Dandan (04/12): detalhar melhor depois do MVP. Falta definir o que muda a natureza (outro tipo de entrega? outra stack?), quem decide (a staff?), como a pessoa é avisada e se refaz o teste inteiro ou só a parte nova |
+| 2 | Quem aprova uma issue sugerida por membro de fora? | Dandan, 04/12 | Nada | **Decidido:** a staff aprova. A sugestão vira pedido na fila de Pedidos; aprovada, a issue ganha o rótulo `teste-de-entrada` e entra na lista; recusada, volta com motivo, e a pessoa é avisada no sino |
 | 3 | Quais áreas entram na lista do MVP, e como a validação trata PO e QA? A tela do catálogo já está decidida (ver abaixo) | Time | A lista inicial do catálogo e a ordem de abrir cada área na validação. Função nova só entra depois de abrir a área na validação | Hoje: Front-end, Back-end e Mobile. O 7K sugeriu Análise de Dados, Infraestrutura, QA, DevOps, Cybersecurity e PO (se o capitão não for o PO). Na v1 a validação é só de desenvolvimento; Dados e QA são focos dentro das áreas (`docs/validation.md`) |
-| 4 | Estado "descartado" do projeto ou "só encerra concluído"? | Dandan confirma | O fluxo do projeto que não tem como seguir | A decisão de 04/12 diz que o projeto só encerra com os critérios de aceite cumpridos. A proposta de projeto "descartado" (7K e Dandan) a contradiz. As entregas aceitas e validadas ficariam na trajetória |
+| 4 | Estado "descartado" do projeto ou "só encerra concluído"? | Dandan, 04/12 | Nada | **Decidido:** só encerra quando concluído (critérios de aceite cumpridos). Não existe "descartado". Projeto sem como seguir fica "Pausado", com motivo, e a staff recebe lembrete periódico para reativá-lo |
 | 5 | Prazo e prorrogação do afastamento temporário do capitão. Quem pode ser interino? | Dandan | Nada | **Decidido** pela Dandan nas conversas com a Amanda (04/12). Detalhe em `docs/squads.md` |
 | 6 | O que acontece com candidatura e lista de espera quando o projeto é pausado? | Time | A pausa do projeto | O 7K respondeu "Sim", sem dizer a quê. A Amanda: com o projeto pausado, as pessoas ficam livres para outro projeto da mesma área e perdem a vaga reservada |
 | 7 | A staff pode convidar o capitão de outro squad ativo? | Dandan, 04/12 | Nada | **Decidido:** pode, mas só se o squad de origem já tem subcapitão pronto, a pessoa aceita e a staff escreve o motivo da mudança. A trava está no código. Falta exigir um subcapitão em todo squad |
@@ -114,16 +114,16 @@ Amanda e Sther, além da Dandan.
 | 9 | Quem não pode validar | Dandan, 04/12 | Nada | **Decidido:** não valida quem é ou foi do mesmo squad do membro, nem quem trabalhou com ele em outro squad. O código já faz isso. Ver "Decidido pela Dandan em 04/12" |
 | 10 | Trocar "ainda não" por "Retorno para crescer"? | Dandan, 04/12 | Nada | **Decidido:** sim. Ainda não implementado |
 | 11 | Mínimo de anos de atuação para ser validador? | Dandan, 04/12 | Nada | **Decidido:** sem mínimo de anos; basta ser maior de 18 anos |
-| 12 | Como fica a validação aberta (P19)? | Felipe | Não dá para dizer: o repositório não descreve a P19 | **Pendência do Felipe.** A ideia é dele e não está escrita em lugar nenhum. Ele descreve a P19 antes de o time decidir |
-| 13 | Os Avisos da validação passam para o sino, e o painel Avisos sai? | Time | A tela da fila do validador | Hoje os avisos estão no sino e num painel lateral aberto pela fila |
+| 12 | Como fica a validação aberta (P19)? | Felipe | Nada além da explicação dele | **Pendência do Felipe:** ele precisa explicar o que é a P19. Ninguém sabe, e o repositório não a descreve. A ideia é dele |
+| 13 | Os Avisos da validação passam para o sino, e o painel Avisos sai? | Dandan, 04/12 | Nada | **Decidido:** os avisos ficam só no sino. O painel próprio sai da fila do validador, e `/app/notifications` ganha o filtro "Validação". Em implementação |
 
 ### Perfil, Matriz e identidade
 
 | # | Pergunta | Quem decide | O que bloqueia | O que já se sabe |
 | --- | --- | --- | --- | --- |
 | 14 | O interruptor "Aberta a oportunidades", que só a staff vê, continua? | Dandan, 04/12 | Nada | **Decidido:** continua como está |
-| 15 | Matriz: o membro pode baixar a meta? | Time | A regra da meta da Matriz | Hoje a meta só pode ficar no nível de hoje ou acima. Preferência da Dandan: poder refazer a autoavaliação e baixar o nível. O time não respondeu |
-| 16 | Senioridade e áreas da Matriz | Time | A Matriz como parte do perfil | O `PRODUCT.md` diz "sem senioridade geral". A Matriz pede de Júnior 1 a Sênior. A Matriz tem 4 áreas (Front-end, Back-end, Cybersegurança e QA), o perfil tem 8 e a validação tem 3 |
+| 15 | Matriz: o membro pode baixar a meta? | Dandan, Amanda | A regra da meta da Matriz | **Próximos passos**, depois do MVP. Hoje a meta só pode ficar no nível de hoje ou acima. Preferência da Dandan: poder refazer a autoavaliação e baixar o nível, porque reconhecer as próprias habilidades faz parte. A Dandan conversa com a Amanda, que fez a Matriz |
+| 16 | Senioridade e áreas da Matriz | Dandan, Amanda | A Matriz como parte do perfil | **Próximos passos.** A Dandan precisa ver isso com a Amanda. O `PRODUCT.md` diz "sem senioridade geral". A Matriz pede de Júnior 1 a Sênior. A Matriz tem 4 áreas (Front-end, Back-end, Cybersegurança e QA), o perfil tem 8 e a validação tem 3. Regra já decidida: as áreas vêm da validação, e telas do mesmo assunto mostram as mesmas informações |
 | 17 | 18+ vale para contas que vêm da Basement e do Job Finder? | Dandan, 04/12 | Nada | **Decidido:** sim, o 18+ vale também para essas contas. O Basement pode ter menores, e o Daniel decide isso na integração |
 
 ### Oportunidades e reconhecimento
@@ -189,7 +189,8 @@ Depende de: decidir quais dos 48 eventos fora do `PRODUCT_METRICS.md` entram (`d
 
 Depende de: item 17 (18+), para o que cruza com Basement e Job Finder.
 
-- Login real com Discord e Google, ou tirar os botões.
+- Deixar o limite de tentativas de login configurável pelo super admin (hoje 5 senhas erradas e 15 minutos de espera, números sugeridos e aprovados pela Dandan em 04/12, fixos no código).
+- Criar o app do Discord e do Google, cadastrar a URL de retorno e definir as credenciais; testar o login de ponta a ponta.
 - Decidir qual texto vale para as validações de quem excluiu a conta (termos ou decisão do Daniel de 02/12). A tela de excluir a conta já existe e segue os termos.
 - Docs de competências, privacidade e integrações, antes da integração.
 - Integração com Basement e Job Finder e identidade única, com origem, integridade e histórico preservados.
````
