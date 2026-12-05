import { useActionState, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { db } from '@/mocks/db'
import { errorMessage, MockError } from '@/mocks/mock-action'
import { activeMemberships, endRequestBlocker, isStaff, lastEndReturn, reservedSeats, roleFreeSeats, ruleAt, SQUAD_ROLE_LABELS } from '@/mocks/squads'
import { useSquadPage } from '../../hooks/use-squad-page'
import { endProject, requestProjectEnd, updateProjectSettings } from '../actions'
import '../../components/squad-page.css'
import './edit.css'

type Row = { rowId: string; id: string; text: string; required: boolean }

/** Captain sets the application questions and seats, or ends the project. */
export default function Edit() {
  const { project: projectSlug } = useParams()
  const navigate = useNavigate()
  const { state, userId, squad, manager } = useSquadPage()
  const project = state.projects.find((p) => p.squadId === squad?.id && p.slug === projectSlug)
  const [seats, setSeats] = useState(String(project?.seats ?? 0))
  const [roleSeats, setRoleSeats] = useState<Record<string, string>>(() =>
    Object.fromEntries((project?.roles ?? []).map((r) => [r.id, String(r.seats)])),
  )
  const [archiveRepository, setArchiveRepository] = useState(false)
  const [rows, setRows] = useState<Row[]>(() =>
    (project?.applicationQuestions ?? []).map((q) => ({ ...q, rowId: crypto.randomUUID() })),
  )
  const [endReason, setEndReason] = useState('')
  const [criteriaMet, setCriteriaMet] = useState<string[]>([])
  const ending = useActionRunner()

  const [result, submit, pending] = useActionState(async () => {
    try {
      await updateProjectSettings(userId, project?.id ?? '', {
        seats: Number(seats),
        roles: project?.roles.map((r) => ({ id: r.id, seats: Number(roleSeats[r.id]) })),
        questions: rows.map(({ id, text, required }) => ({ id, text, required })),
      })
      return { tone: 'success' as const, text: 'Salvo.', field: undefined }
    } catch (e) {
      return { tone: 'error' as const, text: errorMessage(e), field: e instanceof MockError ? e.field : undefined }
    }
  }, null)

  useDebugActions('Formulário de candidatura', [
    { label: 'Lugares abaixo dos membros (erro esperado)', run: () => (project?.roles.length ? setRoleSeats(Object.fromEntries(project.roles.map((r) => [r.id, '1']))) : setSeats('1')) },
    { label: 'Passar de 8 pessoas (erro esperado)', run: () => setRoleSeats(Object.fromEntries((project?.roles ?? []).map((r) => [r.id, '5']))) },
    { label: 'Entrar como Rafael (capitão)', run: () => db.set((s) => ({ ...s, session: { userId: 'u6' } })) },
    { label: 'Preencher o motivo do encerramento', run: () => setEndReason('O checkout está pronto e entregue.') },
    { label: 'Marcar todos os critérios de aceite', run: () => setCriteriaMet(project?.acceptanceCriteria.map((c) => c.id) ?? []) },
    { label: 'Desistir do projeto (erro esperado: falta critério)', run: () => { setCriteriaMet([]); setEndReason('Não quero mais seguir com este projeto.') } },
    { label: 'Motivo curto (erro esperado)', run: () => setEndReason('Acabou.') },
  ])

  if (!squad || !project) return <NotFound />
  // A captain's section: whoever cannot manage the squad goes back to Meu squad instead of a not-found page.
  if (!manager) return <Navigate to={`/app/squads/${squad.slug}`} replace />
  const staff = isStaff(state.users.find((u) => u.id === userId))
  const endBlocker = endRequestBlocker(state, project)
  const returned = lastEndReturn(state, project.id)
  const allMet = project.acceptanceCriteria.every((c) => criteriaMet.includes(c.id))
  // The size limit in force when the project started, as the action checks it.
  const SQUAD_MAX_PEOPLE = ruleAt(state, 'squad_max_people', project.applicationWindow?.opensAt ?? project.startedAt)

  return (
    <div className="squad-page">
      <PageHeader
        path={[{ to: `/app/squads/${squad.slug}`, label: 'Meu squad' }]}
        kind="Configurar projeto"
        title={project.name}
        description="Lugares por função e perguntas da candidatura."
      />
      <Card>
        <form action={submit} className="project-settings">
          {project.roles.length > 0 ? (
            <>
              <CardHeader>
                <h2>Lugares por função</h2>
              </CardHeader>
              <p className="squad-page__muted squad-page__num">
                Até {SQUAD_MAX_PEOPLE} pessoas com você. Hoje: {1 + project.roles.reduce((sum, r) => sum + (Number(roleSeats[r.id]) || 0), 0)}.
              </p>
              <div className="project-settings__roles">
                {project.roles.map((r) => (
                  <Field
                    key={r.id}
                    id={`seats-${r.id}`}
                    label={SQUAD_ROLE_LABELS[r.id]}
                    hint={<span className="squad-page__num">{r.seats - roleFreeSeats(state, project, r.id)} ocupados ou reservados</span>}
                  >
                    <Input
                      id={`seats-${r.id}`}
                      type="number"
                      min={1}
                      max={SQUAD_MAX_PEOPLE - 1}
                      value={roleSeats[r.id] ?? ''}
                      aria-invalid={result?.tone === 'error' && result.field === `seats-${r.id}` ? true : undefined}
                      onChange={(e) => setRoleSeats((prev) => ({ ...prev, [r.id]: e.target.value }))}
                      className="project-settings__seats"
                    />
                  </Field>
                ))}
              </div>
            </>
          ) : (
            <Field id="seats" label="Lugares" hint={`${activeMemberships(state, project.id).length} membros ativos, você incluído; ${project.reservedSeats ?? reservedSeats(state, project.id)} convites reservados.`}>
              <Input id="seats" type="number" min={1} max={SQUAD_MAX_PEOPLE} value={seats} onChange={(e) => setSeats(e.target.value)} className="project-settings__seats" />
            </Field>
          )}
          <CardHeader>
            <h2>Perguntas da candidatura</h2>
          </CardHeader>
          {project.roles.length > 0 && (
            <p className="squad-page__muted">
              Opcionais. Quem entra é decidido pelos critérios de cada função; as perguntas servem para o que os critérios não
              cobrem, como a disponibilidade.
            </p>
          )}
          {rows.map((row, i) => (
            <div key={row.rowId} className="project-settings__question">
              <Input
                aria-label={`Pergunta ${i + 1}`}
                value={row.text}
                className="project-settings__input"
                onChange={(e) => setRows(rows.map((r) => (r.rowId === row.rowId ? { ...r, text: e.target.value } : r)))}
              />
              <label className="project-settings__check">
                <Checkbox
                  checked={row.required}
                  onCheckedChange={(c) => setRows(rows.map((r) => (r.rowId === row.rowId ? { ...r, required: c === true } : r)))}
                />
                Obrigatória
              </label>
              <Button type="button" variant="ghost" size="sm" onClick={() => setRows(rows.filter((r) => r.rowId !== row.rowId))}>
                Remover
              </Button>
            </div>
          ))}
          <div className="squad-page__actions">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setRows([...rows, { rowId: crypto.randomUUID(), id: '', text: '', required: false }])}
            >
              Adicionar pergunta
            </Button>
          </div>
          <FormMessage tone={result?.tone ?? 'success'}>{result?.text}</FormMessage>
          <div className="squad-page__actions">
            <Button type="submit" loading={pending} disabled={project.status !== 'active'}>
              Salvar
            </Button>
          </div>
        </form>
      </Card>
      {project.status === 'active' && (
        <Card>
          <CardHeader>
            <h2>Encerrar projeto</h2>
          </CardHeader>
          {staff ? (
            <>
              <label className="project-settings__check">
                <Checkbox checked={archiveRepository} onCheckedChange={(value) => setArchiveRepository(value === true)} disabled={ending.pending} />
                Arquivar também o repositório no GitHub
              </label>
              <div className="squad-page__actions">
                <Button
                  variant="danger"
                  loading={ending.pending}
                  onClick={() => ending.run(() => endProject(userId, project.id, { archiveRepository }), () => navigate(`/app/squads/${squad.slug}`))}
                >
                  Encerrar projeto
                </Button>
              </div>
            </>
          ) : (
            <>
              <fieldset className="project-settings__criteria" disabled={!!endBlocker || ending.pending}>
                <legend>Critérios de aceite cumpridos</legend>
                <p className="squad-page__muted">O projeto só encerra com todos cumpridos. Quem não quer seguir pede para sair do squad.</p>
                {project.acceptanceCriteria.map((c) => (
                  <label key={c.id} className="project-settings__check">
                    <Checkbox
                      checked={criteriaMet.includes(c.id)}
                      onCheckedChange={(v) => setCriteriaMet(v === true ? [...criteriaMet, c.id] : criteriaMet.filter((id) => id !== c.id))}
                    />
                    {c.text}
                  </label>
                ))}
              </fieldset>
              {returned && !endBlocker && <p className="squad-page__muted">A staff devolveu o último pedido. O que falta: {returned.refusalReason}</p>}
              <Field id="end-reason" label="O que foi entregue" hint="A staff lê antes de conferir os critérios.">
                <Input id="end-reason" value={endReason} disabled={!!endBlocker || ending.pending} onChange={(e) => setEndReason(e.target.value)} />
              </Field>
              <label className="project-settings__check">
                <Checkbox checked={archiveRepository} onCheckedChange={(value) => setArchiveRepository(value === true)} disabled={!!endBlocker || ending.pending} />
                Arquivar também o repositório no GitHub
              </label>
              <div className="squad-page__row">
                <p className="squad-page__muted">{endBlocker ?? 'A staff confere os critérios e aprova ou devolve dizendo o que falta.'}</p>
                <Button
                  variant="secondary"
                  loading={ending.pending}
                  disabled={!!endBlocker || !allMet}
                  onClick={() => ending.run(() => requestProjectEnd(userId, project.id, { reason: endReason, criteriaMet, archiveRepository }), 'Pedido enviado à staff.')}
                >
                  Pedir encerramento
                </Button>
              </div>
            </>
          )}
          <FormMessage tone={ending.error ? 'error' : 'success'}>{ending.error ?? ending.success}</FormMessage>
        </Card>
      )}
    </div>
  )
}
