import { CalendarClock, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Textarea } from '@/components/ui/textarea'
import { TrailLog, TrailLogItem } from '@/components/ui/trail-log'
import { useDebugActions } from '@/debug/use-debug-actions'
import './show.css'

/*
 * Design POC: the staff reviews a contestation of "Ainda não atende" (docs: "Squads: proposta ao time", 2.8).
 * Only the contested criterion is reviewed, within 3 days. Local state only: no action, no store.
 */

type Verdict = 'upheld' | 'member-right'
type State = { started: boolean; due: 'ok' | 'today'; decided: Verdict | null; verdict: Verdict | null; note: string }

const base: State = { started: false, due: 'ok', decided: null, verdict: null, note: '' }

/** Each scenario opens directly from the POC index (`?cenario=`). */
const SCENARIOS: Record<string, State> = {
  'antes-do-inicio': base,
  'prazo-hoje': { ...base, due: 'today' },
  'lugar-preenchido': { ...base, started: true },
  'decidida-razao': { ...base, decided: 'member-right', note: 'O PR ana-souza/loja-basement#7 tem teste de componente para o cupom inválido. O critério atende.' },
  'decidida-mantida': { ...base, decided: 'upheld', note: 'O PR testa só a função de cálculo, não o componente. O critério continua sem evidência.' },
}

/** The criteria version Ana read when she applied, with the captain's check. Only the contested one is reviewed. */
const CHECKS = [
  { criterion: 'Monta telas em Livewire a partir do design', verdict: 'meets' },
  { criterion: 'Escreve teste de componente', verdict: 'not-yet', contested: true },
  { criterion: 'Explica as escolhas no PR', verdict: 'not-yet' },
  { criterion: 'Cuida de acessibilidade básica', verdict: 'not-yet' },
] as const

const NEEDED = Math.ceil(CHECKS.length / 2)

export default function Show() {
  const [params] = useSearchParams()
  const scenario = params.get('cenario') ?? 'antes-do-inicio'
  return <Poc key={scenario} start={SCENARIOS[scenario] ?? base} />
}

function Poc({ start }: { start: State }) {
  const [s, setS] = useState(start)
  const set = (patch: Partial<State>) => setS((prev) => ({ ...prev, ...patch }))
  const met = CHECKS.filter((c) => c.verdict === 'meets').length + (s.decided === 'member-right' ? 1 : 0)
  const missing = [!s.verdict && 'escolher a decisão', s.note.trim().length < 20 && 'escrever a nota (ao menos 20 caracteres)'].filter(Boolean) as string[]

  useDebugActions('POC: contestação de admissão', [
    { label: 'Recomeçar', run: () => setS(base) },
    { label: 'Prazo da staff vence hoje', run: () => set({ due: 'today' }) },
    { label: 'Lugar já preenchido (projeto começou)', run: () => set({ started: true }) },
    { label: 'Preencher a nota', run: () => set({ note: 'O PR ana-souza/loja-basement#7 tem teste de componente para o cupom inválido. O critério atende.' }) },
  ])

  return (
    <div className="contestation-poc">
      <PageHeader title="Contestação de admissão" description="Você revê só o critério que a pessoa apontou, em até 3 dias. Dados de exemplo; nada é gravado." />

      <Card>
        <CardHeader>
          <span className="contestation-poc__person">
            <Avatar src={null} name="Ana Souza" size="sm" />
            <span className="contestation-poc__stack">
              <h2>Ana Souza contestou um critério</h2>
              <span className="contestation-poc__muted">Loja Comunitária, projeto Checkout, como Front-end. Capitão Rafael Costa.</span>
            </span>
          </span>
          {s.decided ? <Badge variant="success">Decidida</Badge> : <Badge variant="warning">Revisão em andamento</Badge>}
        </CardHeader>
        {!s.decided && (
          <Callout variant={s.due === 'today' ? 'warning' : 'rule'} icon={<CalendarClock size={16} aria-hidden />}>
            {s.due === 'today' ? 'O prazo da staff vence hoje, 29/11.' : 'Aberta em 26/11. A staff responde até 29/11.'}{' '}
            {s.started
              ? 'O projeto já começou, e o lugar de Front-end foi preenchido.'
              : 'O projeto Checkout só começa depois desta decisão.'}
          </Callout>
        )}
      </Card>

      <div className="contestation-poc__grid">
        <div className="contestation-poc__col">
          <Card>
            <CardHeader>
              <h2>O critério contestado</h2>
              <span className="contestation-poc__muted">Versão 2, a que Ana leu</span>
            </CardHeader>
            <p className="contestation-poc__criterion">Escreve teste de componente</p>
            <p className="contestation-poc__muted">O capitão marcou “Ainda não”.</p>
            <div className="contestation-poc__block">
              <span className="contestation-poc__label">O que Ana escreveu</span>
              <p>
                O teste de componente está no PR <span className="contestation-poc__mono">ana-souza/loja-basement#7</span>. Ele cobre o cupom
                inválido no carrinho.
              </p>
            </div>
            <Card variant="inset">
              <span className="contestation-poc__label">Evidência no GitHub</span>
              <span className="contestation-poc__mono">ana-souza/loja-basement#7</span>
              <span className="contestation-poc__muted">Testes do carrinho: cupom inválido. Merged em 12/11.</span>
              <a className="contestation-poc__link" href="https://github.com" target="_blank" rel="noreferrer">
                Abrir no GitHub
              </a>
            </Card>
            <div className="contestation-poc__block">
              <span className="contestation-poc__label">Retorno do capitão</span>
              <p>
                O carrinho mostra que você monta tela a partir do design. Faltou ver teste de componente e as escolhas explicadas no PR. Um bom
                caminho é a issue <span className="contestation-poc__mono">he4rt/loja#41</span>, que pede os dois.
              </p>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <h2>Os outros critérios</h2>
              <span className="contestation-poc__muted">Não entram na revisão</span>
            </CardHeader>
            <ul className="contestation-poc__checks">
              {CHECKS.map((c) => (
                <li key={c.criterion} data-contested={'contested' in c || undefined}>
                  <span>{c.criterion}</span>
                  {'contested' in c ? (
                    <Badge variant="warning">Contestado</Badge>
                  ) : c.verdict === 'meets' ? (
                    <Badge variant="success">Atende</Badge>
                  ) : (
                    <Badge variant="neutral">Ainda não</Badge>
                  )}
                </li>
              ))}
            </ul>
            <p className="contestation-poc__muted">
              Apta com {NEEDED} de {CHECKS.length}. Hoje Ana tem 1. Se este critério atender, ela fica com 2 e está apta.
            </p>
          </Card>
        </div>

        <div className="contestation-poc__col">
          {s.decided ? (
            <Decided s={s} met={met} />
          ) : (
            <Card>
              <CardHeader>
                <h2>Sua decisão</h2>
              </CardHeader>
              <RadioCards aria-label="Decisão" value={s.verdict ?? ''} onValueChange={(v) => set({ verdict: v as Verdict })}>
                <RadioCard value="member-right" label="Ana tem razão" description="O critério atende. Ela fica apta." />
                <RadioCard value="upheld" label="A conferência do capitão vale" description="O critério continua “Ainda não”." />
              </RadioCards>
              {s.verdict === 'member-right' && (
                <p className="contestation-poc__muted">
                  {s.started
                    ? 'O lugar já foi preenchido, então o projeto ganha um lugar a mais de Front-end, só para Ana. Ninguém perde o lugar, e esse lugar não conta no limite da janela.'
                    : 'A candidatura volta para o capitão antes de qualquer lugar ser preenchido, e Ana concorre em igualdade com quem está apto.'}
                </p>
              )}
              <Field id="note" label="Nota da decisão" required hint="Ana e o capitão leem esta nota.">
                <Textarea id="note" value={s.note} onChange={(e) => set({ note: e.target.value })} placeholder="O que você conferiu no critério e na evidência." />
              </Field>
              <FormMessage tone="error">{s.note || s.verdict ? (missing.length ? `Falta ${missing.join(' e ')}.` : '') : ''}</FormMessage>
              <div className="contestation-poc__actions">
                <Button disabled={missing.length > 0} onClick={() => set({ decided: s.verdict })}>
                  Registrar decisão
                </Button>
              </div>
              <p className="contestation-poc__muted">Quem decide é alguém da staff de fora do squad. A decisão entra no histórico do capitão, que só a staff vê.</p>
            </Card>
          )}

          <Card>
            <CardHeader>
              <h2>Histórico do capitão</h2>
              <span className="contestation-poc__muted">Só a staff vê</span>
            </CardHeader>
            <TrailLog>
              {s.decided && (
                <TrailLogItem
                  tone={s.decided === 'member-right' ? 'warning' : 'past'}
                  title={s.decided === 'member-right' ? 'Contestação de Ana aceita' : 'Contestação de Ana mantida'}
                  meta="Teste de componente. Hoje."
                />
              )}
              <TrailLogItem tone="past" title="Contestação de Diego mantida" meta="Revisa o PR de outra pessoa. Lembretes, 03/2026." />
            </TrailLog>
            <p className="contestation-poc__muted">Contestações aceitas que se repetem indicam critério mal escrito ou retorno pouco honesto.</p>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Decided({ s, met }: { s: State; met: number }) {
  const right = s.decided === 'member-right'
  return (
    <Card>
      <CardHeader>
        <h2>Decisão registrada</h2>
      </CardHeader>
      <p className="contestation-poc__criterion">{right ? 'Ana tem razão' : 'A conferência do capitão vale'}</p>
      <div className="contestation-poc__block">
        <span className="contestation-poc__label">Nota</span>
        <p>{s.note}</p>
      </div>
      <Callout icon={<ShieldCheck size={16} aria-hidden />}>
        {right
          ? s.started
            ? `Ana fica apta, com ${met} de ${CHECKS.length}. O projeto ganhou um lugar a mais de Front-end, só para ela; ela tem 3 dias para confirmar.`
            : `Ana fica apta, com ${met} de ${CHECKS.length}. A candidatura voltou para o capitão, e o projeto começa depois da escolha dele.`
          : 'Ana continua com “Ainda não atende”. Ela pode se candidatar de novo, mostrando o que mudou nos critérios que faltaram.'}
      </Callout>
      <p className="contestation-poc__muted">Ana e o capitão receberam a nota no Hub e por e-mail. A contestação não pode ser aberta de novo.</p>
    </Card>
  )
}
