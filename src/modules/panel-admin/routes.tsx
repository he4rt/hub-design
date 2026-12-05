import { Navigate, type RouteObject } from 'react-router'
import { AuthLayout } from '@/components/auth-layout'
import Login from './features/auth/pages/login'
import Achievements from './features/community/achievements/pages/index'
import Moderation from './features/community/moderation/pages/index'
import Reports from './features/community/reports/pages/index'
import Dashboard from './features/home/pages/dashboard'
import Users from './features/setup/users/pages/index'
import EntryTests from './features/squads/entry-tests/pages/index'
import SquadCreate from './features/squads/squads/pages/create'
import Squads from './features/squads/squads/pages/index'
import Squad from './features/squads/squads/pages/show'
import ProjectCreate from './features/squads/squads/projects/pages/create'
import SquadRequests from './features/squads/squads/requests/pages/index'
import SquadRules from './features/squads/rules/pages/index'
import ProjectAreas from './features/squads/areas/pages/index'
import Activity from './features/system/activity/pages/index'
import Github from './features/system/github/pages/show'
import Settings from './features/system/settings/pages/show'
import Contestations from './features/validation/contestations/pages/index'
import ValidationQueue from './features/validation/queue/pages/index'
import ValidationRecords from './features/validation/records/pages/index'
import Validators from './features/validation/validators/pages/index'
import { AdminLayout } from './layouts/admin-layout'

/** Mounted at `/admin`. */
export const panelAdminRoutes: RouteObject = {
  path: 'admin',
  children: [
    {
      element: <AuthLayout badge="Admin" />,
      children: [{ path: 'login', Component: Login }],
    },
    {
      Component: AdminLayout,
      children: [
        { index: true, Component: Dashboard },
        { path: 'users', Component: Users },
        { path: 'squads', Component: Squads },
        { path: 'squads/create', Component: SquadCreate },
        { path: 'squads/entry-tests', Component: EntryTests },
        { path: 'squads/rules', Component: SquadRules },
        { path: 'squads/areas', Component: ProjectAreas },
        { path: 'squads/requests', Component: SquadRequests },
        { path: 'squads/:squad', Component: Squad },
        { path: 'squads/:squad/projects/create', Component: ProjectCreate },
        { path: 'community/moderation', Component: Moderation },
        { path: 'community/reports', Component: Reports },
        { path: 'community/achievements', Component: Achievements },
        { path: 'system/activity', Component: Activity },
        { path: 'system/github', Component: Github },
        { path: 'system/settings', Component: Settings },
        { path: 'validation/validators', Component: Validators },
        { path: 'validation/queue', Component: ValidationQueue },
        { path: 'validation/records', Component: ValidationRecords },
        // The review of the first validations became the view of every record.
        { path: 'validation/reviews', element: <Navigate to="/admin/validation/records" replace /> },
        { path: 'validation/contestations', Component: Contestations },
      ],
    },
  ],
}
