import { CircleCheck, UserRoundMinus } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'

/*
 * More member flows (docs: "Squads: proposta ao time"): several applications while outside a squad (4,
 * "Candidaturas ao mesmo tempo"), the offer of the second option (3.2), a Full-stack person offered a
 * Front-end seat (3.4) and the subcaptain stepping down. Local state only.
 */

const APPLICATIONS = [
  { id: 'agenda', project: 'Agenda', squad: 'Agenda Aberta', role: 'Front-end' },
  { id: 'catalogo', project: 'Catálogo', squad: 'Loja Comunitária', role: 'Front-end' },
  { id: 'painel', project: 'Painel', squad: 'Dados Abertos', role: 'Full-stack' },
]

/** Outside a squad: several applications; confirming one closes the others, not as a refusal. */
export function ManyApplications() {
  const [confirmed, setConfirmed] = useState(false)
  return (
    <Card>
      <CardHeader>
        <h2>Suas candidaturas</h2>
        <Badge variant="neutral">Fora de squad</Badge>
      </CardHeader>
      <p className="squad-page__muted">
        Fora de squad, você pode se candidatar a vários projetos. Ao confirmar a entrada em um, as outras candidaturas se encerram, sem contar como recusa.
      </p>
      <ul className="member-poc__changes">
        {APPLICATIONS.map((a) => {
          const offer = a.id === 'agenda'
          const badge = confirmed
            ? offer
              ? (['success', 'Você entrou'] as const)
              : (['neutral', 'Encerrada, sem recusa'] as const)
            : offer
              ? (['warning', 'Lugar reservado até 02/12'] as const)
              : (['info', 'Em conferência'] as const)
          return (
            <li key={a.id} className="member-poc__application">
              <span className="member-poc__stack">
                <span className="squad-page__name">
                  {a.project}, da {a.squad}
                </span>
                <span className="squad-page__muted">{a.role}</span>
              </span>
              <Badge variant={badge[0]}>{badge[1]}</Badge>
            </li>
          )
        })}
      </ul>
      {confirmed ? (
        <Callout icon={<CircleCheck size={16} aria-hidden />}>
          Você entrou na Agenda Aberta. As candidaturas ao Catálogo e ao Painel se encerraram e ficam no seu histórico, sem contar como recusa.
        </Callout>
      ) : (
        <>
          <p className="squad-page__muted">Ao confirmar a Agenda, as candidaturas ao Catálogo e ao Painel se encerram.</p>
          <div className="squad-page__actions">
            <Button onClick={() => setConfirmed(true)}>Confirmar a entrada na Agenda</Button>
            <Button variant="ghost">Recusar o lugar</Button>
          </div>
        </>
      )}
    </Card>
  )
}

/** 3.2: one offer per person. The main role only if she meets its criteria; otherwise, the second option. */
export function SecondOption() {
  const [confirmed, setConfirmed] = useState(false)
  return (
    <>
      <Card>
        <CardHeader>
          <h2>Retorno do Catálogo</h2>
          <Badge variant={confirmed ? 'success' : 'warning'}>{confirmed ? 'Você entrou' : 'Lugar reservado até 02/12'}</Badge>
        </CardHeader>
        <ul className="member-poc__changes">
          <li className="member-poc__application">
            <span className="member-poc__stack">
              <span className="squad-page__name">Back-end, sua função principal</span>
              <span className="squad-page__muted">Atendeu 1 de 3 critérios. Precisava de 2.</span>
            </span>
            <Badge variant="neutral">Ainda não atende</Badge>
          </li>
          <li className="member-poc__application">
            <span className="member-poc__stack">
              <span className="squad-page__name">Full-stack, sua segunda opção</span>
              <span className="squad-page__muted">Atendeu 3 de 4 critérios.</span>
            </span>
            <Badge variant="success">Atende</Badge>
          </li>
        </ul>
        <div className="member-poc__feedback">
          <strong>Retorno de Rafael Costa.</strong> Seu PR no loja-basement mostra tela e API juntas, com teste nas duas pontas: é o que o lugar de Full-stack pede. Para
          Back-end, faltou ver modelagem de regra de negócio com teste.
        </div>
      </Card>
      <Card>
        <CardHeader>
          <h2>Oferta de Full-stack</h2>
        </CardHeader>
        {confirmed ? (
          <p className="squad-page__muted">Você entrou como Full-stack. O convite do GitHub chega em seguida.</p>
        ) : (
          <>
            <p className="squad-page__muted">
              Você não atende aos critérios de Back-end, então vale a oferta da segunda opção. É uma oferta só: confirmar Full-stack não deixa uma candidatura de Back-end
              aberta.
            </p>
            <div className="squad-page__actions">
              <Button onClick={() => setConfirmed(true)}>Confirmar como Full-stack</Button>
              <Button variant="ghost">Recusar o lugar</Button>
            </div>
          </>
        )}
      </Card>
    </>
  )
}

/** 3.4: a Full-stack person offered a Front-end seat; confirming, her role becomes the seat's. */
export function FullStackOffer() {
  const [confirmed, setConfirmed] = useState(false)
  return (
    <Card>
      <CardHeader>
        <h2>Oferta de um lugar de Front-end</h2>
        <Badge variant={confirmed ? 'success' : 'warning'}>{confirmed ? 'Você entrou' : 'Lugar reservado até 02/12'}</Badge>
      </CardHeader>
      {confirmed ? (
        <p className="squad-page__muted">Você entrou na Loja Comunitária como Front-end. Sua trajetória registra a função do lugar.</p>
      ) : (
        <>
          <p className="squad-page__muted">
            Você estava na lista de espera de Full-stack. A lista de Front-end ficou vazia, e Rafael Costa conferiu você pelos critérios de Front-end: atendeu 3 de 4.
          </p>
          <div className="member-poc__feedback">
            <strong>Retorno de Rafael Costa.</strong> As telas do seu projeto Fila Zero seguem o design e têm teste de componente. É o que o lugar de Front-end pede agora.
          </div>
          <Callout icon={<CircleCheck size={16} aria-hidden />}>Ao confirmar, sua função no squad passa a ser Front-end, a do lugar.</Callout>
          <div className="squad-page__actions">
            <Button onClick={() => setConfirmed(true)}>Confirmar como Front-end</Button>
            <Button variant="ghost">Recusar e continuar na lista</Button>
          </div>
        </>
      )}
    </Card>
  )
}

/** The subcaptain steps down whenever he wants, without leaving the squad or his seat. */
export function SubcaptainStepDown() {
  const [state, setState] = useState<'active' | 'confirming' | 'left'>('active')
  return (
    <Card>
      <CardHeader>
        <h2>Você é o subcapitão</h2>
        <Badge variant={state === 'left' ? 'neutral' : 'tag'}>{state === 'left' ? 'Back-end' : 'Subcapitão'}</Badge>
      </CardHeader>
      {state === 'left' ? (
        <Callout icon={<UserRoundMinus size={16} aria-hidden />}>
          Você deixou a responsabilidade de subcapitão e continua no seu lugar de Back-end. O squad foi avisado, e quem quiser se indica.
        </Callout>
      ) : (
        <>
          <p className="squad-page__muted">
            Bruno, você ajuda o Rafael e assume se ele sair, sem deixar seu lugar de Back-end. Não há mandato: você pode deixar a responsabilidade quando quiser, sem
            sair do squad.
          </p>
          {state === 'confirming' ? (
            <div className="squad-page__actions">
              <Button variant="danger" onClick={() => setState('left')}>
                Confirmar
              </Button>
              <Button variant="ghost" onClick={() => setState('active')}>
                Cancelar
              </Button>
            </div>
          ) : (
            <div className="squad-page__actions">
              <Button variant="ghost" onClick={() => setState('confirming')}>
                Deixar de ser subcapitão
              </Button>
            </div>
          )}
        </>
      )}
    </Card>
  )
}
