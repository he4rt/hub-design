import { Link, useSearchParams } from 'react-router'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDebugActions } from '@/debug/use-debug-actions'
import { KIND_LABEL, SQUAD_REQUESTS, type Kind } from '../lib/requests'
import './show.css'

/*
 * Design POC: "Pedidos", one queue of the squad decisions waiting for the staff, each with its deadline.
 * Each request opens the POC screen where the staff decides. Example data; nothing is recorded.
 */

const FILTERS: { value: 'all' | Kind; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'contestation', label: 'Contestações' },
  { value: 'succession', label: 'Sucessões' },
  { value: 'closing', label: 'Encerramentos' },
  { value: 'extension', label: 'Extensões' },
]

export default function Show() {
  const [params, setParams] = useSearchParams()
  const kind = (FILTERS.find((f) => f.value === params.get('tipo'))?.value ?? 'all') as 'all' | Kind
  const empty = params.get('cenario') === 'vazio'
  const shown = empty ? [] : SQUAD_REQUESTS.filter((r) => kind === 'all' || r.kind === kind)

  useDebugActions('POC: pedidos dos squads', [
    { label: 'Com pedidos', run: () => setParams({}) },
    { label: 'Sem pedidos (vazio)', run: () => setParams({ cenario: 'vazio' }) },
    { label: 'Só contestações', run: () => setParams({ tipo: 'contestation' }) },
  ])

  return (
    <div className="requests-poc">
      <PageHeader title="Pedidos" description="As decisões dos squads que esperam a staff, do prazo mais próximo ao mais distante. Dados de exemplo." />
      <Tabs value={kind} onValueChange={(v) => setParams(v === 'all' ? {} : { tipo: v }, { replace: true })}>
        <TabsList variant="segmented" aria-label="Tipo de pedido">
          {FILTERS.map((f) => (
            <TabsTrigger key={f.value} value={f.value}>
              {f.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {shown.length === 0 ? (
        <Card>
          <p className="requests-poc__muted">{empty ? 'Nenhum pedido esperando a staff.' : 'Nenhum pedido deste tipo.'}</p>
        </Card>
      ) : (
        <ul className="requests-poc__list">
          {shown.map((r) => (
            <li key={r.id}>
              <Link to={r.to} className="requests-poc__item">
                <span className="requests-poc__head">
                  <span className="requests-poc__kind">{KIND_LABEL[r.kind]}</span>
                  <Badge variant={r.today ? 'warning' : 'neutral'}>{r.due}</Badge>
                </span>
                <span className="requests-poc__text">{r.text}</span>
                <span className="requests-poc__muted">Squad {r.squad}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
