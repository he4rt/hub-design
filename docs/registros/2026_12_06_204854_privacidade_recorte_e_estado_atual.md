---
area: privacidade
tipo: Correção da spec
orb: Backend relacional com autenticação
specs: [docs/privacidade.md]
commit_conferido: a89bf4f228ae1e9791477fd701e5893dde62fcf8
corrige: 2026_12_05_174823_privacidade_historico_3f904e3
---

# Privacidade: recorte do diário e estado real dos lotes parciais

## O que mudou

- A spec passa ao modelo de estado atual, com os quadros de audiência, consentimentos, ações, erros e pendências preservados. As quatro revisões anteriores estão nos registros `privacidade_historico_*`, com patches integrais e datas de autoria em Brasília.
- Sai a afirmação de que a API envia `objectiveProgress` dos posts de terceiros. `viewState` já põe o campo em `null` e também limpa as revisões entregues à sessão admin; outros leitores não recebem revisões. A nota antiga fica preservada neste histórico, não como bug atual.
- O problema distinto da enquete permanece em Em aberto: `answerObjectiveCheckIn` envia `objective` e `progress` no evento. O recorte de linhas individuais/agregados não resolve esse caminho. Não foi corrigido código nem habilitada coleta externa.
- As afirmações antigas “sem tela/tabela/ação” de denúncias e “sem suspensão de membro” são substituídas pelo estado parcial/implementado verificável. Acesso ao caso depende de `reportsFor` e grupo designado, não de ser capitão ou staff genericamente. A retirada da ação individual de esconder participação em squad também é registrada, sem declarar todo o lote validado.
- O acesso administrativo a e-mail/data de nascimento é explicitado; hash de senha nunca sai. A regra 18+ para contas externas e a integração futura de PostHog/Clarity já foram decididas, mas continuam com entrega pendente.
- O trecho equivalente em `docs/feed.md` foi encaminhado à [orb Feed](https://ampcode.com/threads/T-01a22dad-73fd-708b-9040-82ffc11f2408), que é a única responsável por editar essa spec.
- A nota de recuperação/confirmação separa digest em `auth_mail_tokens` de mensagem com link completo em `auth_mail_outbox.body`. A caixa privada não contém só hashes: sua proteção depende também da separação e do acesso restrito ao debug da staff, como implementado em `server/mail.ts`.

## Por quê

A nota do diário estava atrasada em relação a `server/actions.ts::viewState`. As notas de ausência de código não refletiam a consolidação parcial do MVP. Corrigir o diagnóstico documental não equivale a validar o produto nem a resolver o bloqueio real de privacidade do check-in.

## Specs atualizadas

- `docs/privacidade.md`: cabeçalho, Fluxos, Regras, Ações e erros, Eventos, Estado na main e Em aberto.
- `docs/feed.md`: correção encaminhada à responsável, não editada neste lote.
