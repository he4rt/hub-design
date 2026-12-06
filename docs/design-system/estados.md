# Estados e chips

| | |
|---|---|
| Status | Em uso na main |
| Último registro | 2026_12_06_205250_design_spec_no_modelo |
| Conferido com a main | 2026-12-06, commit a89bf4f |
| Orb responsável | Documentação MVP (integração) |

Mapa dos estados do domínio para a família semântica de cor. Um estado nunca muda de família entre telas.

| Estado | Entidade | Família | Texto do chip |
| --- | --- | --- | --- |
| `draft` | projeto do capitão, antes da aprovação da staff | warning | Aguardando a staff |
| `provisioning` | projeto | neutral | Preparando |
| `paused` | projeto sem quem o conduza, último recurso | neutral | Pausado |
| `active` | projeto, squad | success | Ativo |
| `inactive` | squad | neutral | Inativo |
| vacancy | squad sem capitão | warning | Sem capitão · vacancy |
| awaiting-captain | squad cujo capitão saiu e a sucessão está em andamento | warning | Aguardando capitão |
| `open` | teste de entrada | info | Aguardando revisão |
| `approved` | teste de entrada | success | Teste aprovado |
| `closed` | teste de entrada | neutral | Fechado sem merge |
| `pending` | candidatura, entrega | warning | Pendente |
| `waitlisted` | candidatura | neutral | Lista de espera |
| `offered` | candidatura | info | Lugar oferecido |
| `accepted` | candidatura | success | Aceita |
| `declined` | candidatura | neutral | Recusada com retorno |
| `invite-expired` | candidatura | neutral | Convite não aceito |
| `ended` | candidatura (o projeto acabou antes da decisão) | neutral | Projeto encerrado (com uma curta justificativa) |
| devolvida | entrega | warning | Devolvida |
| `returned` | pedido de encerramento devolvido pela staff, com o que falta | neutral | Devolvido |
| `queued` | pedido de validação | neutral | Na fila |
| `offered` | pedido de validação | info | Oferecido a um validador |
| `awaiting-other-validator` | andamento do pedido de validação (membro e capitão) | warning | Aguardando outro validador |
| `invited` | indicação do capitão | warning | Aguardando resposta |
| `received` | denúncia ou mensagem à staff | warning | Recebida |
| `acknowledged` | denúncia ou mensagem à staff | info | Em análise |
| `decided` | denúncia ou mensagem à staff | success | Decidida |
| `accepted` | indicação do capitão | success | Aceita |
| `declined` | indicação do capitão | neutral | Não aceita |
| `assigned` | pedido de validação | info | Com um validador |
| `recorded` | validação | success | Registrada |
| ativo | validador | success | Ativo |
| pausa pedida | validador | warning | Pausa em análise |
| pausado | validador | neutral | Pausado |
| saída pedida | validador | warning | Saída em análise |
| evidência insuficiente | validação | neutral | Evidência insuficiente |
| contestação aberta | validação | warning | Revisão em andamento |
| não lida | validação recebida | info | Nova |
| privada | validação recebida | neutral | Privada |
| publicada | validação recebida | success | Publicada no perfil |
| Técnica / Não técnica | item do board | brand-tint / neutral | Técnica · Não técnica |
| competência | critério de avaliação | brand-tint | nome da competência |
| `unavailable` | repositório de projeto pessoal | neutral | Repositório indisponível |
| em breve | evento do mural | neutral | Em breve |
| hoje | evento do mural | info | Hoje |
| ao vivo | evento do mural | success | Ao vivo |
| encerrado | evento do mural | neutral | Encerrado |
| em breve | candidatura do mural | neutral | Em breve |
| abertas | candidatura do mural | success | Abertas |
| fecham hoje | candidatura do mural | warning | Fecham hoje |
| encerradas | candidatura do mural | neutral | Encerradas |
| em breve | janela de candidatura do projeto | neutral | Em breve |
| abertas | janela de candidatura do projeto | success | Abertas |
| fecham hoje | janela de candidatura do projeto | warning | Fecham hoje |
| encerradas | janela de candidatura do projeto | neutral | Encerradas |
| pausadas | janela de candidatura do projeto (squad sem capitão; o motivo não aparece) | neutral | Pausadas |
| rascunho | post do mural (só a staff vê) | neutral | Rascunho |
| agendado | post do mural (só a staff vê) | info | Agendado |
| despublicado | post do mural (só a staff vê) | neutral | Despublicado |

Regras:

- Chip é `label` (12/600) em pílula de 24px de altura, padding 0 10px.
- Um chip de família semântica nunca leva ícone; o ícone fica no botão ou no título ao lado.
- Contagens em navegação usam pílula 20px em `brand-bright` com `on-brand`.
