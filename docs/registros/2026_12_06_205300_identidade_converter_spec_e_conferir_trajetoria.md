---
area: identidade
tipo: Correção da spec
orb: Squads
specs: [docs/identidade-e-perfil.md, docs/metricas.md]
commit_conferido: a89bf4f228ae1e9791477fd701e5893dde62fcf8
corrige: 2026_12_05_174823_denuncias_consolidar_decisoes_e_trabalho_parcial_do_mvp_3f904e3
---

# Identidade: perfil, enquete e estado atual sem apagar o histórico

## O que mudou

- A spec recebeu as seções e o cabeçalho do modelo de registros. O histórico original está preservado nos diffs reconstruídos, com replay byte a byte da versão conferida.
- Sai a ação inexistente `setSquadParticipationShown` do catálogo atual. A participação em squad não pode ser escondida individualmente; `shownOnProfile` é legado e não controla a exibição. A privacidade do perfil inteiro continua.
- O estágio Validado exige evidência suficiente. O retorno de evidência insuficiente permanece registrado, sem equivaler a competência validada.
- A enquete já tem card, histórico, ações, modelo e recorte da API. Frequência mensal é decisão. Escala de quatro opções, nota de 280 caracteres, mês UTC e dispensa mensal são comportamento atual a confirmar, não regras novas aprovadas.
- O bug de privacidade permanece Em aberto: `answerObjectiveCheckIn` envia `objective` e `progress` ao evento. O recorte de respostas no estado não corrige o acesso da staff a `state.events`.
- Permanecem as lacunas de idade em conta externa, termos versionados, confirmação de e-mail, recortes de identidade e exclusão. A divergência do catálogo de conquistas privadas/recusa foi encaminhada à integração; não se reabre a decisão de que conquista não nasce de recusa.

## Por quê

O texto negava a existência da enquete e ainda oferecia ocultação por participação removida do código. A conferência evita que o port para Laravel replique regras e ações obsoletas. Não houve alteração de código, teste visual nem alegação de entrega completa.

## Specs atualizadas

- `docs/identidade-e-perfil.md`: fluxos, regras, dados, ações, eventos, estado e Em aberto.
- `docs/metricas.md`: eventos próprios, sem resposta de enquete tratada como propriedade permitida.
