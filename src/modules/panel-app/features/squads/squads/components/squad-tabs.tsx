import { NavLink, useLocation } from 'react-router'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Squad } from '@/mocks/db'
import './squad-tabs.css'

/**
 * Sections of "Meu squad", the same for everyone in the squad. The captain's tasks (Candidaturas recebidas,
 * Entregas para revisar) live in the menu's "Gestão do squad", with the count of what waits.
 */
export function SquadTabs({ squad }: { squad: Squad }) {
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
        {/* The kanban and their own deliveries. */}
        <TabsTrigger value="board" asChild>
          <NavLink to={`${base}/board`}>Board</NavLink>
        </TabsTrigger>
        {/* The squad's past projects and log. */}
        <TabsTrigger value="history" asChild>
          <NavLink to={`${base}/history`}>Histórico</NavLink>
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
