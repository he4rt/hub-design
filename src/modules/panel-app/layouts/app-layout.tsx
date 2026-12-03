import { useTransition } from 'react'
import { AppTabBar } from '@/modules/panel-app/components/app-tab-bar'
import { currentItem, type NavGroup } from '@/modules/panel-app/lib/nav'
import {
  BadgeCheck,
  Bell,
  Bookmark,
  Flag,
  Grid3x3,
  House,
  Inbox,
  LayoutGrid,
  ListChecks,
  LogOut,
  Megaphone,
  PackageCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserRound,
  UsersRound,
} from 'lucide-react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { BrandMark } from '@/components/brand-mark'
import { cn } from '@/lib/cn'
import { SidebarFooter, SidebarGroup, SidebarGroups, SidebarNav, SidebarTop } from '@/components/sidebar-nav'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { createStore, useStore } from '@/lib/store'
import { useDb } from '@/mocks/db'
import { unreadNotices } from '@/mocks/notices'
import { NoticesPanel } from '@/modules/panel-app/components/notices-panel'
import { noticesPanel } from '@/modules/panel-app/lib/notices-panel'
import { useNow } from '@/hooks/use-now'
import { hasUnseenPost } from '@/modules/panel-app/lib/mural'
import { activeSquadIds, githubHandle } from '@/mocks/squads'
import { NotificationBell } from '@/modules/panel-app/components/notification-bell'
import { ThemeToggle } from '@/modules/panel-app/components/theme-toggle'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { logout, needsOnboarding } from '@/modules/panel-app/features/auth/actions'
import './app-layout.css'

/** Whether the side navigation is collapsed to icons. A browser preference, kept across reloads. */
const sidebar = createStore({ collapsed: false }, { persist: 'he4rt:app-sidebar' })

/**
 * Signed-in area of /app. Without a session it sends to the login page and
 * comes back afterwards; an account without the dev profile goes to finish the sign-up.
 */
/** `fullWidth` leaves width and padding to a page with its own frame, such as the public profile. */
export function AppLayout({ fullWidth = false }: { fullWidth?: boolean }) {
  const account = useAccount()
  const now = useNow()
  // Suspended validators still need the queue link to read the staff's decision.
  const validator = useDb((s) => s.validators.some((v) => v.userId === s.session?.userId && !v.exit?.decidedAt))
  const state = useDb((s) => s)
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const [loggingOut, startLogout] = useTransition()
  const collapsed = useStore(sidebar, (s) => s.collapsed)

  const userId = account?.id ?? ''
  const activeIds = activeSquadIds(state, userId)
  const mySquad = state.squads.find((squad) => activeIds.includes(squad.id))
  // One squad at a time, the captain too (docs/squads.md).
  const captainOf = state.squads.find((squad) => squad.captainId === userId && squad.status === 'active')
  const github = githubHandle(account)
  const squadProjects = (squadId: string) => state.projects.filter((p) => p.squadId === squadId).map((p) => p.id)
  const pendingApplications = (squadId: string) =>
    // One per person, like the list of applications.
    new Set(state.applications.filter((a) => a.status === 'pending' && squadProjects(squadId).includes(a.projectId)).map((a) => a.userId)).size
  const pendingDeliveries = (squadId: string) =>
    state.deliveries.filter((d) => d.status === 'pending' && squadProjects(squadId).includes(d.projectId)).length

  // One list feeds the sidebar and, on a phone, the bottom bar and its "Mais" sheet.
  const groups: NavGroup[] = [
    {
      label: 'Trajetória',
      items: [
        { key: 'home', to: '/app', end: true, label: 'Início', icon: House },
        // Notices of the Hub: a side panel with links to where the work is (R4).
        { key: 'notices', to: '', label: 'Avisos', icon: Bell, count: unreadNotices(state, userId), onSelect: () => noticesPanel.set(() => ({ open: true })) },
        { key: 'mural', to: '/app/mural', label: 'Mural da He4rt', icon: Megaphone, unread: hasUnseenPost(state, userId, now) },
        { key: 'profile', to: `/members/${account?.username}`, end: true, label: 'Meu perfil', icon: UserRound },
        // The member's private library of saved publications, beside their profile.
        { key: 'saved', to: '/app/saved', end: true, label: 'Salvos', icon: Bookmark },
        { key: 'showcase', to: '/app/showcase', label: 'Showcase', icon: LayoutGrid },
      ],
    },
    {
      label: 'Squads',
      items: [
        { key: 'squads', to: '/app/squads', end: true, label: 'Explorar squads', tabLabel: 'Explorar', icon: UsersRound },
        ...(mySquad ? [{ key: 'my-squad', to: `/app/squads/${mySquad.slug}`, end: true, label: 'Meu squad', icon: Flag }] : []),
      ],
    },
    // The captain's tasks, apart from the member's: the group says what it is for, not the title.
    ...(captainOf
      ? [{
          label: 'Gestão do squad',
          items: [
            { key: 'applications', to: `/app/squads/${captainOf.slug}/applications`, label: 'Candidaturas recebidas', icon: Inbox, count: pendingApplications(captainOf.id) },
            { key: 'deliveries', to: `/app/squads/${captainOf.slug}/deliveries`, label: 'Entregas para revisar', icon: PackageCheck, count: pendingDeliveries(captainOf.id) },
          ],
        }]
      : []),
    {
      label: 'Desenvolvimento',
      items: [
        // Every page of "Validações" lights the item; the validator's queue has its own.
        {
          key: 'validations',
          to: '/app/validation',
          end: true,
          label: 'Validações',
          icon: BadgeCheck,
          alsoActive: pathname.startsWith('/app/validation/') && !pathname.startsWith('/app/validation/queue'),
        },
        // Matriz is a temporary name for a feature still being defined.
        { key: 'matriz', to: '/app/matriz', label: 'Matriz', icon: Grid3x3, tag: 'teste' },
      ],
    },
    ...(validator
      ? [{ label: 'Validador', items: [{ key: 'queue', to: '/app/validation/queue', label: 'Fila de validação', icon: ListChecks }] }]
      : []),
  ]

  const current = currentItem(groups.flatMap((group) => group.items), pathname, search)
  if (!account) return <Navigate to={`/app/login?redirect=${encodeURIComponent(pathname + search)}`} replace />
  // Right after a debug sign-in the store still holds the public view of the new account (no email,
  // no linked accounts) until the API answers with its own record: that is not a missing onboarding.
  if (account.email !== '' && needsOnboarding(account)) return <Navigate to="/app/onboarding" replace />

  return (
    <div className="app-layout" data-collapsed={collapsed || undefined}>
      <SidebarNav collapsed={collapsed} aria-label="Navegação">
        <SidebarTop>
          <BrandMark to="/app" tone="ink" />
          <button
            type="button"
            className="sidebar-nav__icon sidebar-nav__hide-mobile"
            aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
            aria-expanded={!collapsed}
            title={collapsed ? 'Expandir menu' : 'Recolher menu'}
            onClick={() => sidebar.set((s) => ({ collapsed: !s.collapsed }))}
          >
            {collapsed ? <PanelLeftOpen size={18} aria-hidden /> : <PanelLeftClose size={18} aria-hidden />}
          </button>
        </SidebarTop>
        <SidebarGroups>
          {groups.map((group) => (
            <SidebarGroup key={group.label} label={group.label}>
              {group.items.map((item) => item.onSelect ? (
                <button key={item.key} type="button" title={item.label} className="sidebar-nav__item" onClick={item.onSelect}>
                  <item.icon size={18} aria-hidden />
                  <span>{item.label}</span>
                  {!!item.count && <Badge variant="count">{item.count}</Badge>}
                </button>
              ) : (
                <NavLink
                  key={item.key}
                  to={item.to}
                  end={item.end}
                  title={item.label}
                  className={() => cn('sidebar-nav__item', current?.key === item.key && 'active')}
                >
                  <item.icon size={18} aria-hidden />
                  <span>{item.label}</span>
                  {item.unread && <span aria-label="Posts não vistos">•</span>}
                  {item.tag && <Badge variant="tag" className="sidebar-nav__hide-collapsed">{item.tag}</Badge>}
                  {!!item.count && <Badge variant="count">{item.count}</Badge>}
                </NavLink>
              ))}
            </SidebarGroup>
          ))}
        </SidebarGroups>
        {/* One card above the account: finishing the profile comes before inviting to validate. */}
        {account.completeness.percent < 100 ? (
          <Link
            to="/app/settings/profile"
            className="app-layout__invite sidebar-nav__hide-collapsed sidebar-nav__hide-mobile"
          >
            <span className="app-layout__invite-title">Completar perfil</span>
            <span className="app-layout__invite-text">Perfil {account.completeness.percent}% preenchido.</span>
          </Link>
        ) : (
          !validator && (
          <Link
            to="/app/validation/validator-application"
            className="app-layout__invite sidebar-nav__hide-collapsed sidebar-nav__hide-mobile"
          >
            <span className="app-layout__invite-title">Quero validar</span>
            <span className="app-layout__invite-text">Valide o trabalho de squads com a sua experiência.</span>
          </Link>
          )
        )}
        <SidebarFooter>
          <Avatar src={account.photoUrl} name={account.name} size="md" tone="ink" />
          <span className="app-layout__who sidebar-nav__hide-collapsed sidebar-nav__hide-mobile">
            <span className="app-layout__user" title={account.name}>
              {account.name}
            </span>
            {github && <span className="app-layout__handle">@{github}</span>}
          </span>
          <NotificationBell userId={account.id} />
          <NavLink
            to="/app/settings/profile"
            className="sidebar-nav__icon"
            aria-label="Configurações"
            title="Configurações"
          >
            <Settings size={18} aria-hidden />
          </NavLink>
          <ThemeToggle />
          <Button
            variant="ghost"
            size="sm"
            className="app-layout__logout"
            loading={loggingOut}
            aria-label="Sair"
            title="Sair"
            onClick={() =>
              startLogout(async () => {
                await logout()
                navigate('/app/login')
              })
            }
          >
            <LogOut size={16} aria-hidden />
            <span>Sair</span>
          </Button>
        </SidebarFooter>
      </SidebarNav>
      <main className="app-layout__content" data-full-width={fullWidth || undefined}>
        <Outlet />
      </main>
      <AppTabBar groups={groups} />
      <NoticesPanel />
    </div>
  )
}
