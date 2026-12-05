import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { HelpPopover } from '@/components/ui/help-popover'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { AREAS, labelOf } from '@/lib/member-profile'
import { db, useDb, type ValidationArea } from '@/mocks/db'
import { formatDate, projectAreaCatalog, userName } from '@/mocks/squads'
import { VALIDATION_AREAS } from '@/mocks/validation'
import { useAdmin } from '@/modules/panel-admin/hooks/use-admin'
import { updateProjectArea } from '../actions'
import './index.css'

/**
 * Áreas dos projetos: the catalog of functions a captain picks from when creating a project. It follows the areas
 * open in the validation, so the validation can follow the functions of a project. The staff adds and deactivates.
 */
export default function Index() {
  const admin = useAdmin()
  const state = useDb((s) => s)
  const { run, pending, error, success } = useActionRunner()
  const catalog = projectAreaCatalog(state)
  const inCatalog = catalog.filter((a) => a.active)
  const outside = VALIDATION_AREAS.filter((area) => !inCatalog.some((a) => a.area === area))
  const usedBy = (area: ValidationArea) => state.projects.filter((p) => p.status !== 'ended' && p.roles.some((r) => r.id === area)).length
  const change = (area: ValidationArea, active: boolean) =>
    run(() => updateProjectArea(admin?.id ?? '', area, active), active ? `${labelOf(AREAS, area)} entrou no catálogo.` : `${labelOf(AREAS, area)} saiu do catálogo.`)

  useDebugActions('Áreas dos projetos', [
    { label: 'Entrar como Marina (staff)', run: () => db.set((s) => ({ ...s, adminSession: { userId: 'u8' } })) },
    { label: 'Desativar Mobile', run: () => change('mobile', false) },
    { label: 'Acrescentar Mobile', run: () => change('mobile', true) },
    { label: 'Desativar tudo menos uma (erro esperado)', run: () => { for (const a of ['front-end', 'back-end'] as const) db.set((s) => ({ ...s, projectAreas: projectAreaCatalog(s).map((x) => (x.area === a ? { ...x, active: false } : x)) })); change('mobile', false) } },
    { label: 'Esvaziar o catálogo salvo (volta ao padrão)', run: () => db.set((s) => ({ ...s, projectAreas: [] })) },
  ])

  if (!admin) return null

  return (
    <div className="project-areas-page">
      <PageHeader title="Áreas dos projetos" description="As funções que o capitão escolhe ao criar um projeto." />
      <FormMessage tone={error ? 'error' : 'success'}>{error ?? success}</FormMessage>

      <Card>
        <CardHeader>
          <h2>No catálogo</h2>
          <HelpPopover
            label="Dúvidas sobre as áreas dos projetos"
            items={[
              { question: 'O que é uma função?', answer: 'Uma área de desenvolvimento em que o projeto abre lugares. O capitão escolhe as que precisa; as demais ficam ocultas no projeto.' },
              { question: 'Por que só aparecem estas áreas?', answer: 'Uma função nova entra abrindo antes a área na validação, para a validação seguir as funções do projeto.' },
              { question: 'E os projetos que já usam uma função?', answer: 'Desativar uma área só tira a opção dos projetos novos. Os que já existem mantêm a função.' },
            ]}
          />
        </CardHeader>
        <ul className="project-areas__list">
          {inCatalog.map((a) => (
            <li key={a.area} className="project-areas__row">
              <div className="project-areas__name">
                <strong>{labelOf(AREAS, a.area)}</strong>
                <span className="project-areas__muted">
                  {usedBy(a.area) === 0 ? 'Nenhum projeto em andamento usa.' : usedBy(a.area) === 1 ? '1 projeto em andamento usa.' : `${usedBy(a.area)} projetos em andamento usam.`}
                  {a.updatedAt && ` Mudada por ${userName(state, a.updatedBy)} em ${formatDate(a.updatedAt)}.`}
                </span>
              </div>
              <Button variant="secondary" size="sm" disabled={pending} onClick={() => change(a.area, false)}>
                Desativar
              </Button>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <CardHeader>
          <h2>Acrescentar uma área</h2>
          <Badge variant="neutral">Abertas na validação</Badge>
        </CardHeader>
        {outside.length === 0 ? (
          <p className="project-areas__muted">Todas as áreas abertas na validação já estão no catálogo. Para acrescentar outra, abra antes a área na validação.</p>
        ) : (
          <ul className="project-areas__list">
            {outside.map((area) => (
              <li key={area} className="project-areas__row">
                <div className="project-areas__name">
                  <strong>{labelOf(AREAS, area)}</strong>
                  <span className="project-areas__muted">Fora do catálogo: nenhum projeto novo abre lugares nela.</span>
                </div>
                <Button size="sm" disabled={pending} loading={pending} onClick={() => change(area, true)}>
                  Acrescentar
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
