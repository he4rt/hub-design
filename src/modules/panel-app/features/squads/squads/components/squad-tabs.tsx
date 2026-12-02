import { NavLink, useLocation } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Squad } from '@/mocks/db'
import './squad-tabs.css'

/**
 * Sections of "Meu squad"; the captain's ones show only to whoever can manage the squad. Candidaturas and
 * Entregas carry the menu's count pill with what waits for a decision, not the size of the list.
 */
export function SquadTabs({
  squad,
  manager,
  counts,
}: {
  squad: Squad
  manager: boolean
  counts: { applications: number; deliveries: number }
}) {
  const { pathname } = useLocation()
  const base = `/app/squads/${squad.slug}`
  const section = pathname.slice(base.length + 1).split('/')[0] || 'overview'
  return (
    <Tabs value={section} activationMode="manual" className="squad-tabs">
      <TabsList variant="line" aria-label="Seções do squad">
        <TabsTrigger value="overview" asChild>
          <NavLink to={base} end>
            Visão geral
          </NavLink>
        </TabsTrigger>
        {/* Everyone in the squad: the kanban and their own deliveries. */}
        <TabsTrigger value="board" asChild>
          <NavLink to={`${base}/board`}>Board</NavLink>
        </TabsTrigger>
        {manager && (
          <>
            <TabsTrigger value="applications" asChild>
              <NavLink to={`${base}/applications`}>
                Candidaturas
                {counts.applications > 0 && (
                  <Badge variant="count" aria-label={`${counts.applications} para decidir`}>
                    {counts.applications}
                  </Badge>
                )}
              </NavLink>
            </TabsTrigger>
            <TabsTrigger value="deliveries" asChild>
              <NavLink to={`${base}/deliveries`}>
                Entregas
                {counts.deliveries > 0 && (
                  <Badge variant="count" aria-label={`${counts.deliveries} para revisar`}>
                    {counts.deliveries}
                  </Badge>
                )}
              </NavLink>
            </TabsTrigger>
            <TabsTrigger value="members" asChild>
              <NavLink to={`${base}/members`}>Membros</NavLink>
            </TabsTrigger>
          </>
        )}
      </TabsList>
    </Tabs>
  )
}
