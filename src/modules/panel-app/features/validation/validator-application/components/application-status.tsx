import { Briefcase, ChartColumnBig, Check, CircleCheck, CircleX, ChevronDown, ExternalLink, FileText, Layers, Link2, Tag, X, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { StateChip } from '@/components/state-chip'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { useNow } from '@/hooks/use-now'
import type { ValidatorApplication } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { DECLINE_MOTIVES, reopensAt, specialtyLabel } from '@/mocks/validation'
import './application-status.css'

type StepState = 'done' | 'current' | 'waiting' | 'declined' | 'approved'

/**
 * The request as the member follows it: the steps side by side, then what was sent. A decision adds
 * its own block (an approval, or the staff's feedback and the time left to ask again); what was
 * sent folds away under it.
 */
export function ApplicationStatus({ application, onReapply }: { application: ValidatorApplication; onReapply?: () => void }) {
  const decision = application.status === 'declined' ? application.decision : null
  const approval = application.status === 'approved' ? application.decision : null
  const decided = decision ?? approval
  const steps: { title: string; text: string; state: StepState }[] = [
    { title: 'Pedido enviado', text: formatDate(application.createdAt), state: 'done' },
    decided
      ? { title: 'Análise da staff', text: 'Perfil e referências', state: 'done' }
      : { title: 'Análise da staff', text: 'Pelos critérios do roteiro', state: 'current' },
    decision
      ? { title: 'Decisão', text: formatDate(decision.decidedAt), state: 'declined' }
      : approval
        ? { title: 'Decisão', text: formatDate(approval.decidedAt), state: 'approved' }
        : { title: 'Decisão', text: 'Aguardando a análise', state: 'waiting' },
  ]

  return (
    <Card className="application-status">
      <CardHeader>
        <div className="application-status__title">
          <h2>Seu pedido</h2>
          {!decided && <p>Sem prazo definido: a staff é voluntária.</p>}
        </div>
        {/* A decision speaks through its own block below; the chip would only repeat it. */}
        {!decided && <StateChip entity="validator-application" state={application.status} />}
      </CardHeader>

      <ol className="application-status__steps">
        {steps.map((step) => (
          <li key={step.title} data-state={step.state} aria-current={step.state === 'current' ? 'step' : undefined}>
            <span className="application-status__dot" aria-hidden>
              {(step.state === 'done' || step.state === 'approved') && <Check size={12} strokeWidth={3} />}
              {step.state === 'declined' && <X size={12} strokeWidth={3} />}
            </span>
            <strong>{step.title}</strong>
            <span className="application-status__step-text">{step.text}</span>
          </li>
        ))}
      </ol>

      {approval && (
        <section className="application-status__feedback" data-tone="approved" aria-labelledby="approval-title">
          <header>
            <CircleCheck size={24} aria-hidden />
            <div>
              <h3 id="approval-title">Candidatura aprovada</h3>
              <p>A staff aprovou o seu pedido para validar.</p>
            </div>
          </header>
        </section>
      )}

      {decision && (
        <section className="application-status__feedback" aria-labelledby="decline-title">
          <header>
            <CircleX size={24} aria-hidden />
            <div>
              <h3 id="decline-title">Candidatura recusada</h3>
              <p>No momento, a staff não aprovou o seu pedido para validar.</p>
            </div>
          </header>
          <dl>
            {decision.motive && (
              <Feedback icon={Tag} label="Motivo">
                {DECLINE_MOTIVES[decision.motive]}
              </Feedback>
            )}
            <Feedback icon={FileText} label="Justificativa">
              {decision.reason}
            </Feedback>
            <Feedback icon={ChartColumnBig} label="Como pode melhorar">
              {decision.nextSteps}
            </Feedback>
          </dl>
        </section>
      )}

      {/* Pending: what was sent is the whole story. Declined: it folds under the feedback. */}
      <Collapsible className="application-status__sent" defaultOpen={!decided}>
        <CollapsibleTrigger className="application-status__sent-trigger" disabled={!decided}>
          <h3>O que você enviou</h3>
          {decided && (
            <span>
              Ver detalhes <ChevronDown size={16} aria-hidden />
            </span>
          )}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <dl>
            <Detail icon={Layers} label="Especialização">
              {specialtyLabel(application)}
            </Detail>
            <Detail icon={Briefcase} label="Contexto atual">
              {application.company ? `${application.jobTitle}, ${application.company}` : `${application.jobTitle}, sem vínculo atual`}
            </Detail>
            <Detail icon={Link2} label="Referências">
              <ul>
                {application.links.map((link) => (
                  <li key={link}>
                    <a href={link} target="_blank" rel="noreferrer" title={link}>
                      <span>{link.replace(/^https?:\/\/(www\.)?/, '')}</span>
                      <ExternalLink size={14} aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </Detail>
          </dl>
        </CollapsibleContent>
      </Collapsible>

      {decision && <ReapplyCountdown at={reopensAt(decision.decidedAt)} onReapply={onReapply} />}
    </Card>
  )
}

const MINUTE = 60_000

/** Days, hours and minutes until the member can ask again, live; no seconds, so it never races. */
function ReapplyCountdown({ at, onReapply }: { at: number; onReapply?: () => void }) {
  const now = useNow()
  // Rounded up: "0 minutos" only once the time is really over.
  const left = Math.max(0, Math.ceil((at - now) / MINUTE))
  const parts = [
    { value: Math.floor(left / (24 * 60)), one: 'dia', many: 'dias' },
    { value: Math.floor(left / 60) % 24, one: 'hora', many: 'horas' },
    { value: left % 60, one: 'minuto', many: 'minutos' },
  ]
  return (
    <section className="application-status__countdown" aria-labelledby="reapply-title">
      <div className="application-status__countdown-text">
        <h3 id="reapply-title">{left > 0 ? 'Você pode pedir de novo em' : 'Você já pode pedir de novo'}</h3>
        <p>
          {left > 0
            ? `A partir de ${formatDate(new Date(at).toISOString())}. Use esse tempo para trabalhar no retorno.`
            : 'O formulário começa do seu perfil atualizado.'}
        </p>
      </div>
      <ol>
        {parts.map((part) => (
          <li key={part.many}>
            <strong>{String(part.value).padStart(2, '0')}</strong>
            <span>{part.value === 1 ? part.one : part.many}</span>
          </li>
        ))}
      </ol>
      {/* Same label while it waits: the countdown beside it already says how long. */}
      <Button className="application-status__reapply" disabled={left > 0} onClick={onReapply}>
        Pedir de novo
      </Button>
    </section>
  )
}

/** One part of the staff's feedback: icon, the part in bold, then the text under it. */
function Feedback({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div>
      <Icon size={18} aria-hidden />
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

function Detail({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="application-status__detail">
      <dt>
        <Icon size={16} aria-hidden />
        {label}
      </dt>
      <dd>{children}</dd>
    </div>
  )
}
