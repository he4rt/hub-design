import { Lock, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout } from '@/components/ui/callout'
import { Card, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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
      { id: 'offer', label: 'Prazo para confirmar a oferta', unit: 'dias', value: 3, min: 1, max: 7, metric: 'Pessoas que perdem o prazo', measured: '12% no último mês' },
      { id: 'check', label: 'Capitão confere o lugar que abriu', unit: 'dias', value: 2, min: 1, max: 5, metric: 'Conferências atrasadas', measured: '1 de 9' },
    ],
  },
  {
    title: 'Candidatura',
    rules: [
      { id: 'per-seat', label: 'Candidaturas por lugar livre na janela', unit: 'por lugar', value: 3, min: 1, max: 10, metric: 'Janelas que fecham cheias', measured: '4 de 6' },
      { id: 'window-max', label: 'Teto de candidaturas na janela', unit: 'candidaturas', value: 15, min: 5, max: 50, metric: 'Janelas que batem o teto', measured: '1 de 6' },
      { id: 'criteria', label: 'Critérios do capitão por função', unit: 'critérios', value: 5, min: 1, max: 8, metric: 'Média usada pelos capitães', measured: '3,4' },
    ],
  },
  {
    title: 'Squad',
    rules: [
      { id: 'size', label: 'Tamanho máximo do squad, com o capitão', unit: 'pessoas', value: 8, min: 3, max: 12, metric: 'Squads cheios sem gente nova há 2 projetos', measured: '0' },
      { id: 'resend', label: 'Reenvios do convite do GitHub', unit: 'reenvio', value: 1, min: 0, max: 3, metric: 'Convites que expiram', measured: '2 de 31' },
      { id: 'extensions', label: 'Extensões sem a staff', unit: 'extensões', value: 2, min: 0, max: 4, metric: 'Projetos que pedem a terceira', measured: '1 de 7' },
    ],
  },
  {
    title: 'Atividade',
    rules: [
      { id: 'warn', label: 'Aviso de inatividade', unit: 'dias', value: 10, min: 5, max: 20, metric: 'Quem volta depois do aviso', measured: '64%' },
      { id: 'release', label: 'Lugar livre por inatividade', unit: 'dias', value: 20, min: 10, max: 20, metric: 'Lugares liberados por mês', measured: '3' },
    ],
  },
  {
    title: 'Liderança e contestação',
    rules: [
      { id: 'notice', label: 'Aviso de saída do capitão', unit: 'dias', value: 15, min: 7, max: 30, metric: 'Dias até a passagem ao subcapitão', measured: 'mediana de 9' },
      { id: 'vote', label: 'Votação do subcapitão e do capitão', unit: 'dias', value: 7, min: 3, max: 14, metric: 'Votações sem maioria', measured: '1 de 4' },
      { id: 'contest', label: 'Prazo para contestar e para a staff responder', unit: 'dias cada', value: 3, min: 2, max: 7, metric: 'Respostas da staff no prazo', measured: '5 de 6' },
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
        description="Os prazos e limites dos squads, num lugar só. Todos começam como hipótese v0 e mudam com dados. Dados de exemplo; nada é gravado."
      />
      <Callout icon={readOnly ? <Lock size={16} aria-hidden /> : <ShieldCheck size={16} aria-hidden />}>
        {readOnly
          ? 'Só o super admin muda estas regras. Você vê os valores, os números e o log.'
          : 'Cada valor vale para todos os squads. A mudança vale só para processos novos: quem já está num prazo segue o valor que leu. Os capitães são avisados no Hub.'}
      </Callout>
      <FormMessage tone="success">{saved}</FormMessage>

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
                  const ready = changed && reason.trim().length >= 20
                  return (
                    <li key={rule.id} className="rules-poc__row" data-open={open || undefined}>
                      <div className="rules-poc__line">
                        <span className="rules-poc__stack">
                          <span className="rules-poc__name">{rule.label}</span>
                          <span className="rules-poc__muted">
                            {rule.metric}: <span className="rules-poc__num">{rule.measured}</span>
                          </span>
                        </span>
                        <span className="rules-poc__value">
                          <span className="rules-poc__num rules-poc__big">{values[rule.id]}</span>
                          <span className="rules-poc__muted">{rule.unit}</span>
                        </span>
                        <Badge variant={values[rule.id] === rule.value ? 'neutral' : 'info'}>
                          {values[rule.id] === rule.value ? 'Hipótese v0' : 'Ajustado'}
                        </Badge>
                        {!readOnly && !open && (
                          <Button variant="ghost" size="sm" onClick={() => start(rule)}>
                            Ajustar
                          </Button>
                        )}
                      </div>
                      {open && (
                        <div className="rules-poc__edit">
                          <Field id={`value-${rule.id}`} label={`Novo valor, em ${rule.unit}`} hint={`Entre ${rule.min} e ${rule.max}.`}>
                            <Input
                              id={`value-${rule.id}`}
                              type="number"
                              inputMode="numeric"
                              min={rule.min}
                              max={rule.max}
                              value={draft}
                              onChange={(e) => setDraft(e.target.value)}
                            />
                          </Field>
                          <Field id={`reason-${rule.id}`} label="Motivo" required hint="Entra no log. Diga o que os dados mostraram.">
                            <Textarea
                              id={`reason-${rule.id}`}
                              value={reason}
                              placeholder="Ex.: 12% perdem o prazo de 3 dias, quase todos no fim de semana."
                              onChange={(e) => setReason(e.target.value)}
                            />
                          </Field>
                          {changed && (
                            <p className="rules-poc__muted">
                              Vale para processos que começarem depois de salvar. Os capitães recebem um aviso no Hub com o valor novo.
                            </p>
                          )}
                          <div className="rules-poc__actions">
                            <Button
                              disabled={!ready}
                              onClick={() => {
                                setValues({ ...values, [rule.id]: n })
                                setLog([
                                  { id: crypto.randomUUID(), title: `${rule.label}: de ${values[rule.id]} para ${n} ${rule.unit}`, meta: `Daniel Reis, super admin. ${reason.trim()}` },
                                  ...log,
                                ])
                                setSaved(`${rule.label} agora é ${n} ${rule.unit}. Os capitães foram avisados no Hub.`)
                                setEditing(null)
                              }}
                            >
                              Salvar
                            </Button>
                            <Button variant="ghost" onClick={() => setEditing(null)}>
                              Cancelar
                            </Button>
                            {!valid && <span className="rules-poc__muted">O valor precisa estar entre {rule.min} e {rule.max}.</span>}
                            {valid && !changed && <span className="rules-poc__muted">É o valor atual.</span>}
                            {changed && !ready && <span className="rules-poc__muted">Escreva o motivo, com ao menos 20 caracteres.</span>}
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
