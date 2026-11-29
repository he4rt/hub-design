import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { Bell, CalendarDays, Plus } from 'lucide-react'
import { BrandMark } from '@/components/brand-mark'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { FormMessage } from '@/components/form-message'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useNow } from '@/hooks/use-now'
import { startOfDay } from '@/lib/events'
import { db, seedState, type MuralPost, useDb } from '@/mocks/db'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { MuralNotifications } from '@/modules/panel-app/components/mural-notifications'
import { canPublishMural, eventState, isActive, isPublished, muralNow } from '@/modules/panel-app/lib/mural'
import { markMuralSeen } from '../actions'
import { MuralHighlightList } from '../components/mural-highlight-list'
import { MuralPostCard } from '@/modules/panel-app/components/mural-post-card'
import { MuralPostForm } from '../components/mural-post-form'
import { MuralHistory, MuralPublish } from '../components/mural-post-dialogs'
import './index.css'

const TABS = { all: 'Tudo', news: 'Novidades', notice: 'Comunicados', application: 'Candidaturas', event: 'Eventos', drafts: 'Rascunhos e agendados' } as const
type Tab = keyof typeof TABS
type Notice = { tone: 'success' | 'error'; text: string }

/** Public official page: today's highlights on top, then every post together in the history. */
export default function Mural() {
  const posts = useDb((s) => s.muralPosts)
  const account = useAccount()
  const userId = account?.id ?? null
  const staff = canPublishMural(account)
  const now = useNow()
  const { postId } = useParams()
  const [params, setParams] = useSearchParams()
  const requested = params.get('tipo') ?? 'all'
  const tab: Tab = requested in TABS && (requested !== 'drafts' || staff) ? requested as Tab : 'all'
  const [editing, setEditing] = useState<MuralPost | 'new' | null>(null)
  const [history, setHistory] = useState<MuralPost | null>(null)
  const [publishing, setPublishing] = useState<MuralPost | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const published = posts.filter((p) => isPublished(p, now))
  const { nextEvent, applications, pinned } = muralNow(posts, now)
  // Today's highlights, together in one block: the pinned notice, the next event, the open applications.
  const highlights = [pinned, nextEvent, ...applications].filter((p): p is MuralPost => !!p)
  const selected = posts.find((p) => p.id === postId && (staff || isPublished(p, now)))

  useEffect(() => {
    if (userId && !postId) void markMuralSeen(userId).catch(() => undefined)
  }, [userId, postId])

  // On a narrow screen the chosen tab may sit past the edge of the row: bring it into the row,
  // sideways only, so the page itself does not jump.
  useEffect(() => {
    const list = document.querySelector<HTMLElement>('.mural__tabs')
    const active = list?.querySelector<HTMLElement>('[data-state="active"]')
    if (!list || !active) return
    const box = list.getBoundingClientRect()
    const item = active.getBoundingClientRect()
    if (item.right > box.right) list.scrollLeft += item.right - box.right + 24
    else if (item.left < box.left) list.scrollLeft -= box.left - item.left + 24
  }, [tab])

  useDebugActions('Mural da He4rt', [
    { label: 'Entrar como Daniel (admin)', run: () => db.set((s) => ({ ...s, session: { userId: 'u1' }, adminSession: null })) },
    { label: 'Entrar como membro', run: () => db.set((s) => ({ ...s, session: { userId: 'u2' }, adminSession: null })) },
    { label: 'Ver como visitante', run: () => db.set((s) => ({ ...s, session: null, adminSession: null })) },
    { label: 'Carregar exemplos do mural', run: () => db.set((s) => ({ ...s, muralPosts: structuredClone(seedState.muralPosts) })) },
    { label: 'Esvaziar o mural', run: () => db.set((s) => ({ ...s, muralPosts: s.muralPosts.map((p) => ({ ...p, unpublishedAt: new Date().toISOString(), unpublishedBy: 'u1', pinnedAt: null })) })) },
    { label: 'Evento ao vivo e candidatura fechando hoje', run: () => db.set((s) => ({ ...s, muralPosts: s.muralPosts.map((p) => p.id === 'mp3' ? { ...p, startsAt: new Date(Date.now() - 600_000).toISOString(), durationMinutes: 90 } : p.id === 'mp2' ? { ...p, opensAt: new Date(Date.now() - 86_400_000).toISOString(), closesAt: new Date(new Date().setHours(23, 59, 0, 0)).toISOString() } : p) })) },
    { label: 'Gerar 30 novidades', run: () => db.set((s) => ({ ...s, muralPosts: [...s.muralPosts, ...Array.from({ length: 30 }, (_, i) => ({ ...structuredClone(seedState.muralPosts[1]), id: crypto.randomUUID(), title: `Novidade de exemplo ${i + 1}`, publishAt: new Date(Date.now() - i * 86_400_000).toISOString() }))] })) },
  ])

  function setParam(name: string, value: string | null) {
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      if (value === null) next.delete(name)
      else next.set(name, value)
      return next
    }, { replace: true, preventScrollReset: true })
  }

  function done(text: string) {
    setEditing(null)
    setPublishing(null)
    setNotice({ tone: 'success', text })
  }
  const card = (post: MuralPost) => <MuralPostCard key={post.id} post={post} viewerId={userId} staff={staff} onEdit={setEditing} onHistory={setHistory} onPublish={setPublishing} onNotice={setNotice} />
  const remaining = (tab === 'drafts' ? posts.filter((p) => !isPublished(p, now)) : published.filter((p) => tab === 'all' || p.kind === tab))
  const groups: { label: string; posts: MuralPost[] }[] = []
  if (tab === 'drafts') {
    groups.push({ label: 'Rascunhos e agendados', posts: remaining.filter((p) => !p.unpublishedAt) }, { label: 'Despublicados', posts: remaining.filter((p) => p.unpublishedAt) })
  } else {
    const events = remaining.filter((p) => p.kind === 'event').toSorted((a, b) => a.startsAt!.localeCompare(b.startsAt!))
    const day = startOfDay(now)
    const weekEnd = new Date(day)
    weekEnd.setDate(weekEnd.getDate() + (7 - (weekEnd.getDay() || 7)) + 1)
    const future = events.filter((p) => eventState(p, now) !== 'past')
    groups.push(
      { label: 'Hoje', posts: future.filter((p) => eventState(p, now) === 'today' || eventState(p, now) === 'live') },
      { label: 'Esta semana', posts: future.filter((p) => eventState(p, now) === 'soon' && Date.parse(p.startsAt!) < weekEnd.getTime()) },
      { label: 'Próximos eventos', posts: future.filter((p) => eventState(p, now) === 'soon' && Date.parse(p.startsAt!) >= weekEnd.getTime()) },
      { label: 'Candidaturas', posts: remaining.filter((p) => p.kind === 'application' && isActive(p, now)).toSorted((a, b) => a.closesAt!.localeCompare(b.closesAt!)) },
      { label: tab === 'news' ? 'Novidades' : tab === 'notice' ? 'Comunicados' : 'Novidades e comunicados', posts: remaining.filter((p) => p.kind === 'news' || p.kind === 'notice').toSorted((a, b) => b.publishAt!.localeCompare(a.publishAt!)) },
      { label: 'Já aconteceram', posts: events.filter((p) => eventState(p, now) === 'past').toReversed() },
      { label: 'Candidaturas encerradas', posts: remaining.filter((p) => p.kind === 'application' && !isActive(p, now)).toSorted((a, b) => b.closesAt!.localeCompare(a.closesAt!)) },
    )
  }

  return <TooltipProvider delayDuration={300}><div className="mural">
    <Card className="mural__header">
      <svg className="mural__cover" aria-hidden><defs><pattern id="mural-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#mural-grid)" /></svg>
      <div className="mural__profile">
        <div className="mural__mark"><BrandMark to="/app/mural" name="He4rt Developers" iconOnly /></div>
        <div className="mural__heading"><h1>He4rt Developers</h1><Badge variant="neutral">Perfil oficial</Badge></div>
        <p className="mural__description">Mural da comunidade: novidades, comunicados, candidaturas e eventos.</p>
        <div className="mural__bottom">
          <nav aria-label="Links da comunidade">
            <span><CalendarDays size={14} aria-hidden /> Comunidade desde 2018</span>
            <a href="https://github.com/he4rt/.github/blob/main/CODE_OF_CONDUCT.md" target="_blank" rel="noreferrer">Regras da comunidade</a>
            <a href="https://discord.gg/he4rt" target="_blank" rel="noreferrer">Discord</a>
            <Link to="/app/showcase">Showcase</Link>
          </nav>
          <div className="mural__controls">
            {account && <Popover><PopoverTrigger asChild><Button variant="secondary"><Bell size={16} aria-hidden />Notificações</Button></PopoverTrigger>
              <PopoverContent align="end" className="mural__notifications" aria-label="Preferências de notificações"><MuralNotifications userId={account.id} /></PopoverContent>
            </Popover>}
            {staff && <Button onClick={() => setEditing('new')}><Plus size={16} aria-hidden />Publicar no mural</Button>}
          </div>
        </div>
      </div>
      {staff && <p className="mural__admin-note">Você faz parte da staff: o que publicar aqui sai como <strong>He4rt Developers.</strong></p>}
    </Card>
    <FormMessage tone={notice?.tone ?? 'success'}>{notice?.text}</FormMessage>
    {postId ? <><Link to="/app/mural">Voltar ao mural</Link>{selected ? card(selected) : <Card>Este post não está disponível.</Card>}</> : <>
      {tab === 'all' && highlights.length > 0 && <MuralHighlightList posts={highlights} />}
      <Tabs value={tab} onValueChange={(value) => setParam('tipo', value === 'all' ? null : value)}>
        <TabsList variant="segmented" aria-label="Histórico do mural" className="mural__tabs">{(Object.keys(TABS) as Tab[]).filter((t) => t !== 'drafts' || staff).map((t) => <TabsTrigger key={t} value={t}>{TABS[t]}</TabsTrigger>)}</TabsList>
        <TabsContent value={tab}>
          {remaining.length === 0 ? <Card className="mural__empty">Nenhum post por aqui ainda.</Card> : groups.filter((g) => g.posts.length).map((g) => <section key={g.label} className="mural__section"><h2>{g.label}</h2>{g.posts.map((p) => card(p))}</section>)}
        </TabsContent>
      </Tabs>
    </>}
    {editing && account && <MuralPostForm key={editing === 'new' ? 'new' : editing.id} userId={account.id} post={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} onDone={done} />}
    {history && <MuralHistory post={history} onClose={() => setHistory(null)} />}
    {publishing && account && <MuralPublish post={publishing} userId={account.id} onClose={() => setPublishing(null)} onDone={done} />}
  </div></TooltipProvider>
}
