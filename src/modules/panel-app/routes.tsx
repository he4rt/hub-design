import { redirect, type RouteObject } from 'react-router'
import { AuthLayout } from '@/components/auth-layout'
import Help from './features/account/help/pages/index'
import Notifications from './features/account/notifications/pages/index'
import Profile from './features/account/settings/pages/profile'
import StaffContact from './features/community/reports/pages/index'
import FeedEdit from './features/community/feed/pages/edit'
import FeedSaved from './features/community/feed/pages/saved'
import FeedIndex from './features/community/feed/pages/index'
import FeedProject from './features/community/feed/pages/project'
import FeedShow from './features/community/feed/pages/show'
import Mural from './features/community/mural/pages/index'
import ForgotPassword from './features/auth/pages/forgot-password'
import Login from './features/auth/pages/login'
import Onboarding from './features/auth/pages/onboarding'
import Register from './features/auth/pages/register'
import ResetPassword from './features/auth/pages/reset-password'
import UsageData from './features/auth/pages/usage-data'
import Terms from './features/auth/pages/terms'
import DiscussionCreate from './features/community/discussions/pages/create'
import DiscussionsIndex from './features/community/discussions/pages/index'
import DiscussionShow from './features/community/discussions/pages/show'
import DiscussionFeedback from './features/community/discussions/pages/feedback'
import ShowcaseCreate from './features/community/showcase/pages/create'
import ShowcaseIndex from './features/community/showcase/pages/index'
import ShowcaseEdit from './features/community/showcase/pages/edit'
import ShowcaseShow from './features/community/showcase/pages/show'
import Matriz from './features/matriz/matriz/pages/index'
import MyApplications from './features/squads/applications/pages/index'
import EntryTest from './features/squads/entry-test/pages/show'
import ApplicationCreate from './features/squads/squads/applications/pages/create'
import CaptainApplications from './features/squads/squads/applications/pages/index'
import CaptainApplication from './features/squads/squads/applications/pages/show'
import Deliveries from './features/squads/squads/deliveries/pages/index'
import Delivery from './features/squads/squads/deliveries/pages/show'
import MySquads from './features/squads/squads/pages/index'
import MySquad from './features/squads/squads/pages/show'
import MySquadBoard from './features/squads/squads/pages/board'
import MySquadHistory from './features/squads/squads/pages/history'
import ProjectCreate from './features/squads/squads/projects/pages/create'
import ProjectEdit from './features/squads/squads/projects/pages/edit'
import ValidationNominations from './features/validation/nominations/pages/index'
import ValidationQueue from './features/validation/queue/pages/index'
import ValidationRecord from './features/validation/queue/pages/show'
import ValidatorSettings from './features/validation/queue/settings/pages/index'
import ValidationRequestCreate from './features/validation/requests/pages/create'
import ValidatorApplication from './features/validation/validator-application/pages/show'
import Validations from './features/validation/validations/pages/index'
import Validation from './features/validation/validations/pages/show'
import { AppLayout } from './layouts/app-layout'
import { ForumLayout } from './layouts/forum-layout'
import { PublicLayout } from './layouts/public-layout'

/** Mounted at `/app`. */
export const panelAppRoutes: RouteObject = {
  path: 'app',
  children: [
    {
      Component: AuthLayout,
      children: [
        { path: 'login', Component: Login },
        { path: 'register', Component: Register },
        { path: 'forgot-password', Component: ForgotPassword },
        { path: 'reset-password/:token', Component: ResetPassword },
      ],
    },
    {
      element: <AuthLayout wide />,
      children: [
        { path: 'onboarding', Component: Onboarding },
        { path: 'usage-data', Component: UsageData },
        { path: 'terms', Component: Terms },
      ],
    },
    {
      // Readable without login: visitors only read, every action needs a session.
      Component: PublicLayout,
      children: [
        // The single public profile lives on the landing; old links keep working.
        {
          path: 'members/:username',
          loader: ({ params, request }) => redirect(`/members/${params.username}${new URL(request.url).search}`),
        },
        // The public project page lives on the landing; old links keep working.
        {
          path: 'squads/:squad/projects/:project',
          loader: ({ params, request }) =>
            redirect(`/squads/${params.squad}/projects/${params.project}${new URL(request.url).search}`),
        },
      ],
    },
    {
      // Readable without login too: a member reads it with the Hub's sidebar, a visitor with the public bar.
      Component: ForumLayout,
      children: [
        { path: 'mural', Component: Mural },
        { path: 'mural/:postId', Component: Mural },
      ],
    },
    {
      // The Feed is the home of the Hub. It sets its own width: one reading column or a column with context.
      element: <AppLayout fullWidth />,
      children: [
        { index: true, Component: FeedIndex },
        // The Fórum is for the community: a visitor goes to sign in and comes back to the discussion.
        { path: 'discussions', Component: DiscussionsIndex },
        { path: 'discussions/new', Component: DiscussionCreate },
        { path: 'discussions/:discussionId', Component: DiscussionShow },
        { path: 'discussions/:discussionId/feedback', Component: DiscussionFeedback },
        // The Showcase grid takes the width a wide screen gives it.
        { path: 'showcase', Component: ShowcaseIndex },
        // Its own bar, stepper and two columns.
        { path: 'showcase/new', Component: ShowcaseCreate },
        // The project page: its header, stepper and two columns in the same 1240px frame.
        { path: 'showcase/:slug', Component: ShowcaseShow },
        { path: 'showcase/:slug/edit', Component: ShowcaseEdit },
      ],
    },
    {
      Component: AppLayout,
      children: [
        { path: 'feed', loader: ({ request }) => redirect(`/app${new URL(request.url).search}`) },
        // Nova publicação opens over the home.
        { path: 'feed/new', loader: () => redirect('/app?compose=1') },
        { path: 'feed/:postId', Component: FeedShow },
        { path: 'feed/:postId/edit', Component: FeedEdit },
        { path: 'saved', Component: FeedSaved },
        { path: 'projects/:projectId', Component: FeedProject },
        { path: 'settings/profile', Component: Profile },
        { path: 'notifications', Component: Notifications },
        { path: 'staff', Component: StaffContact },
        { path: 'help', Component: Help },
        { path: 'squads/entry-test', Component: EntryTest },
        { path: 'squads/applications', Component: MyApplications },
        { path: 'validation', Component: Validations },
        { path: 'validation/nominations', Component: ValidationNominations },
        { path: 'validation/requests/create', Component: ValidationRequestCreate },
        { path: 'validation/validator-application', Component: ValidatorApplication },
        { path: 'validation/queue', Component: ValidationQueue },
        { path: 'validation/queue/settings', Component: ValidatorSettings },
        { path: 'validation/queue/:request', Component: ValidationRecord },
        { path: 'validation/:validation', Component: Validation },
        { path: 'matriz', Component: Matriz },
        { path: 'squads', Component: MySquads },
        { path: 'squads/:squad', Component: MySquad },
        { path: 'squads/:squad/board', Component: MySquadBoard },
        { path: 'squads/:squad/history', Component: MySquadHistory },
        { path: 'squads/:squad/applications', Component: CaptainApplications },
        { path: 'squads/:squad/applications/:application', Component: CaptainApplication },
        { path: 'squads/:squad/deliveries', Component: Deliveries },
        { path: 'squads/:squad/deliveries/:delivery', Component: Delivery },
        // The captain's Membros tab repeated the overview's Pessoas list; old links land on Meu squad.
        { path: 'squads/:squad/members', loader: ({ params }) => redirect(`/app/squads/${params.squad}`) },
        { path: 'squads/:squad/projects/create', Component: ProjectCreate },
        { path: 'squads/:squad/projects/:project/edit', Component: ProjectEdit },
        { path: 'squads/:squad/projects/:project/applications/create', Component: ApplicationCreate },
      ],
    },
  ],
}
