import { Eye, Search } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { PageHeader } from '@/components/page-header'
import { StateChip } from '@/components/state-chip'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { ValidationRecord } from '@/components/validation/validation-record'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db, useDb } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import './index.css'

/**
 * Every recorded validation, for the staff to follow the quality of the returns. There is no review
 * before recording (P15): a problem found here becomes a contestation the staff opens.
 */
export default function Index() {
  const state = useDb((s) => s)
  const [params, setParams] = useSearchParams()
  const query = (params.get('busca') ?? '').trim().toLowerCase()
  const name = (id: string) => state.users.find((u) => u.id === id)?.name ?? '?'
  const records = state.validations
    .filter((v) => v.status === 'recorded')
    .filter((v) => !query || [name(v.memberId), v.validator.name, v.competency].some((text) => text.toLowerCase().includes(query)))
    .sort((a, b) => (b.recordedAt ?? '').localeCompare(a.recordedAt ?? ''))

  useDebugActions('Validações registradas', [
    { label: 'Buscar por "Diego"', run: () => setParams({ busca: 'Diego' }) },
    { label: 'Sem validações', run: () => db.set((s) => ({ ...s, validations: s.validations.filter((v) => v.status !== 'recorded') })) },
  ])

  return (
    <div className="admin-records">
      <PageHeader
        title="Validações registradas"
        description="Todas as validações, assim que o validador registra. Encontrou um problema? Abra uma contestação: a staff decide."
      />
      <label className="admin-records__search">
        <Search size={16} aria-hidden />
        <Input
          type="search"
          aria-label="Buscar por membro, validador ou foco"
          placeholder="Buscar por membro, validador ou foco"
          value={params.get('busca') ?? ''}
          onChange={(e) => setParams(e.target.value ? { busca: e.target.value } : {}, { replace: true })}
        />
      </label>
      <Card>
        {records.length === 0 ? (
          <p className="admin-records__muted">{query ? 'Nenhuma validação encontrada para essa busca.' : 'Nenhuma validação registrada ainda.'}</p>
        ) : (
          <ul className="admin-records__list">
            {records.map((v) => {
              const contestation = [...state.contestations].reverse().find((c) => c.validationId === v.id)
              const project = state.projects.find((p) => p.id === v.projectId)
              return (
                <li key={v.id} className="admin-records__row">
                  <div className="admin-records__who">
                    <strong title={`${name(v.memberId)}, por ${v.validator.name}`}>
                      {name(v.memberId)}, por {v.validator.name}
                    </strong>
                    <span title={v.competency}>{v.competency}</span>
                    <span>
                      {project?.name} em {formatDate(v.recordedAt)}
                    </span>
                  </div>
                  <span className="admin-records__chips">
                    {v.supersedesId && <Badge>Correção</Badge>}
                    {v.insufficientEvidence && <StateChip entity="validation" state="insufficient-evidence" />}
                    {contestation && <StateChip entity="contestation" state={contestation.status} />}
                    <StateChip entity="validation-publication" state={v.published ? 'published' : 'private'} />
                  </span>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="secondary" size="sm">
                        <Eye size={16} aria-hidden />
                        Ler
                      </Button>
                    </DialogTrigger>
                    <DialogContent
                      placement="side"
                      title={`Validação de ${name(v.memberId)}`}
                      description={`Registrada por ${v.validator.name} em ${formatDate(v.recordedAt)}.`}
                      footer={
                        <DialogClose asChild>
                          <Button variant="secondary">Fechar</Button>
                        </DialogClose>
                      }
                    >
                      <ValidationRecord validation={v} projectName={project?.name} />
                    </DialogContent>
                  </Dialog>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </div>
  )
}
