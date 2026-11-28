/** Long Markdown of the Showcase seed, kept apart so the seed itself reads as a list of projects. */

export const README_FILA_ZERO_SHOWCASE = `# Fila Zero

Agenda simples para clínicas pequenas: a recepção marca horários e confirma a chegada pelo celular.

## Por que existe

A clínica da minha mãe atende por ordem de chegada. Toda manhã formava fila na porta antes de abrir. Hoje três clínicas usam.

## Funcionalidades

- Agenda por profissional
- Check-in pelo celular da recepção
- Painel com consultas, check-ins e faltas do dia

## Rodando localmente

\`\`\`bash
composer install
php artisan migrate --seed
php artisan serve
\`\`\`

## Problema conhecido

O painel mostra faltas demais de manhã. Acho que a consulta conta como falta quem ainda nem chegou no horário marcado.
`

export const ARTICLE_FILAS = `# Filas no Laravel sem mistério

No meu primeiro estágio, o e-mail de boas-vindas simplesmente não saía. Passei uma semana procurando o erro até descobrir que ele estava esperando numa fila que ninguém processava.

## O que é uma fila

Uma fila guarda tarefas para serem feitas depois, fora da requisição. Quem acessa a página não espera o e-mail ser enviado: a tarefa entra na fila e um **worker** cuida dela em segundo plano.

## Seu primeiro job

Crie o job com o Artisan:

\`\`\`bash
php artisan make:job EnviarLembrete
\`\`\`

Depois, dispare o job de onde precisar:

\`\`\`php
EnviarLembrete::dispatch($consulta);
\`\`\`

## Rodando o worker

Sem um worker, o job fica parado na fila. Em desenvolvimento, deixe um terminal aberto com:

\`\`\`bash
php artisan queue:work
\`\`\`

> Se mudar o código do job, reinicie o worker: ele guarda a versão antiga na memória.

## Quando um job falha

O Laravel tenta de novo quantas vezes você mandar e, no fim, guarda o job na tabela \`failed_jobs\`. Dali dá para ver o erro e mandar de novo:

\`\`\`bash
php artisan queue:failed
php artisan queue:retry all
\`\`\`

## Acompanhando no Horizon

Com o Redis, o Horizon mostra cada fila, quanto tempo os jobs levam e quais falharam, num painel em \`/horizon\`.

1. Instale com \`composer require laravel/horizon\`
2. Publique os arquivos com \`php artisan horizon:install\`
3. Rode \`php artisan horizon\` no lugar do \`queue:work\`

## Para terminar

Comece com uma tarefa só, como o e-mail de boas-vindas. Quando ela sair da requisição e a página ficar mais rápida, o resto das filas faz sentido sozinho.
`

export const ABOUT_FILAS = `## Por que escrevi

No meu primeiro estágio, travei uma semana tentando entender por que o e-mail não saía. Era a fila.

## Para quem é

Para quem já fez um CRUD em Laravel mas nunca usou \`dispatch\`.

## O que o artigo cobre

1. O que é uma fila e quando usar
2. Criando o primeiro job
3. Rodando o worker com \`queue:work\`
4. Acompanhando tudo no Horizon

## Onde quero chegar

Um texto que leve do zero ao primeiro job rodando, numa tarde.
`
