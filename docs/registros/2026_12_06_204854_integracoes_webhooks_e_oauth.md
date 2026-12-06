---
area: integracoes
tipo: Correção da spec
orb: Backend relacional com autenticação
specs: [docs/integracoes.md]
commit_conferido: a89bf4f228ae1e9791477fd701e5893dde62fcf8
corrige: 2026_12_05_174823_integracoes_historico_3f904e3
---

# Integrações: OAuth, webhooks reais e limites da simulação

## O que mudou

- A spec passa ao modelo aprovado, com cabeçalho de estado/responsável, seções na ordem da convenção e histórico fora da spec. Todos os provedores, credenciais, rotas, erros, decisões e pendências continuam documentados.
- A lista de handlers passa a incluir `push`, `issue_comment`, `pull_request_review_comment`, `installation` e `installation_repositories`, além dos eventos já listados. O manifest também assina `projects_v2`, sem ramo próprio no dispatcher. `issues` não tem subscrição nem ramo atual; a função de debug para issues não prova integração real. A auditoria anterior listava `issues` entre as omissões: esta conferência refinou o achado, sem inventar handler.
- Créditos do README são propostos por PR, não gravados diretamente na branch principal. A rota OAuth de Discord/Google entra também na tabela de rotas; a implementação existe, mas configuração e aceite real permanecem pendentes.
- A confirmação de e-mail distingue a página GET/POST da API, existente, da entrada pela interface do app, ausente. O vínculo GitHub não é mais obrigatório no onboarding.
- O README da raiz ainda descrevia Discord/Google como apenas simulados/não integrados. A correção foi encaminhada à integradora, responsável por esse arquivo, que confirmou que publicará seu próprio registro. Este lote não edita README nem configura provedores.
- O armazenamento de e-mail deixa de ser descrito como se guardasse só hashes: `auth_mail_tokens` guarda o digest, mas `auth_mail_outbox.body` contém a mensagem com o link completo. A caixa é separada e a inspeção exige debug e sessão staff (`server/mail.ts::request`, `messages`); isso não elimina os links utilizáveis do corpo.

## Por quê

A spec precisa distinguir o que o GitHub assina, o que `server/github-sync.ts::handleWebhook` processa e o que só existe como simulação. Código escrito, credencial configurada e teste num provedor real são estados diferentes. A conversão segue o [modelo aprovado](https://ampcode.com/artifacts/modelo-de-documentacao-do-hub-fa2e2fd4-1443-47d3-92cf-9119f98f816d).

Os registros `integracoes_historico_*` reconstroem todas as cinco revisões anteriores desta spec a partir do Git, com patches integrais e `%ad` em Brasília. Isso inclui a restauração de seções apagadas no commit do OAuth (`795f73e`); a remoção temporária não desaparece do histórico.

## Specs atualizadas

- `docs/integracoes.md`: Resumo, Fluxos, Telas e rotas, Regras, Ações e erros, Eventos, Estado na main e Em aberto.
- README: encaminhado à [thread de integração](https://ampcode.com/threads/T-01a24dbc-d033-71a6-b51b-bf1ec91f53f1), sem edição por esta orb.
