import { ChevronRight } from 'lucide-react'
import { useEffect, useId, useRef, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router'
import { StateChip } from '@/components/state-chip'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useNow } from '@/hooks/use-now'
import { eventWhen, formatHour, kindLabels, labEvents, placeLabel,  } from '@/lib/events'
import { db, useDb, type MuralPostKind, type Project, type ProjectRole, type Squad, type User } from '@/mocks/db'
import { activeProject, applicationWindow, formatDate, roleFreeSeats, SQUAD_ROLE_LABELS } from '@/mocks/squads'
import { ScatterGrid } from '@/modules/landing/components/scatter-grid'
import './welcome.css'

const MANIFESTO = [
  { lead: 'Alguém lê o seu código', rest: 'e mostra o que você ainda não enxergou.' },
  { lead: 'Você pratica num projeto real,', rest: 'com board, prazo e pull request revisado.' },
  { lead: 'Cada entrega fica registrada', rest: 'num perfil que qualquer pessoa pode conferir.' },
  { lead: 'Quem aprendeu aqui volta', rest: 'para revisar, orientar e conduzir squads.' },
]

const STEPS = [
  { title: 'Crie seu perfil', text: 'Registre o que você já aprendeu e praticou.' },
  { title: 'Entre num squad', text: 'Faça o teste de entrada e candidate-se a uma função.' },
  {
    title: 'Receba uma validação',
    text: 'Alguém de fora do squad, que já trabalha na área, avalia sua entrega: o que ficou bom e o que melhorar. A validação fica no seu perfil, com o nome e o cargo de quem avaliou.',
  },
]

const OPEN = ['open', 'closing-today']
/** Squads at work listed on the home when none has free seats; all of them are on /squads, with the inactive ones. */
const SQUADS_SHOWN = 4
const MURAL_KINDS: Record<MuralPostKind, string> = { news: 'Novidade', notice: 'Comunicado', application: 'Candidaturas', event: 'Evento' }
const monthLabel = new Intl.DateTimeFormat('pt-BR', { month: 'short' })
const weekdayLabel = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' })

/**
 * The public home, minimal and editorial, drawn in the language of a contribution graph: the He4rt
 * heart made of squares opens and closes the page. Sections fade in as they reach the screen. Every
 * fact shown comes from the store; the grids and the graph are decoration.
 */
/** A squad on the home: its project, the window when seats are open, and the roles with a free seat. */
type HomeSquad = {
  squad: Squad
  project: Project
  window: ReturnType<typeof applicationWindow>
  open: { role: ProjectRole; free: number }[]
}

const seatsLabel = (seats: number) => (seats === 1 ? '1 lugar livre' : `${seats} lugares livres`)

/** A squad with free seats: its line, the project's stack, the seats with the deadline, and the captain. */
function SquadCard({ item, captain }: { item: HomeSquad; captain: User | null }) {
  const { squad, project, window, open } = item
  const seats = open.reduce((sum, { free }) => sum + free, 0)
  return (
    <Link to={`/squads/${squad.slug}`} className="welcome__card">
      <span className="welcome__card-top">
        <span className="welcome__card-name" title={squad.name}>{squad.name}</span>
        {window && <StateChip entity="application-window" state={window.status} />}
      </span>
      <span className="welcome__card-text">{squad.description}</span>
      {project.stack.length > 0 && (
        <span className="welcome__card-stack">
          {project.stack.slice(0, 4).map((tech) => (
            <Badge key={tech}>{tech}</Badge>
          ))}
        </span>
      )}
      <span className="welcome__card-foot">
        {window ? (
          <span className="welcome__card-call">
            <span className="welcome__squad-seats">{seatsLabel(seats)}</span>
            <span className="welcome__muted">
              {open.map(({ role }) => SQUAD_ROLE_LABELS[role.id]).join(', ')}, até {formatDate(window.closesAt)}
            </span>
          </span>
        ) : (
          <span className="welcome__card-call">
            <span className="welcome__squad-project">{project.name}</span>
            <span className="welcome__muted">Projeto atual</span>
          </span>
        )}
        {captain && (
          <span className="welcome__card-captain">
            <Avatar src={captain.photoUrl} name={captain.name} size="sm" />
            <span className="welcome__card-call">
              <span className="welcome__squad-project">{captain.name}</span>
              <span className="welcome__muted">Capitão</span>
            </span>
          </span>
        )}
      </span>
    </Link>
  )
}

export default function Welcome() {
  const navigate = useNavigate()
  const page = useRef<HTMLElement>(null)
  const state = useDb((s) => s)
  const now = useNow()
  const signedIn = state.session !== null
  const events = labEvents(now)
    .filter((e) => eventWhen(e, now) !== 'past')
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
  const mural = state.muralPosts
    // Events already have their own section below; the preview keeps the news, notices and calls.
    .filter((p) => p.kind !== 'event' && p.publishAt && Date.parse(p.publishAt) <= now && !p.unpublishedAt)
    .sort((a, b) => (b.publishAt ?? '').localeCompare(a.publishAt ?? ''))
    .slice(0, 3)
  const squads = state.squads
    // Visitors only see squads at work: an inactive one says nothing to someone arriving.
    .filter((squad) => squad.status === 'active')
    .flatMap((squad) => {
      const project = activeProject(state, squad.id)
      if (!project) return []
      const window = applicationWindow(state, project, now)
      // The home announces seats, not their absence: a full role stays on the squad's own page.
      const open = window && OPEN.includes(window.status)
        ? project.roles.map((role) => ({ role, free: roleFreeSeats(state, project, role.id) })).filter(({ free }) => free > 0)
        : []
      return [{ squad, project, window: open.length > 0 ? window : null, open }]
    })
    // Squads with free seats first, the deadline nearest first; then the others.
    .sort((a, b) => (a.window ? 0 : 1) - (b.window ? 0 : 1) || (a.window?.closesAt ?? '').localeCompare(b.window?.closesAt ?? ''))

  // Up to two squads with free seats, as large cards; the others are on /squads. Without free seats
  // anywhere, the squads at work are listed instead.
  const featured = squads.filter((s) => s.window).slice(0, 2)
  const listed = featured.length > 0 ? [] : squads.slice(0, SQUADS_SHOWN)
  // The captain shows by name only when their profile is published, as on the squad's page.
  const captainOf = (squad: Squad) => state.users.find((u) => u.id === squad.captainId && u.published) ?? null

  // Each part of the page shows itself once it scrolls into view; it writes an attribute instead of
  // state, so scrolling never renders the page.
  useEffect(() => {
    const parts = page.current?.querySelectorAll('[data-reveal]') ?? []
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-shown', '')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    parts.forEach((part) => observer.observe(part))
    return () => observer.disconnect()
  }, [squads.length, events.length])

  useDebugActions('Página inicial', [
    { label: 'Abrir um perfil publicado', run: () => navigate('/members/ana-souza') },
    { label: 'Abrir um perfil privado', run: () => navigate('/members/bruno-lima') },
    {
      label: 'Sair da conta de membro',
      description: 'Volta a ver a página como visitante.',
      run: () => db.set((s) => ({ ...s, session: null })),
    },
    {
      label: 'Fechar as candidaturas do Checkout',
      description: 'Sem candidaturas abertas, o destaque some e os squads ficam só na lista.',
      run: () =>
        db.set((s) => ({
          ...s,
          projects: s.projects.map((p) =>
            p.applicationWindow
              ? { ...p, applicationWindow: { ...p.applicationWindow, closesAt: new Date(Date.now() - 86_400_000).toISOString() } }
              : p,
          ),
        })),
    },
    {
      label: 'Adicionar 6 squads ativos',
      description: 'Um com candidaturas abertas, que fecham depois do Checkout. Passa de 3 na lista, para ver o "Ver todos os squads".',
      run: () =>
        db.set((s) => {
          const extra = [
            { name: 'Portal de Vagas', description: 'Vitrine das vagas divulgadas pela comunidade.', project: 'Filtros', goal: 'Filtro de vagas por área, nível e modelo de trabalho.', open: true },
            { name: 'Trilhas de Estudo', description: 'Roteiros de estudo montados e revisados pela comunidade.', project: 'Editor de trilhas', goal: 'Editor para montar uma trilha a partir de conteúdos abertos.', open: false },
            { name: 'App de Eventos', description: 'Aplicativo com a agenda da He4rt e os lembretes de cada evento.', project: 'Lembretes', goal: 'Lembrete no celular antes de cada evento da agenda.', open: false },
            { name: 'Biblioteca de Componentes', description: 'Componentes de interface usados nos projetos da comunidade.', project: 'Formulários', goal: 'Campos de formulário acessíveis, com validação e mensagens de erro.', open: false },
            { name: 'API de Conteúdos', description: 'API aberta com os conteúdos publicados pela comunidade.', project: 'Busca', goal: 'Busca por texto e por tag nos conteúdos publicados.', open: false },
            { name: 'Painel de Mentorias', description: 'Organiza os encontros de mentoria entre membros da comunidade.', project: 'Agendamento', goal: 'Agendamento de mentoria com confirmação pelas duas pessoas.', open: false },
          ].map((item, i) => {
            const id = crypto.randomUUID()
            const squad = {
              id,
              slug: `${item.name.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').replace(/ +/g, '-')}-${id.slice(0, 4)}`,
              name: item.name,
              description: item.description,
              captainId: s.users[i + 1]?.id ?? null,
              status: 'active' as const,
              createdAt: new Date().toISOString(),
            }
            const project: Project = {
              id: crypto.randomUUID(),
              squadId: id,
              slug: item.project.toLowerCase().replace(/ +/g, '-'),
              name: item.project,
              goal: item.goal,
              audience: '',
              scope: '',
              definitionOfDone: [],
              acceptanceCriteria: [],
              evaluationCriteria: [],
              stack: [],
              expectedLevel: [],
              seats: 5,
              applicationQuestions: [],
              roles: [
                { id: 'front-end', seats: 2, criteria: [] },
                { id: 'back-end', seats: 2, criteria: [] },
              ],
              applicationWindow: item.open
                ? { opensAt: new Date(Date.now() - 86_400_000).toISOString(), closesAt: new Date(Date.now() + 9 * 86_400_000).toISOString() }
                : null,
              repository: null,
              board: null,
              status: 'active',
              startedAt: new Date().toISOString(),
              endedAt: null,
            }
            return { squad, project }
          })
          return { ...s, squads: [...s.squads, ...extra.map((e) => e.squad)], projects: [...s.projects, ...extra.map((e) => e.project)] }
        }),
    },
    {
      label: 'Deixar todos os squads inativos',
      run: () => db.set((s) => ({ ...s, squads: s.squads.map((sq) => ({ ...sq, status: 'inactive' as const })) })),
    },
  ])

  return (
    <main ref={page} className="welcome">
      <section className="welcome__hero" data-band="ink" data-reveal aria-labelledby="welcome-hero">
        <ScatterGrid />
        <HeartGrid className="welcome__hero-art" mask={HEART_LG} />
        <div className="welcome__hero-text">
          <h1 id="welcome-hero">Aprenda fazendo, com a comunidade.</h1>
          <p className="welcome__hero-lead">Projetos de verdade, revisão de quem entende e um perfil que mostra tudo isso.</p>
          <div className="welcome__cta">
            {signedIn ? (
              <Button asChild>
                <Link to="/app">Ir para o Hub</Link>
              </Button>
            ) : (
              <>
                <Button asChild>
                  <Link to="/app/register">Fazer parte da comunidade</Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link to="/app/login">Entrar</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="welcome__manifesto" data-reveal aria-labelledby="welcome-manifesto">
        <div className="welcome__manifesto-text">
          <h2 id="welcome-manifesto" className="welcome__title">
            Na He4rt, você aprende com quem já faz.
          </h2>
          <ul className="welcome__points">
            {MANIFESTO.map((m) => (
              <li key={m.lead}>
                <strong>{m.lead}</strong> {m.rest}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="welcome__how" data-reveal aria-labelledby="welcome-how">
        <h2 id="welcome-how" className="welcome__title">
          Como funciona
        </h2>
        <StepsGraph className="welcome__line welcome__line--wide" width={1200} />
        <StepsGraph className="welcome__line welcome__line--short" width={600} />
        <ol className="welcome__steps">
          {STEPS.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="squads" className="welcome__squads" data-reveal aria-labelledby="welcome-squads">
        <div className="welcome__squads-head">
          <h2 id="welcome-squads" className="welcome__title">
            Conheça os squads
          </h2>
          <p className="welcome__lead">
            Cada squad desenvolve um projeto da He4rt, com um capitão que revisa cada entrega. Faça o teste de entrada e
            candidate-se quando as candidaturas abrirem.
          </p>
        </div>
        {/* The squads with free seats as large cards; the others in the compact list below. */}
        {featured.length > 0 && (
          <ul className="welcome__cards" data-count={featured.length}>
            {featured.map((item) => (
              <li key={item.squad.id}>
                <SquadCard item={item} captain={captainOf(item.squad)} />
              </li>
            ))}
          </ul>
        )}
        {/* One list, one row per squad: name and line on the left; free seats and the deadline on the right. */}
        {listed.length > 0 && (
          <ul className="welcome__squad-list">
            {listed.map(({ squad, project, window, open }) => {
              const seats = open.reduce((sum, { free }) => sum + free, 0)
              return (
                <li key={squad.id}>
                  <Link to={`/squads/${squad.slug}`} className="welcome__squad">
                    <span className="welcome__squad-main">
                      <span className="welcome__squad-name" title={squad.name}>
                        {squad.name}
                      </span>
                      <span className="welcome__squad-text" title={squad.description}>
                        {squad.description}
                      </span>
                    </span>
                    {window ? (
                      <span className="welcome__squad-call">
                        <span className="welcome__squad-seats">
                          {seats === 1 ? '1 lugar livre' : `${seats} lugares livres`}
                        </span>
                        <span className="welcome__muted">
                          {open.map(({ role }) => SQUAD_ROLE_LABELS[role.id]).join(', ')}, até {formatDate(window.closesAt)}
                        </span>
                      </span>
                    ) : (
                      <span className="welcome__squad-call">
                        <span className="welcome__squad-project" title={project.name}>{project.name}</span>
                        <span className="welcome__muted">Projeto atual</span>
                      </span>
                    )}
                    <span className="welcome__squad-chip">
                      {window && <StateChip entity="application-window" state={window.status} />}
                    </span>
                    <ChevronRight size={18} className="welcome__squad-go" aria-hidden />
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
        {squads.length > featured.length + listed.length && (
          <Button asChild variant="secondary" className="welcome__more">
            <Link to="/squads">Ver todos os squads</Link>
          </Button>
        )}
      </section>

      {mural.length > 0 && (
        <section className="welcome__mural" data-reveal aria-labelledby="welcome-mural">
          <div className="welcome__mural-head">
            <div className="welcome__community-head">
              <h2 id="welcome-mural" className="welcome__title">
                Mural da He4rt
              </h2>
              <p className="welcome__lead">Os avisos oficiais da comunidade. Qualquer pessoa pode ler.</p>
            </div>
            <Button asChild variant="secondary">
              <Link to="/app/mural">Ver o Mural</Link>
            </Button>
          </div>
          <ul className="welcome__mural-list">
            {mural.map((p) => (
              <li key={p.id}>
                <Link to={`/app/mural/${p.id}`} className="welcome__mural-item">
                  <span className="welcome__mural-top">
                    <Badge variant="tag">{MURAL_KINDS[p.kind]}</Badge>
                    <time className="welcome__muted" dateTime={p.publishAt ?? undefined}>{formatDate(p.publishAt)}</time>
                  </span>
                  <span className="welcome__mural-title" title={p.title}>{p.title}</span>
                  <span className="welcome__mural-body">{p.body}</span>
                  {p.kind === 'application' && p.closesAt && (
                    <span className="welcome__mural-meta">Candidaturas até {formatDate(p.closesAt)}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {events.length > 0 && (
        <section className="welcome__community" data-reveal aria-labelledby="welcome-community">
          <div className="welcome__community-head">
            <h2 id="welcome-community" className="welcome__title">
              Na comunidade
            </h2>
            <p className="welcome__lead">
              Calls, lives, workshops e encontros presenciais organizados pela comunidade. Aqui estão os próximos.
            </p>
          </div>
          <ul className="welcome__agenda">
            {events.slice(0, 3).map((e) => {
              const start = new Date(e.startsAt)
              return (
                <li key={e.id}>
                  <time className="welcome__date" dateTime={e.startsAt}>
                    <span className="welcome__date-day">{start.getDate()}</span>
                    <span>{monthLabel.format(start).replace('.', '')}</span>
                  </time>
                  <span className="welcome__agenda-text">
                    <span className="welcome__agenda-title">{e.title}</span>
                    <span className="welcome__muted">
                      {weekdayLabel.format(start)}, {formatHour(e.startsAt)}. {kindLabels[e.kind]}. {placeLabel(e.place)}.
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section className="welcome__invite" data-band="ink" data-reveal aria-labelledby="welcome-invite">
        <ScatterGrid />
        <div className="welcome__invite-text">
          <h2 id="welcome-invite">A comunidade já está acontecendo. Falta você.</h2>
          <div className="welcome__cta">
            <Button asChild>
              <Link to={signedIn ? '/app' : '/app/register'}>{signedIn ? 'Ir para o Hub' : 'Fazer parte da comunidade'}</Link>
            </Button>
            <Button asChild variant="secondary">
              <a href="https://discord.gg/he4rt" target="_blank" rel="noreferrer">
                Entrar no Discord
              </a>
            </Button>
          </div>
        </div>
      </section>
    </main>
  )
}

/** The squad open to applications that closes first: the squad, its captain and project, free seats, one action. */
/*
 * Grids in the language of a contribution graph: small squares in five shades of purple. They are
 * decoration, with shades from a fixed hash so the art never changes.
 * The heart is the He4rt logo, sampled into squares from its SVG.
 */
const HEART_LG = [
  '....XXXXX........XXXXX....',
  '...XXXXXXXX....XXXXXX.....',
  '..XXXXXXXXX...XXXXXX......',
  '.XXXXXXXXX...XXXXXX.......',
  'XXXXXX.XX...XXXXXX.......X',
  'XXXXX......XXXXXX.......XX',
  'XXXX......XXXXXX.......XXX',
  'XXXXX....XXXXXX.......XXXX',
  'XXXXXX..XXXXXX...X..XXXXXX',
  '.XXXXXXXXXXXX...XXXXXXXXX.',
  '.XXXXXXXXXXX...XXXXXXXXXX.',
  '..XXXXXXXXX....XXXXXXXXX..',
  '...XXXXXXX......XXXXXXX...',
  '....XXXXX......XXXXXXX....',
  '.....XXX......XXXXXXX.....',
  '......X......XXXXXXX......',
  '............XXXXXXX.......',
  '...........XXXXXXX........',
  '..........XXXXXXX.........',
  '..........XXXXXX..........',
  '...........XXXX...........',
  '............XX............',
]
const CELL = 14
const STEP = CELL + 4

function shade(col: number, row: number, seed = 0) {
  const n = Math.sin(col * 12.9898 + row * 78.233 + seed * 37.719) * 43758.5453
  return n - Math.floor(n)
}

type Cell = { col: number; row: number; level: number; wave: number }

function Grid({ className, cols, rows, cells }: { className: string; cols: number; rows: number; cells: Cell[] }) {
  return (
    <svg
      className={`welcome__grid ${className}`}
      viewBox={`0 0 ${cols * STEP - 4} ${rows * STEP - 4}`}
      aria-hidden
    >
      {cells.map((c) => (
        <rect
          key={`${c.col}-${c.row}`}
          x={c.col * STEP}
          y={c.row * STEP}
          width={CELL}
          height={CELL}
          data-level={c.level}
          style={{ '--wave': c.wave } as CSSProperties}
        />
      ))}
    </svg>
  )
}

/**
 * The logo alone, in squares, with a few scattered around it. The squares breathe in a slow
 * diagonal wave and the scattered ones come and go, like activity on a graph.
 */
function HeartGrid({ className, mask }: { className: string; mask: string[] }) {
  const pad = 3
  const cols = mask[0].length + pad * 2
  const rows = mask.length + pad * 2
  const cells: Cell[] = []
  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows; row++) {
      const heart = mask[row - pad]?.[col - pad] === 'X'
      const r = shade(col, row)
      if (!heart && r < 0.93) continue
      cells.push({ col, row, level: heart ? 4 : r < 0.97 ? 1 : 2, wave: col + row })
    }
  }
  return <Grid className={className} cols={cols} rows={rows} cells={cells} />
}

/**
 * The three steps drawn like the trajectory on the public profile: the member's line, a squad
 * branching off and merging back, and a validation with its ring, all in the brand's purples. A dot
 * keeps walking the path. Decoration only.
 */
function StepsGraph({ className, width }: { className: string; width: number }) {
  const third = width / 3
  const main = 92
  const lane = 36
  const at = (step: number, part: number) => step * third + third * part
  const forkFrom = at(1, 0.05)
  const forkTo = at(1, 0.18)
  const mergeFrom = at(1, 0.82)
  const mergeTo = at(1, 0.95)
  const curve = 0.6 * (forkTo - forkFrom)
  const branch = `C${forkFrom + curve} ${main} ${forkTo - curve} ${lane} ${forkTo} ${lane} H${mergeFrom} C${mergeFrom + curve} ${lane} ${mergeTo - curve} ${main} ${mergeTo} ${main}`
  const squad = `M${forkFrom} ${main} ${branch}`
  // The path a member walks: along the line, through the squad and back.
  const walk = `M8 ${main} H${forkFrom} ${branch} H${width - 8}`
  const blend = `${useId()}-squad`
  const span = mergeTo - forkFrom
  return (
    <svg className={`welcome__graph ${className}`} viewBox={`0 0 ${width} 120`} aria-hidden>
      {/* The squad grows out of the member's line and fades back into it, never cut against it. */}
      <defs>
        <linearGradient id={blend} gradientUnits="userSpaceOnUse" x1={forkFrom} y1={0} x2={mergeTo} y2={0}>
          <stop offset="0" style={{ stopColor: 'var(--brand)' }} />
          <stop offset={(forkTo - forkFrom) / span} style={{ stopColor: 'var(--graph-squad)' }} />
          <stop offset={(mergeFrom - forkFrom) / span} style={{ stopColor: 'var(--graph-squad)' }} />
          <stop offset="1" style={{ stopColor: 'var(--brand)' }} />
        </linearGradient>
      </defs>
      <path className="welcome__graph-line" pathLength={1} d={`M8 ${main} H${width - 8}`} />
      <path className="welcome__graph-line" data-lane="squad" pathLength={1} d={squad} style={{ stroke: `url(#${blend})` }} />
      <circle className="welcome__graph-dot" data-kind="declared" cx={at(0, 0.2)} cy={main} r={7} />
      <circle className="welcome__graph-dot" data-kind="learning" cx={at(0, 0.5)} cy={main} r={7} />
      <circle className="welcome__graph-dot" data-kind="learning" cx={at(0, 0.8)} cy={main} r={7} />
      {/* Centered on the squad's stretch, the same distance from the climb and the descent. */}
      <circle className="welcome__graph-dot" data-kind="joined" cx={at(1, 0.3)} cy={lane} r={7} />
      <circle className="welcome__graph-dot" data-kind="delivered" cx={at(1, 0.5)} cy={lane} r={7} />
      <circle className="welcome__graph-dot" data-kind="delivered" cx={at(1, 0.7)} cy={lane} r={7} />
      <circle className="welcome__graph-ring" cx={at(2, 0.4)} cy={main} r={12} />
      <circle className="welcome__graph-dot" data-kind="validated" cx={at(2, 0.4)} cy={main} r={7} />
      <circle className="welcome__graph-dot" data-kind="delivered" cx={at(2, 0.8)} cy={main} r={7} />
      <circle className="welcome__graph-walker" r={5}>
        <animateMotion dur="7s" repeatCount="indefinite" path={walk} />
      </circle>
    </svg>
  )
}
