---
area: docs
tipo: Funcionalidade
orb: Reconstruído do git log (autor do commit: Amp)
specs: [docs/proximos-passos.md]
commit_conferido: 6f39fb2
---

# Baixar meus dados e excluir a própria conta em Configurações

## O que mudou

- `docs/proximos-passos.md` alterado (+2 −2 linhas).

## Por quê

- "Baixar meus dados" (panel-app.settings.data-export.show): JSON com conta, perfil, trajetória, publicações, squads, validações e notificações do próprio membro, sem hash de senha, sem notas só da staff e sem dado de outra pessoa; sem recibo de idempotência.
- "Excluir conta" (panel-app.settings.account.destroy): anonimiza a conta como dizem os Termos (contribuições no log; validações sem o nome do titular), confirmada com a senha ou com o e-mail digitado em conta só social; recusa capitão, validador ativo e staff; a API encerra todas as sessões.
- users.deleted_at no schema, na escrita e na leitura; eventos data_exported e account_deleted.
- Em aberto, sem escolher lado: Termos × decisão do Daniel de 02/12 sobre as validações.

## Specs atualizadas

- docs/proximos-passos.md

## Diff original

Reconstruído de `git show 6f39fb2`, com o horário do commit em Brasília. Guarda também o texto que este commit substituiu.

````diff
diff --git a/docs/proximos-passos.md b/docs/proximos-passos.md
index 63d66ea..14cb100 100644
--- a/docs/proximos-passos.md
+++ b/docs/proximos-passos.md
@@ -67,7 +67,7 @@ quatro. O código já tem Matriz, Showcase e Mural, que o `PRODUCT.md` não cita
 | --- | --- | --- | --- |
 | PostHog e Clarity | Decidido em 04/12: integrar. Ainda não implementado | Os eventos só gravam numa tabela local. O aviso de coleta diz que as duas ferramentas estão ativas. O mapa para a engenharia está em `docs/metricas.md` | `docs/metricas.md` |
 | Login com Discord e Google | Fica para depois | Os botões aparecem e falham fora do modo debug | Levantamento de lacunas, 04/12 |
-| Excluir a própria conta | Fica para depois. Daniel decidiu (02/12) o que acontece com as validações: somem para o membro, inclusive no perfil, e ficam no histórico de quem registrou | O Hub não tem a opção. Excluir usuário no admin falha em quem tem registros | `docs/validation.md`, levantamento de lacunas |
+| Excluir a própria conta | Base fixa do MVP, implementada em 04/12 pelo que os termos dizem (as validações ficam sem o nome do titular). **Em aberto:** Daniel decidiu (02/12) que as validações somem para o membro, inclusive no perfil, e ficam no histórico de quem registrou; os dois textos não batem e o time não escolheu | Configurações › Excluir conta anonimiza a conta. Excluir usuário no admin falha em quem tem registros | `docs/identidade-e-perfil.md`, `docs/validation.md`, levantamento de lacunas |
 | Personificação pela staff | Fica para depois | Só existe como atalho do painel de debug | Levantamento de lacunas, 04/12 |
 | Banners da home | Fica para depois | Há modelo e seed (`homeBanners`), sem tela | `src/mocks/db.ts` |
 | Docs complementares inexistentes | Pendente | O `PRODUCT.md` cita squads, validação, métricas, competências, privacidade e integrações. Existem squads, validação e métricas (`docs/metricas.md`). Faltam competências, privacidade e integrações | `PRODUCT.md`, `docs/` |
@@ -190,7 +190,7 @@ Depende de: decidir quais dos 48 eventos fora do `PRODUCT_METRICS.md` entram (`d
 Depende de: item 17 (18+), para o que cruza com Basement e Job Finder.
 
 - Login real com Discord e Google, ou tirar os botões.
-- Excluir a própria conta, com a regra das validações que o Daniel decidiu em 02/12.
+- Decidir qual texto vale para as validações de quem excluiu a conta (termos ou decisão do Daniel de 02/12). A tela de excluir a conta já existe e segue os termos.
 - Docs de competências, privacidade e integrações, antes da integração.
 - Integração com Basement e Job Finder e identidade única, com origem, integridade e histórico preservados.
 
````
