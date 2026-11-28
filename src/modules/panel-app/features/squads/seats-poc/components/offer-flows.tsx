import { CalendarClock, UserMinus } from 'lucide-react'
import { useState } from 'react'
import { Field } from '@/components/field'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

/*
 * The captain's offer flows still without a screen (docs: "Squads: proposta ao time"): a Full-stack person
 * in a Front-end seat (3.4), a withdrawal from a reserved seat (2.6) and several seats open at once.
 * Local state only.
 */

type Log = (event: { tone: 'success' | 'move' | 'warning' | 'past'; title: string; meta: string }) => void

const FRONT = ['Monta telas em Livewire a partir do design', 'Escreve teste de componente', 'Explica as escolhas no PR', 'Cuida de acessibilidade básica']

/** 3.4: with the Front-end waitlist empty, a Full-stack person may take the seat if she meets its criteria. */
export function FullStackSeat({ log }: { log: Log }) {
  const [checks, setChecks] = useState<Record<string, 'meets' | 'not-yet' | undefined>>({})
  const [feedback, setFeedback] = useState('')
  const [sent, setSent] = useState(false)
  const met = FRONT.filter((c) => checks[c] === 'meets').length
  const needed = Math.ceil(FRONT.length / 2)
  const allChecked = FRONT.every((c) => checks[c])
  const ready = allChecked && met >= needed && feedback.trim().length >= 20

  return (
    <>
      <Callout icon={<UserMinus size={16} aria-hidden />}>
        Um lugar de Front-end ficou livre, e a lista de espera de Front-end está vazia. Júlia Martins está na lista de Full-stack.
      </Callout>
      <Card>
        <CardHeader>
          <span className="seats-poc__person">
            <Avatar src={null} name="Júlia Martins" size="sm" />
            <span className="seats-poc__stack">
              <span className="squad-page__name">Júlia Martins</span>
              <span className="squad-page__muted">Full-stack, na lista desde 18/11.</span>
            </span>
          </span>
          <Badge variant={sent ? 'info' : 'neutral'}>{sent ? 'Lugar reservado até 02/12' : 'Para conferir'}</Badge>
        </CardHeader>
        {sent ? (
          <p className="squad-page__muted">
            Oferta enviada. Se Júlia confirmar, a função dela passa a ser Front-end, a do lugar. Ela tem 3 dias para responder.
          </p>
        ) : (
          <>
            <p className="squad-page__muted">
              Confira a Júlia pelos critérios de Front-end, versão 2. Ela precisa atender a pelo menos {needed} de {FRONT.length}. Se atender, ocupa o lugar e passa a ter a
              função Front-end.
            </p>
            <ul className="seats-poc__seats">
              {FRONT.map((c) => (
                <li key={c} className="seats-poc__seat">
                  <span className="squad-page__name">{c}</span>
                  <ToggleGroup
                    type="single"
                    aria-label={c}
                    value={checks[c] ?? ''}
                    onValueChange={(v) => v && setChecks({ ...checks, [c]: v as 'meets' | 'not-yet' })}
                  >
                    <ToggleGroupItem value="meets">Atende</ToggleGroupItem>
                    <ToggleGroupItem value="not-yet">Ainda não</ToggleGroupItem>
                  </ToggleGroup>
                </li>
              ))}
            </ul>
            <p className="squad-page__muted">
              <span className="seats-poc__num">
                {met} de {FRONT.length}
              </span>{' '}
              atendidos. {allChecked && met < needed ? 'Não alcança o mínimo: o lugar continua livre até o próximo projeto, ou até você abrir candidaturas.' : ''}
            </p>
            <Field id="fullstack-feedback" label="Retorno para Júlia" required hint="Ela recebe no Hub, com o motivo.">
              <Textarea
                id="fullstack-feedback"
                value={feedback}
                placeholder="Por que ela atende ao lugar de Front-end e o que esperar da função."
                onChange={(e) => setFeedback(e.target.value)}
              />
            </Field>
            <div className="squad-page__actions">
              <Button
                disabled={!ready}
                onClick={() => {
                  setSent(true)
                  log({ tone: 'move', title: 'Oferta de Front-end para Júlia Martins', meta: `Full-stack, atendeu ${met} de ${FRONT.length}. Vale até 02/12.` })
                }}
              >
                Oferecer o lugar de Front-end
              </Button>
            </div>
          </>
        )}
      </Card>
    </>
  )
}

/** 2.6: the person with the reserved seat gave up; the Hub points to the next, the captain confirms in 2 days. */
export function ReservedWithdrawal({ log }: { log: Log }) {
  const [sent, setSent] = useState(false)
  return (
    <>
      <Callout variant="warning" icon={<UserMinus size={16} aria-hidden />}>
        Ana Souza desistiu do lugar de Front-end que estava reservado para ela até 02/12. Desistir não conta como recusa.
      </Callout>
      <Card>
        <CardHeader>
          <h2>O lugar passa para a próxima da lista</h2>
          <Badge variant={sent ? 'info' : 'warning'}>{sent ? 'Lugar reservado até 03/12' : 'Confirmar até 30/11'}</Badge>
        </CardHeader>
        <span className="seats-poc__person">
          <Avatar src={null} name="Diego Ramos" size="sm" />
          <span className="seats-poc__stack">
            <span className="squad-page__name">Diego Ramos</span>
            <span className="squad-page__muted">Segundo da lista de espera de Front-end, desde 21/11. Atendeu 2 de 4 critérios na versão 2.</span>
          </span>
        </span>
        {sent ? (
          <p className="squad-page__muted">Oferta enviada ao Diego, com 3 dias cheios para confirmar. Os dias que a Ana usou não contam para ele.</p>
        ) : (
          <>
            <p className="squad-page__muted">
              O Hub já indicou o Diego. Você confere em até 2 dias se ele ainda atende. Os 3 dias dele só começam quando a oferta sai.
            </p>
            <div className="squad-page__actions">
              <Button
                onClick={() => {
                  setSent(true)
                  log({ tone: 'move', title: 'Oferta de Front-end para Diego Ramos', meta: 'Ana Souza desistiu. 3 dias cheios, até 03/12.' })
                }}
              >
                Ainda atende: enviar oferta
              </Button>
            </div>
          </>
        )}
      </Card>
    </>
  )
}

const OPEN = [
  { name: 'Ana Souza', since: '20/11' },
  { name: 'Diego Ramos', since: '21/11' },
]

/** Several seats open at once: the offers go out together, one seat reserved for each, so nobody loses a seat to someone faster. */
export function SimultaneousOffers({ log }: { log: Log }) {
  const [sent, setSent] = useState(false)
  return (
    <Card>
      <CardHeader>
        <h2>2 lugares de Front-end livres</h2>
        <Badge variant={sent ? 'info' : 'warning'}>{sent ? '2 ofertas enviadas' : 'Confirmar até 30/11'}</Badge>
      </CardHeader>
      <p className="squad-page__muted">
        Com mais de um lugar aberto, as ofertas saem juntas. Cada pessoa tem um lugar reservado só para ela, e ninguém perde o lugar porque outra confirmou antes.
      </p>
      <ol className="seats-poc__seats" aria-label="Primeiras da lista de espera de Front-end">
        {OPEN.map((p) => (
          <li key={p.name} className="seats-poc__seat">
            <span className="seats-poc__person">
              <Avatar src={null} name={p.name} size="sm" />
              <span className="seats-poc__stack">
                <span className="squad-page__name">{p.name}</span>
                <span className="squad-page__muted">Na lista desde {p.since}.</span>
              </span>
            </span>
            <Badge variant={sent ? 'info' : 'neutral'}>{sent ? 'Reservado até 03/12' : 'Indicada pelo Hub'}</Badge>
          </li>
        ))}
      </ol>
      {sent ? (
        <Callout icon={<CalendarClock size={16} aria-hidden />}>Cada uma tem 3 dias para confirmar. Se alguém não confirmar, o lugar dela vai para a próxima da lista.</Callout>
      ) : (
        <div className="squad-page__actions">
          <Button
            onClick={() => {
              setSent(true)
              log({ tone: 'move', title: '2 ofertas de Front-end enviadas', meta: 'Ana Souza e Diego Ramos, juntas. Até 03/12.' })
            }}
          >
            As duas ainda atendem: enviar as 2 ofertas
          </Button>
        </div>
      )}
    </Card>
  )
}
