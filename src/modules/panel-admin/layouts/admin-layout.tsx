import { useTransition } from 'react'
import {
  Award,
  BadgeCheck,
  History,
  GitPullRequest,
  Inbox,
  Layers,
  SlidersHorizontal,
  House,
  ListChecks,
  LogOut,
  MessageSquareWarning,
  ScanSearch,
  ShieldAlert,
  Settings2,
  Cog,
  Flag,
  UserRound,
  UsersRound,
} from 'lucide-react'
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { BrandMark } from '@/components/brand-mark'
import { SidebarFooter, SidebarGroup, SidebarGroups, SidebarNav, SidebarTop } from '@/components/sidebar-nav'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { logout } from '@/modules/panel-admin/features/auth/actions'
import { useAdmin } from '@/modules/panel-admin/hooks/use-admin'
import { useDb } from '@/mocks/db'
import { isReportHandler, pendingReports } from '@/mocks/reports'
import { pendingStaffRequests } from '@/mocks/squads'
import './admin-layout.css'

/** Signed-in area of /admin; without an admin session it sends to the admin login. */
export function AdminLayout() {
  const admin = useAdmin()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const [loggingOut, startLogout] = useTransition()
  const state = useDb((s) => s)
  const requests = pendingStaffRequests(state)
  // The count shows only to the designated group, who are the only ones the API sends the reports to.
  const reports = isReportHandler(state, admin?.id) ? pendingReports(state) : 0

  if (!admin) return <Navigate to={`/admin/login?redirect=${encodeURIComponent(pathname + search)}`} replace />

  return (
    <div className="admin-layout">
      <SidebarNav aria-label="Navegação da administração">
        <SidebarTop>
          <BrandMark to="/admin" tone="ink" tagline="Administração" />
        </SidebarTop>
        <SidebarGroups>
          <SidebarGroup>
            <NavLink to="/admin" end className="sidebar-nav__item">
              <House size={18} aria-hidden />
              <span>Visão geral</span>
            </NavLink>
            <NavLink to="/admin/users" className="sidebar-nav__item">
              <UserRound size={18} aria-hidden />
              <span>Usuários</span>
            </NavLink>
          </SidebarGroup>
          <SidebarGroup label="Squads">
            <NavLink to="/admin/squads" end className="sidebar-nav__item">
              <UsersRound size={18} aria-hidden />
              <span>Squads</span>
            </NavLink>
            <NavLink to="/admin/squads/entry-tests" className="sidebar-nav__item">
              <GitPullRequest size={18} aria-hidden />
              <span>Testes de entrada</span>
            </NavLink>
            <NavLink to="/admin/squads/requests" className="sidebar-nav__item">
              <Inbox size={18} aria-hidden />
              <span>Pedidos</span>
              {requests > 0 && <Badge variant="count" aria-label={`${requests} pendentes`}>{requests}</Badge>}
            </NavLink>
            <NavLink to="/admin/squads/rules" className="sidebar-nav__item">
              <SlidersHorizontal size={18} aria-hidden />
              <span>Regras dos squads</span>
            </NavLink>
            <NavLink to="/admin/squads/areas" className="sidebar-nav__item">
              <Layers size={18} aria-hidden />
              <span>Áreas dos projetos</span>
            </NavLink>
          </SidebarGroup>
          <SidebarGroup label="Validação">
            <NavLink to="/admin/validation/validators" className="sidebar-nav__item">
              <BadgeCheck size={18} aria-hidden />
              <span>Validadores</span>
            </NavLink>
            <NavLink to="/admin/validation/queue" className="sidebar-nav__item">
              <ListChecks size={18} aria-hidden />
              <span>Fila de validação</span>
            </NavLink>
            <NavLink to="/admin/validation/records" className="sidebar-nav__item">
              <ScanSearch size={18} aria-hidden />
              <span>Validações registradas</span>
            </NavLink>
            <NavLink to="/admin/validation/contestations" className="sidebar-nav__item">
              <MessageSquareWarning size={18} aria-hidden />
              <span>Contestações</span>
            </NavLink>
          </SidebarGroup>
          <SidebarGroup label="Comunidade">
            <NavLink to="/admin/community/moderation" className="sidebar-nav__item">
              <ShieldAlert size={18} aria-hidden />
              <span>Moderação</span>
            </NavLink>
            <NavLink to="/admin/community/reports" className="sidebar-nav__item">
              <Flag size={18} aria-hidden />
              <span>Denúncias e pedidos</span>
              {reports > 0 && <Badge variant="count" aria-label={`${reports} pendentes`}>{reports}</Badge>}
            </NavLink>
            <NavLink to="/admin/community/achievements" className="sidebar-nav__item">
              <Award size={18} aria-hidden />
              <span>Conquistas</span>
            </NavLink>
          </SidebarGroup>
          <SidebarGroup label="Sistema">
            <NavLink to="/admin/system/activity" className="sidebar-nav__item">
              <History size={18} aria-hidden />
              <span>Atividade</span>
            </NavLink>
            <NavLink to="/admin/system/github" className="sidebar-nav__item">
              <Settings2 size={18} aria-hidden />
              <span>Integração GitHub</span>
            </NavLink>
            <NavLink to="/admin/system/settings" className="sidebar-nav__item">
              <Cog size={18} aria-hidden />
              <span>Configurações</span>
            </NavLink>
          </SidebarGroup>
        </SidebarGroups>
        <SidebarFooter>
          <Avatar src={admin.photoUrl} name={admin.name} size="md" tone="ink" />
          <span className="admin-layout__who sidebar-nav__hide-mobile" title={admin.email}>
            {admin.name}
          </span>
          <Button
            variant="ghost"
            size="sm"
            loading={loggingOut}
            aria-label="Sair"
            onClick={() =>
              startLogout(async () => {
                await logout()
                navigate('/admin/login')
              })
            }
          >
            <LogOut size={16} aria-hidden />
            <span>Sair</span>
          </Button>
        </SidebarFooter>
      </SidebarNav>
      <main className="admin-layout__content">
        <Outlet />
      </main>
    </div>
  )
}
