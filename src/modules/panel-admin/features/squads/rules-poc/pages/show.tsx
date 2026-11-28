import { Lock, Minus, Plus, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { TrailLog, TrailLogItem } from '@/components/ui/trail-log'
import { useDebugActions } from '@/debug/use-debug-actions'
import './show.css'

/*
 * Design POC (Dandan): "Regras dos squads", the numbers decided as hypothesis v0 in one place, to adjust
 * with data. Only the super admin changes them; one value for every squad; a change needs a reason, goes to
 * the log, applies only to new processes, and captains are told in the Hub. Local state only.
 */

type Rule = { id: string; label: string; unit: string; value: number; min: number; max: number; metric: string; measured: string }
type Group = { title: string; rules: Rule[] }
type Event = { id: string; title: string; meta: string }

const GROUPS: Group[] = [
  {
    title: 'Oferta e lista de espera',
    rules: [
      { id: 'offer', label: 'Prazo para confirmar a oferta', unit: 'dias', value: 3, min: 1, max: 7, metric: 'Perdem o prazo', measured: '12%' },
      { id: 'check', label: 'Capitão confere o lugar que abriu', unit: 'dias', value: 2, min: 1, max: 5, metric: 'Atrasadas', measured: '1 de 9' },
    ],
  },
  {
    title: 'Candidatura',
    rules: [
      { id: 'per-seat', label: 'Candidaturas por lugar livre', unit: 'por lugar', value: 3, min: 1, max: 10, metric: 'Janelas que fecham cheias', measured: '4 de 6' },
      { id: 'window-max', label: 'Teto de candidaturas por janela', unit: 'candidaturas', value: 15, min: 5, max: 50, metric: 'Batem o teto', measured: '1 de 6' },
      { id: 'criteria', label: 'Critérios do capitão por função', unit: 'critérios', value: 5, min: 1, max: 8, metric: 'Média usada', measured: '3,4' },
    ],
  },
  {
    title: 'Squad',
    rules: [
      { id: 'size', label: 'Tamanho máximo, com o capitão', unit: 'pessoas', value: 8, min: 3, max: 12, metric: 'Cheios sem gente nova', measured: '0' },
      { id: 'resend', label: 'Reenvios do convite do GitHub', unit: 'reenvio', value: 1, min: 0, max: 3, metric: 'Expiram', measured: '2 de 31' },
      { id: 'extensions', label: 'Extensões sem a staff', unit: 'extensões', value: 2, min: 0, max: 4, metric: 'Pedem a terceira', measured: '1 de 7' },
    ],
  },
  {
    title: 'Atividade',
    rules: [
      { id: 'warn', label: 'Aviso de inatividade', unit: 'dias', value: 10, min: 5, max: 20, metric: 'Voltam depois do aviso', measured: '64%' },
      { id: 'release', label: 'Lugar livre por inatividade', unit: 'dias', value: 20, min: 10, max: 20, metric: 'Liberados por mês', measured: '3' },
    ],
  },
  {
    title: 'Liderança e contestação',
    rules: [
      { id: 'notice', label: 'Aviso de saída do capitão', unit: 'dias', value: 15, min: 7, max: 30, metric: 'Passagem ao subcapitão', measured: '9 dias' },
      { id: 'vote', label: 'Votação de subcapitão e capitão', unit: 'dias', value: 7, min: 3, max: 14, metric: 'Sem maioria', measured: '1 de 4' },
      { id: 'contest', label: 'Contestar e responder', unit: 'dias cada', value: 3, min: 2, max: 7, metric: 'Respostas no prazo', measured: '5 de 6' },
    ],
  },
]

const ALL = GROUPS.flatMap((g) => g.rules)
const INITIAL = Object.fromEntries(ALL.map((r) => [r.id, r.value])) as Record<string, number>

export default function Show() {
  const [params, setParams] = useSearchParams()
  // ?como=admin shows the screen to a staff member who is not super admin: read only.
  const readOnly = params.get('como') === 'admin'
  const [values, setValues] = useState(INITIAL)
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [reason, setReason] = useState('')
  const [saved, setSaved] = useState('')
  const [log, setLog] = useState<Event[]>([])

  useDebugActions('POC: regras dos squads', [
    { label: 'Ver como super admin', run: () => setParams({}) },
    { label: 'Ver como staff (só leitura)', run: () => setParams({ como: 'admin' }) },
    { label: 'Recomeçar', run: () => (setValues(INITIAL), setLog([]), setEditing(null), setSaved('')) },
  ])

  function start(rule: Rule) {
    setEditing(rule.id)
    setDraft(String(values[rule.id]))
    setReason('')
    setSaved('')
  }

  return (
    <div className="rules-poc">
      <PageHeader
        title="Regras dos squads"
        description="Prazos e limites que valem para todos os squads. Começam como hipótese e mudam com dados."
      />
      <Callout icon={readOnly ? <Lock size={16} aria-hidden /> : <ShieldCheck size={16} aria-hidden />}>
        {readOnly
          ? 'Só o super admin muda estas regras.'
          : saved || 'A mudança vale para processos novos. Os capitães são avisados no Hub.'}
      </Callout>

      <div className="rules-poc__grid">
        <div className="rules-poc__col">
          {GROUPS.map((g) => (
            <Card key={g.title}>
              <CardHeader>
                <h2>{g.title}</h2>
              </CardHeader>
              <ul className="rules-poc__rows">
                {g.rules.map((rule) => {
                  const open = editing === rule.id
                  const n = Number(draft)
                  const valid = draft.trim() !== '' && Number.isInteger(n) && n >= rule.min && n <= rule.max
                  const changed = valid && n !== values[rule.id]
                  const ready = changed && reason.trim().length >= 10
                  const adjusted = values[rule.id] !== rule.value
                  return (
                    <li key={rule.id} className="rules-poc__row" data-open={open || undefined}>
                      <div className="rules-poc__line">
                        <span className="rules-poc__stack">
                          <span className="rules-poc__name">
                            {rule.label}
                            {adjusted && <Badge variant="info">Ajustado</Badge>}
                          </span>
                          <span className="rules-poc__muted">
                            {rule.metric}: <span className="rules-poc__num">{rule.measured}</span>
                          </span>
                        </span>
                        <span className="rules-poc__value">
                          <span className="rules-poc__num rules-poc__big">{values[rule.id]}</span>
                          <span className="rules-poc__muted">{rule.unit}</span>
                        </span>
                        {!readOnly && (
                          <Button variant="secondary" size="sm" disabled={open} onClick={() => start(rule)}>
                            Ajustar
                          </Button>
                        )}
                      </div>
                      {open && (
                        <div className="rules-poc__edit">
                          <div className="rules-poc__field">
                            <Label htmlFor={`value-${rule.id}`}>Novo valor</Label>
                            <div className="rules-poc__stepper">
                              <Button
                                variant="secondary"
                                size="sm"
                                aria-label="Diminuir"
                                disabled={!valid || n <= rule.min}
                                onClick={() => setDraft(String(n - 1))}
                              >
                                <Minus size={16} aria-hidden />
                              </Button>
                              <Input
                                id={`value-${rule.id}`}
                                type="number"
                                inputMode="numeric"
                                min={rule.min}
                                max={rule.max}
                                value={draft}
                                aria-invalid={!valid || undefined}
                                onChange={(e) => setDraft(e.target.value)}
                              />
                              <Button
                                variant="secondary"
                                size="sm"
                                aria-label="Aumentar"
                                disabled={!valid || n >= rule.max}
                                onClick={() => setDraft(String(n + 1))}
                              >
                                <Plus size={16} aria-hidden />
                              </Button>
                              <span className="rules-poc__muted">{rule.unit}</span>
                            </div>
                            <span className="rules-poc__hint">
                              Mínimo {rule.min}, máximo {rule.max}.
                            </span>
                          </div>
                          <div className="rules-poc__field">
                            <Label htmlFor={`reason-${rule.id}`}>Motivo</Label>
                            <Textarea
                              id={`reason-${rule.id}`}
                              rows={2}
                              value={reason}
                              placeholder="O que os dados mostraram. Ex.: 12% perdem o prazo, quase todos no fim de semana."
                              onChange={(e) => setReason(e.target.value)}
                            />
                          </div>
                          <div className="rules-poc__actions">
                            <Button
                              disabled={!ready}
                              onClick={() => {
                                setValues({ ...values, [rule.id]: n })
                                setLog([
                                  { id: crypto.randomUUID(), title: `${rule.label}: de ${values[rule.id]} para ${n} ${rule.unit}`, meta: `Daniel Reis, super admin. ${reason.trim()}` },
                                  ...log,
                                ])
                                setSaved(`${rule.label}: agora ${n} ${rule.unit}. Capitães avisados.`)
                                setEditing(null)
                              }}
                            >
                              Salvar
                            </Button>
                            <Button variant="ghost" onClick={() => setEditing(null)}>
                              Cancelar
                            </Button>
                            <span className="rules-poc__hint">
                              {!valid ? `Use de ${rule.min} a ${rule.max}.` : !changed ? 'Mude o valor para salvar.' : !ready ? 'Escreva o motivo.' : ''}
                            </span>
                          </div>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </Card>
          ))}
        </div>

        <Card className="rules-poc__log">
          <CardHeader>
            <h2>Log das regras</h2>
          </CardHeader>
          <TrailLog>
            {log.map((e) => (
              <TrailLogItem key={e.id} tone="move" title={e.title} meta={e.meta} />
            ))}
            <TrailLogItem tone="past" title="Inatividade: lugar livre de 30 para 20 dias" meta="Decisão da Dandan: 30 dias era muito. 28/11." />
            <TrailLogItem tone="past" title="Regras criadas como hipótese v0" meta="Proposta ao time. 26/11." />
          </TrailLog>
        </Card>
      </div>
    </div>
  )
}
