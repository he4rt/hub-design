---
area: landing
tipo: Criação
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/landing.md]
commit_conferido: 11fab06
---

# Documentação por domínio e decisões do time de 04/12

## O que mudou

- `docs/landing.md` criado (+156 −0 linhas).

Seções novas ou renomeadas:

- Landing
- Resumo
- Decisões
- Regras
- Blocos da página, em ordem
- CTA
- Squads
- Mural na landing
- Na comunidade
- Rodapé
- Rotas e ações
- Quem vê o quê
- Estados e erros esperados
- Eventos de métrica
- Ações de debug
- Ainda não implementado
- Em aberto

## Por quê

Atualiza PRODUCT.md e PRODUCT_METRICS.md para o MVP, reescreve docs/squads.md e
docs/validation.md com as decisões fechadas, e cria os documentos de feed, mural,
landing, notificações e ajuda, denúncias e pedidos, identidade e perfil,
competências, privacidade, integrações, staff, métricas e próximos passos.

## Specs atualizadas

- docs/landing.md

## Diff original

Reconstruído de `git show 11fab06`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/landing.md b/docs/landing.md
new file mode 100644
index 0000000..ea50dcb
--- /dev/null
+++ b/docs/landing.md
@@ -0,0 +1,156 @@
+# Landing
+
+Regras da landing page do Hub (`/`): os blocos, a chamada para o cadastro (CTA) e a prévia do Mural. O
+código está em `src/modules/landing/features/home/pages/welcome.tsx` e em
+`src/modules/landing/layouts/landing-layout.tsx`.
+
+O módulo `landing` também serve as páginas públicas de squad e projeto (`/squads…`, em
+[`squads.md`](./squads.md)) e o perfil público (`/members/:username`). Este documento trata só da
+página inicial e do que a cerca (barra e rodapé). O que o time só decidiu, sem código, está marcado
+como **Decidido em 04/12, ainda não implementado**.
+
+## Resumo
+
+- A landing é pública e não pede login. Mostra o que o Hub é, como funciona, os squads em andamento, o
+  Mural e a agenda da comunidade.
+- A chamada principal leva ao cadastro. Quem já está logado vê "Ir para o Hub".
+- Todo fato da página vem do estado do Hub (squads, projetos, posts do Mural). As grades de quadrados e
+  o gráfico dos passos são só decoração.
+- Nenhum número que muda (membros, cadastros, vagas) fica escrito na página.
+- A landing não dispara nenhum evento de métrica.
+
+## Decisões
+
+| Tema | Decisão | Origem |
+| --- | --- | --- |
+| Acesso | Visitantes leem a landing e o perfil público sem login. Participar, validar, se candidatar e editar perfil exigem login | PRODUCT.md |
+| Números | Número que muda nunca fica fixo em copy ou interface | PRODUCT.md |
+| Vocabulário | "Membro", "squad", "capitão", "validação". A validação nunca é chamada de certificado, aprovação ou nota | PRODUCT.md |
+| Lema | "Da comunidade para a comunidade" fica no rodapé | Código; lema do PRODUCT.md |
+| Squad inativo | Não aparece na landing, porque não diz nada a quem chega | Código (`welcome.tsx`) |
+| Capitão | O nome só aparece se o perfil dele estiver publicado | Código |
+| Mural na landing | Três posts publicados, sem eventos. Qualquer pessoa pode ler | Código |
+| GitHub | Só é exigido para entrar em squad, se candidatar e pedir validação. Entrar no Hub não exige | Decidido em 04/12 (consenso). Ainda não implementado: o onboarding exige hoje |
+
+## Regras
+
+### Blocos da página, em ordem
+
+| Bloco | Conteúdo | Quando aparece |
+| --- | --- | --- |
+| Barra | Logo, "Squads" (`/squads`) e, para o visitante, "Entrar" (`/app/login`) e "Criar conta" (`/app/register`). Logado: "Ir para o Hub" | Sempre |
+| Hero | "Aprenda fazendo, com a comunidade." e "Projetos de verdade, revisão de quem entende e um perfil que mostra tudo isso." | Sempre |
+| Manifesto | "Na He4rt, você aprende com quem já faz." e quatro frases: alguém lê o código, prática num projeto real, cada entrega registrada, quem aprendeu volta | Sempre |
+| Como funciona | Três passos: "Crie seu perfil", "Entre num squad" e "Receba uma validação" | Sempre |
+| Conheça os squads | Squads em andamento (âncora `/#squads`) | Sempre. Sem squad, fica só o título e o texto |
+| Mural da He4rt | Três posts do Mural | Só com post publicado |
+| Na comunidade | Até três próximos encontros | Só com evento futuro |
+| Convite final | "A comunidade já está acontecendo. Falta você." | Sempre |
+| Rodapé | Canais, lema, "Squads" e "Quer apoiar a comunidade? Fale com a gente" | Sempre |
+
+As seções aparecem ao entrar na tela. `prefers-reduced-motion` desliga a animação.
+
+### CTA
+
+| Quem vê | Hero | Convite final |
+| --- | --- | --- |
+| Visitante | "Fazer parte da comunidade" (`/app/register`, ação principal) e "Entrar" (`/app/login`) | "Fazer parte da comunidade" e "Entrar no Discord" (`https://discord.gg/he4rt`, nova aba) |
+| Logado | "Ir para o Hub" (`/app`) | "Ir para o Hub" e "Entrar no Discord" |
+
+### Squads
+
+- Entram só squads ativos que têm projeto ativo.
+- Um squad tem **lugar livre** quando a janela de candidaturas do projeto está aberta (ou fecha hoje) e
+  uma função tem vaga.
+- Até dois squads com lugar livre viram cards grandes: nome, texto, stack (até quatro), os lugares
+  livres, as funções, o prazo e o capitão. Vêm primeiro os de prazo mais próximo.
+- Sem nenhum squad com lugar livre, a página lista até quatro squads em andamento, com o projeto atual.
+- Havendo mais squads, aparece "Ver todos os squads" (`/squads`). A landing anuncia lugares, não a
+  falta deles. Uma função cheia fica só na página do squad.
+
+### Mural na landing
+
+- Mostra os três posts publicados mais recentes. Eventos ficam de fora, porque a landing tem a seção
+  "Na comunidade".
+- Cada item tem o tipo, a data, o título, o texto e, na Candidatura, "Candidaturas até [data]".
+- O item abre `/app/mural/:postId` e o botão "Ver o Mural" abre `/app/mural`. Os dois são públicos.
+- O texto da seção é "Os avisos oficiais da comunidade. Qualquer pessoa pode ler."
+- A seção some se não houver post publicado. Rascunho, agendado e despublicado não contam.
+- Regras do Mural: [`mural.md`](./mural.md).
+
+### Na comunidade
+
+- Mostra até três próximos encontros, com data, dia da semana, hora, tipo e lugar.
+- A lista vem de `labEvents`, em `src/lib/events.ts`, uma agenda de exemplo gerada a partir do dia de
+  hoje. Ela não vem dos posts de evento do Mural.
+
+### Rodapé
+
+- Os canais são Instagram, Twitch, Discord, X, DEV e LinkedIn, como ícones. O WhatsApp não aparece na
+  landing.
+- O contato de apoio é um `mailto:`. A página nunca imprime o endereço.
+
+## Rotas e ações
+
+| Rota | Tela | Arquivo |
+| --- | --- | --- |
+| `/` | Landing | `landing/features/home/pages/welcome.tsx` |
+| `/squads` | Squads públicos | `landing/features/squads/squads/pages/index.tsx` |
+| `/squads/:squad` e `/squads/:squad/projects/:project` | Squad e projeto públicos | `landing/features/squads/squads/…` |
+| `/members/:username` | Perfil público | `landing/features/community/profiles/pages/show.tsx` |
+
+A landing não tem ação mockada. Ela só lê o estado. Quem muda o que ela mostra são as ações de squads
+e do Mural.
+
+## Quem vê o quê
+
+| | Visitante | Membro logado |
+| --- | --- | --- |
+| Landing inteira | Sim | Sim |
+| CTA | Cadastrar e entrar | "Ir para o Hub" |
+| Squads ativos com projeto ativo | Sim | Sim |
+| Nome do capitão | Só com perfil publicado | Só com perfil publicado |
+| Posts publicados do Mural | Sim | Sim |
+
+## Estados e erros esperados
+
+| Situação | O que acontece |
+| --- | --- |
+| Nenhum squad com lugar livre | Lista até quatro squads em andamento |
+| Nenhum squad ativo | A seção fica só com título e texto, sem aviso |
+| Mural sem post publicado | A seção some |
+| Sem evento futuro | A seção "Na comunidade" some |
+
+A landing não tem formulário nem ação, então não tem erro esperado.
+
+## Eventos de métrica
+
+- A landing não dispara nenhum evento do `src/mocks/analytics.ts`.
+- O funil começa em `account_created`, que dispara quando a conta é criada no cadastro
+  (`/app/register`) para onde o CTA leva.
+
+## Ações de debug
+
+| Página | Ações |
+| --- | --- |
+| Página inicial | Abrir um perfil publicado; abrir um perfil privado; sair da conta de membro; fechar as candidaturas do Checkout; adicionar 6 squads ativos; deixar todos os squads inativos |
+
+## Ainda não implementado
+
+- **GitHub opcional.** Decidido em 04/12, consenso. A landing leva ao cadastro, e o onboarding ainda
+  exige o vínculo do GitHub.
+
+## Em aberto
+
+- **Prévia do Instagram.** Anotação da Dandan de 04/12, não é regra: começar com a seleção manual de 3
+  a 6 posts pela staff. Não existe tela nem dado.
+- **Canal oficial.** O `PRODUCT.md` diz que o WhatsApp é a comunidade oficial. A landing mostra só o
+  Discord, e o convite do WhatsApp só aparece no Mural, para quem está logado.
+- **Agenda da landing.** Ela usa a lista de exemplo, e não os eventos do Mural. Falta decidir de onde
+  vêm os eventos reais.
+- **Texto da validação.** O passo 3 diz que quem avalia é "de fora do squad". O `validation.md` diz o
+  mesmo, mas o código só exclui quem é do mesmo projeto. O time ainda não decidiu se um membro do
+  squad pode validar outro.
+- **Medição.** O `PRODUCT.md` pede evento definido para toda funcionalidade nova, e a landing não tem
+  nenhum.
+- **Squads vazios.** A seção de squads não tem mensagem para o caso de nenhum squad ativo.
````
