import type { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import './explore-tabs.css'

/**
 * The page header of Explorar and Minhas candidaturas with the tabs that switch between them. The tabs are
 * router links: each page keeps its own URL.
 */
export function ExploreTabs({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const section = pathname.startsWith('/app/squads/applications') ? 'applications' : 'explore'
  return (
    <div className="explore-tabs">
      {children}
      <Tabs value={section} activationMode="manual">
        <TabsList variant="line" aria-label="Squads">
          <TabsTrigger value="explore" asChild>
            <NavLink viewTransition to="/app/squads" end>
              Explorar
            </NavLink>
          </TabsTrigger>
          <TabsTrigger value="applications" asChild>
            <NavLink viewTransition to="/app/squads/applications">
              Minhas candidaturas
            </NavLink>
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  )
}
