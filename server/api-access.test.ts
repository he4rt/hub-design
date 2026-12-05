import './runtime'
import { afterAll, beforeAll, beforeEach, expect, test } from 'bun:test'
import { Database } from 'bun:sqlite'
import { mkdtempSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { seedState, type MockDb, type MuralPostContent, type ValidationRequestBrief } from '@/mocks/db'

const AUTH = 'modules/panel-app/features/auth/actions'
const QUEUE = 'modules/panel-app/features/validation/queue/actions'
let connection: typeof import('./database/connection')
let writeState: typeof import('./database/write-state').writeState
const servers: ReturnType<typeof Bun.spawn>[] = []
let origin: string
let debugOrigin: string
let apiDirectory: string
let passwords: MockDb['passwords']
let fixture: MockDb
const previousPath = process.env.DB_PATH

beforeAll(async () => {
  const scratch = resolve('.amp/in/orb-backup')
  mkdirSync(scratch, { recursive: true })
  const directory = mkdtempSync(`${scratch}/api-access-`)
  apiDirectory = directory
  process.env.DB_PATH = `${directory}/hub.sqlite`
  connection = await import('./database/connection')
  ;({ writeState } = await import('./database/write-state'))
  connection.migrateFresh()
  connection.transaction(() => writeState(structuredClone(seedState)))
  passwords = Object.fromEntries(connection.all<{ id: string; password: string }>('SELECT id, password FROM users WHERE password IS NOT NULL').map((u) => [u.id, u.password]))
  origin = await startApi(directory, false)
  debugOrigin = await startApi(directory, true)
}, 20000)

async function startApi(directory: string, debug: boolean, databasePath = connection.sql.query<{ file: string }, []>('PRAGMA database_list').all()[0].file) {
  const api = Bun.spawn([process.execPath, 'server/index.ts'], {
    env: {
      ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GITHUB_'))),
      HOME: directory,
      DB_PATH: databasePath,
      HUB_DEBUG: debug ? '1' : '0',
      API_PORT: '0',
      HUB_PUBLIC_URL: 'https://hub.example.test',
    },
    stdout: 'pipe',
    stderr: 'inherit',
  })
  servers.push(api)
  const reader = (api.stdout as ReadableStream<Uint8Array>).getReader()
  let output = ''
  let address = ''
  while (!address) {
    const { value, done } = await reader.read()
    if (done) throw new Error(`API did not start: ${output}`)
    output += new TextDecoder().decode(value)
    address = output.match(/API em (http:\/\/[^\s]+)/)?.[1] ?? ''
  }
  // Keep draining action logs without retaining responses or credentials.
  void (async () => { while (!(await reader.read()).done) { /* drain */ } })()
  return address
}

beforeEach(() => {
  fixture = structuredClone(seedState)
  fixture.passwords = passwords
  fixture.users = fixture.users.map((u) => ({ ...u, published: u.id === 'u2', bio: u.id === 'u2' ? 'Published biography' : u.bio }))
  const profile = structuredClone(fixture.profiles[0])
  profile.userId = 'u2'
  profile.knowledge = (['public', 'community', 'private'] as const).map((visibility) => ({ ...profile.knowledge[0], id: `${visibility}-knowledge`, visibility }))
  fixture.profiles = [...fixture.profiles.filter((p) => p.userId !== 'u2'), profile]
  const validation = fixture.validations[0]
  validation.memberId = 'u2'
  validation.published = true
  const request = fixture.validationRequests.find((r) => r.id === validation.requestId)!
  request.memberId = 'u2'
  request.conflicts = [{ validatorId: validation.validatorId, description: 'Staff-only conflict', at: request.createdAt }]
  fixture.contestations = [{
    id: 'contestation', validationId: validation.id, openedBy: 'u2', round: 1, target: 'same', points: [], reason: 'Private contestation reason',
    status: 'open', decision: null, createdAt: request.createdAt,
  }]
  // A vacancy must never match an anonymous viewer's null identity.
  const project = fixture.projects.find((p) => p.id === fixture.applications[0]?.projectId)
  if (project) fixture.squads.find((s) => s.id === project.squadId)!.captainId = null
  saveFixture()
})

function saveFixture() {
  connection.replaceRows(() => writeState(fixture))
  connection.sql.run('DELETE FROM sessions')
  connection.sql.run('DELETE FROM login_attempts')
}

afterAll(async () => {
  for (const api of servers) api.kill()
  await Promise.all(servers.map((api) => api.exited))
  if (previousPath === undefined) delete process.env.DB_PATH
  else process.env.DB_PATH = previousPath
})

async function call(module: string, name: string, args: unknown[], cookie = '') {
  return fetch(`${origin}/api/actions/contract`, {
    method: 'POST', headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify({ module, export: name, args }),
  })
}

async function login(id: string, admin = false) {
  const response = await call(admin ? 'modules/panel-admin/features/auth/actions' : AUTH, 'login', [{
    email: fixture.users.find((u) => u.id === id)!.email, password: 'password',
  }])
  expect(response.status).toBe(200)
  return response.headers.get('set-cookie')!.split(';')[0]
}

async function state(cookie = ''): Promise<MockDb> {
  return (await fetch(`${origin}/api/state`, { headers: { cookie } })).json() as Promise<MockDb>
}

test('anonymous responses contain public records, not private profiles, operations or vacancy applications', async () => {
  const view = await state()
  expect(view.profiles.map((p) => p.userId)).toEqual(['u2'])
  expect(view.profiles[0].knowledge.map((k) => k.id)).toEqual(['public-knowledge'])
  expect(view.users.find((u) => u.id === 'u1')).toMatchObject({ email: '', birthDate: '', startingPoint: null, bio: '' })
  expect(view.applications).toEqual([])
  expect(view.validationRequests).toEqual([])
  expect(view.validators).toEqual([])
  expect(view.boardItems).toEqual([])
  expect(view.deliveries.every((d) => d.status === 'accepted')).toBe(true)
  expect(view.deliveries.every((d) => d.context === '' && d.returnedReason === null)).toBe(true)
  expect(view.validations.map((v) => v.id)).toContain(fixture.validations[0].id)
  expect(view.contestations[0]).toMatchObject({ reason: '', openedBy: '', decision: null, status: 'open' })
  expect(view.passwords).toEqual({})
  expect(view.passwordResets).toEqual([])
  expect(view.events).toEqual([])
})

test('community and private trajectory records respect the reader, not only the page controls', async () => {
  const member = await state(await login('u3'))
  expect(member.profiles.find((p) => p.userId === 'u2')!.knowledge.map((k) => k.id)).toEqual(['public-knowledge', 'community-knowledge'])
  // Objective and situation of a published member stay private, even with the profile public.
  const published = fixture.users.find((u) => u.id === 'u2')!
  expect(published.objective && published.situation).toBeTruthy()
  for (const view of [await state(), member]) expect(view.users.find((u) => u.id === 'u2')).toMatchObject({ bio: 'Published biography', objective: null, situation: null })
  const owner = await state(await login('u2'))
  expect(owner.users.find((u) => u.id === 'u2')).toMatchObject({ objective: published.objective, situation: published.situation })
  expect(owner.profiles.find((p) => p.userId === 'u2')!.knowledge.map((k) => k.id)).toEqual(['public-knowledge', 'community-knowledge', 'private-knowledge'])
})

test('unpublishing a profile removes its biography and validations from anonymous responses', async () => {
  const cookie = await login('u2')
  const response = await call('modules/panel-app/features/account/settings/actions', 'setProfilePublished', ['u2', false], cookie)
  expect(response.status).toBe(200)
  const view = await state()
  expect(view.profiles).toEqual([])
  expect(view.validations).toEqual([])
  expect(view.contestations).toEqual([])
  expect(view.users.find((u) => u.id === 'u2')!.bio).toBe('')
})

test('the recipient sees recorded assessments but not drafts or private conflict descriptions', async () => {
  fixture.validations[0].status = 'draft'
  saveFixture()
  const cookie = await login('u2')
  const view = await state(cookie)
  expect(view.validations).toEqual([])
  expect(view.validationRequests[0].conflicts).toEqual([])
  expect(view.users.find((u) => u.id === 'u2')!.email).toBe(fixture.users.find((u) => u.id === 'u2')!.email)
})

test('the author can consult private recorded validations without publishing or reading them for the recipient', async () => {
  const record = fixture.validations[0]
  record.published = false
  record.readAt = null
  fixture.users.find((u) => u.id === record.memberId)!.published = false
  fixture.validators.push({ ...fixture.validators[0], userId: 'u3' })
  fixture.validations.push({ ...record, id: 'another-author', validatorId: 'u3' })
  saveFixture()

  const author = await state(await login(record.validatorId))
  expect(author.validations.map((v) => v.id)).toEqual([record.id])
  expect(author.validations[0]).toMatchObject({ context: record.context, readAt: null, published: false })
  const recipient = await state(await login(record.memberId))
  expect(recipient.validations.find((v) => v.id === record.id)).toMatchObject({ readAt: null, published: false })
  expect((await state(await login('u7'))).validations).toEqual([])
  expect((await state()).validations).toEqual([])
})

test.each(['/api', '/api/tables', '/api/tables/users', '/api/github/manifest'])('development endpoint %s is unavailable with debug disabled', async (path) => {
  expect((await fetch(`${origin}${path}`)).status).toBe(404)
  const cookie = await login('u1', true)
  expect((await fetch(`${origin}${path}`, { headers: { cookie } })).status).toBe(404)
})

test('web and admin guards remain independent and staff can inspect the complete operational state', async () => {
  const web = await login('u1')
  expect((await state(web)).validationRequests).toEqual([])
  expect((await call('modules/panel-admin/features/auth/actions', 'logout', [], web)).status).toBe(200)
  const admin = await login('u1', true)
  const view = await state(admin)
  expect(view.validationRequests[0].conflicts[0].description).toBe('Staff-only conflict')
  expect(view.users.find((u) => u.id === 'u2')!.email).not.toBe('')
  expect(view.passwords).toEqual({})
  expect((await call('modules/panel-app/features/account/settings/actions', 'setProfilePublished', ['u2', false], admin)).status).toBe(401)
})

test('same-origin form submissions through the Vite proxy succeed and foreign origins are refused', async () => {
  const send = (source: string) => fetch(`${origin}/api/actions/panel-app.session.store`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', host: 'hub.example.test', origin: source },
    body: JSON.stringify({ module: AUTH, export: 'login', args: [{ email: fixture.users.find((u) => u.id === 'u2')!.email, password: 'password' }] }),
  })
  expect((await send('https://hub.example.test')).status).toBe(200)
  expect((await send('https://foreign.example.test')).status).toBe(403)
})

test('active validators receive the queue size without the private requests behind it', async () => {
  fixture.validationRequests.push({ ...fixture.validationRequests[0], id: 'queued-private', memberId: 'u3', status: 'queued', validatorId: null, assignedAt: null })
  fixture.users.find((u) => u.id === 'u9')!.published = true
  saveFixture()
  const validator = await state(await login('u9'))
  expect(validator.validationQueueSize).toBe(1)
  expect(validator.validationRequests.map((r) => r.id)).toEqual(['vr1'])
  expect((await state()).validationQueueSize).toBeUndefined()
  expect((await state()).validators.some((v) => v.userId === 'u9')).toBe(true)

  const now = new Date().toISOString()
  fixture.validators.find((v) => v.userId === 'u9')!.exit = { reason: 'Sem disponibilidade neste momento.', requestedAt: now, decidedAt: now, decidedBy: 'u1' }
  saveFixture()
  const former = await state(await login('u9'))
  expect(former.validationQueueSize).toBeUndefined()
  expect(former.validators.find((v) => v.userId === 'u9')?.exit?.decidedAt).toBe(now)
  const visitor = await state()
  expect(visitor.validators.some((v) => v.userId === 'u9')).toBe(false)
  expect(visitor.validations.find((v) => v.id === fixture.validations[0].id)?.validator).toEqual(fixture.validations[0].validator)
})

test('onboarding cannot modify a different account or complete missing mandatory steps', async () => {
  const answer = { objective: 'learn', areas: ['back-end'], startingPoint: 'junior', languages: ['Go'] }
  expect((await call(AUTH, 'answerOnboardingStep', ['u2', 'objective', answer])).status).toBe(401)
  const cookie = await login('u1')
  expect((await call(AUTH, 'answerOnboardingStep', ['u2', 'objective', answer], cookie)).status).toBe(403)
  Object.assign(fixture.users.find((u) => u.id === 'u2')!, { objective: null, areas: [], startingPoint: null, onboardedAt: null })
  saveFixture()
  const member = await login('u2')
  expect((await call(AUTH, 'answerOnboardingStep', ['u2', 'languages', answer], member)).status).toBe(422)
  expect((await state(member)).users.find((u) => u.id === 'u2')!.onboardedAt).toBeNull()
})

test('browser-supplied social identities cannot authenticate accounts outside debug', async () => {
  const user = fixture.users.find((u) => u.id === 'u2')!
  for (const provider of ['github', 'google', 'discord']) {
    const response = await call(AUTH, 'socialLogin', [provider, { name: user.name, email: user.email, emailVerified: true, handle: user.username }])
    expect(response.status).toBe(403)
    expect(response.headers.get('set-cookie')).toBeNull()
  }
})

test('an accepted request past its deadline goes back to the queue instead of being recorded', async () => {
  const assessment = fixture.validations[0]
  const request = fixture.validationRequests.find((r) => r.id === assessment.requestId)!
  fixture.validations = fixture.validations.filter((v) => v.id !== assessment.id)
  fixture.contestations = []
  request.status = 'assigned'
  request.validatorId = assessment.validatorId
  request.assignedAt = new Date(Date.now() - 8 * 86_400_000).toISOString()
  saveFixture()
  const cookie = await login(assessment.validatorId)
  const draft = {
    context: 'Changed context with enough characters', contribution: 'Changed contribution with enough characters',
    strengths: [{ text: 'Strength', evidenceRef: '#1' }],
    improvements: [{ text: 'Improvement', evidenceRef: '#1', suggestion: 'Suggestion' }],
    conflictDeclared: false, conflictDescription: '', insufficientEvidence: false,
  }
  const response = await call(QUEUE, 'recordValidation', [assessment.validatorId, request.id, draft], cookie)
  expect(response.status).toBe(422)
  const admin = await login('u1', true)
  const after = (await state(admin)).validationRequests.find((r) => r.id === request.id)!
  expect(after.validatorId).not.toBe(assessment.validatorId)
  expect(after.declines?.some((d) => d.validatorId === assessment.validatorId && d.reason === 'expired')).toBe(true)
  expect((await state(admin)).validations.some((v) => v.requestId === request.id)).toBe(false)
})

test('member and captain read their own squad operations; an outsider cannot read or change them', async () => {
  const application = fixture.applications[0]
  const project = fixture.projects.find((p) => p.id === application.projectId)!
  const squad = fixture.squads.find((s) => s.id === project.squadId)!
  squad.captainId = 'u6'
  fixture.memberships = fixture.memberships.filter((m) => m.userId !== 'u3')
  saveFixture()
  const captain = await login('u6')
  const outsider = await login('u3')
  const applicant = await login(application.userId)
  expect((await state(captain)).applications.some((a) => a.id === application.id)).toBe(true)
  expect((await state(applicant)).applications.some((a) => a.id === application.id)).toBe(true)
  const external = await state(outsider)
  expect(external.applications.filter((a) => a.userId !== 'u3')).toEqual([])
  expect(external.boardItems).toEqual([])
  expect(external.deliveries.every((d) => d.status === 'accepted' && d.context === '')).toBe(true)
  const feedback = 'Boa organização dos testes. Para a próxima, documente os casos de erro.'
  expect((await call('modules/panel-app/features/squads/squads/applications/actions', 'declineApplication', ['u3', application.id, { feedback }], outsider)).status).toBe(422)
  expect((await call('modules/panel-app/features/squads/squads/applications/actions', 'declineApplication', ['u6', application.id, { feedback }], captain)).status).toBe(200)
  expect((await state(applicant)).applications.find((a) => a.id === application.id)!.decision?.feedback).toBe(feedback)
})

test('captain acceptance becomes a private validation, then a member-published record that survives API restart', async () => {
  const delivery = fixture.deliveries.find((d) => d.id === 'd1')!
  delivery.status = 'pending'
  delivery.decidedBy = null
  delivery.decidedAt = null
  delivery.decisions = []
  fixture.squads.find((s) => s.id === 's1')!.captainId = 'u6'
  fixture.validationRequests = []
  fixture.validations = []
  fixture.contestations = []
  fixture.validators = fixture.validators.filter((v) => v.userId === 'u9')
  fixture.memberships = fixture.memberships.filter((m) => m.userId !== 'u9' && m.userId !== 'u3')
  saveFixture()
  const captain = await login('u6')
  const member = await login('u2')
  const outsider = await login('u3')
  const validator = await login('u9')
  const deliveries = 'modules/panel-app/features/squads/squads/deliveries/actions'
  const requests = 'modules/panel-app/features/validation/requests/actions'
  const publications = 'modules/panel-app/features/validation/validations/actions'
  const decision = { credits: [{ userId: 'u2', part: 'Implementou o cálculo e os testes de CEP inválido.' }] }
  expect((await call(deliveries, 'acceptDelivery', ['u3', delivery.id, decision], outsider)).status).toBe(422)
  expect((await call(deliveries, 'acceptDelivery', ['u6', delivery.id, decision], captain)).status).toBe(200)
  const brief: ValidationRequestBrief = {
    contributionKinds: ['logic', 'tests'], contribution: 'Implementei o cálculo de frete e os testes de CEP inválido.',
    area: 'back-end', topics: ['Regras de negócio', 'Testes'],
    question: 'O tratamento de CEP inválido cobre os casos de borda? Que cenários de teste faltam?',
    reference: 'PR #34, função calcularFrete e testes de CEP.',
  }
  const requestResponse = await call(requests, 'requestValidation', ['u2', { deliveryIds: [delivery.id], brief }], member)
  expect(requestResponse.status).toBe(200)
  const requestId = (await requestResponse.json()).output.id as string
  expect((await state(validator)).validationRequests.find((r) => r.id === requestId)).toMatchObject({ status: 'offered', brief })
  expect((await state(outsider)).validationRequests.some((r) => r.id === requestId)).toBe(false)
  expect((await call(QUEUE, 'acceptValidationRequest', ['u9', requestId], validator)).status).toBe(200)
  expect((await state(validator)).validationRequests.find((r) => r.id === requestId)?.status).toBe('assigned')
  const draft = {
    context: 'A implementação trata o cálculo do frete e a resposta em caso de falha.',
    contribution: 'A pessoa criou os testes de regressão e isolou a integração com os Correios.',
    answer: 'O CEP malformado está coberto. Falta simular CEP inexistente e timeout do serviço, com mensagens diferentes para cada caso.',
    strengths: [{ text: 'Casos de erro cobertos com dados independentes.', evidenceRef: 'loja-checkout#34' }],
    improvements: [{ text: 'A montagem dos dados de teste pode ser reduzida.', evidenceRef: 'loja-checkout#34', suggestion: 'Extrair um dataset reutilizável.' }],
    conflictDeclared: false, conflictDescription: '', insufficientEvidence: false,
  }
  expect((await call(QUEUE, 'recordValidation', ['u9', requestId, draft], validator)).status).toBe(200)
  const assessment = (await state(validator)).validations.find((v) => v.requestId === requestId)!
  expect(assessment.status).toBe('recorded')
  expect((await state(member)).validations.find((v) => v.id === assessment.id)?.published).toBe(false)
  expect((await state()).validations).toEqual([])
  expect((await call(publications, 'markValidationRead', ['u2', assessment.id], member)).status).toBe(200)
  expect((await call(publications, 'setValidationPublished', ['u2', assessment.id, true], member)).status).toBe(200)
  expect((await state()).validations.find((v) => v.id === assessment.id)?.contribution).toBe(draft.contribution)
  const publicDelivery = (await state()).deliveries.find((d) => d.id === delivery.id)!
  expect(publicDelivery).toMatchObject({ context: '', decisions: [] })
  expect((await state(member)).deliveries.find((d) => d.id === delivery.id)?.decisions).toHaveLength(1)
  servers[0].kill()
  await servers[0].exited
  origin = await startApi(apiDirectory, false)
  expect((await state(member)).session?.userId).toBe('u2')
  expect((await state(member)).validationRequests.find((r) => r.id === requestId)?.brief).toEqual(brief)
  expect((await state()).validationRequests.some((r) => r.id === requestId)).toBe(false)
  expect((await state()).validations.find((v) => v.id === assessment.id)?.competency).toBe('Back-end: Regras de negócio, Testes')
  expect((await state()).validations.find((v) => v.id === assessment.id)?.status).toBe('recorded')
  expect((await state()).validations.find((v) => v.id === assessment.id)?.answer).toBe(draft.answer)
  const events = connection.all<{ event: string }>('SELECT event FROM analytics_events').map((e) => e.event)
  expect(events).toContain('delivery_accepted')
  expect(events).toContain('validation_requested')
  expect(events).toContain('validation_assigned')
  expect(events).toContain('validation_recorded')
  expect(events).toContain('validation_published')
})

test('upgrades an existing database without losing accounts or sessions', async () => {
  const cookie = await login('u2')
  const directory = mkdtempSync(`${resolve('.amp/in/orb-backup')}/api-upgrade-`)
  const path = `${directory}/hub.sqlite`
  connection.sql.query('VACUUM INTO $path').run({ path })
  const old = new Database(path)
  for (const table of ['github_repositories', 'squad_delivery_decisions', 'board_item_pull_request_reviewers', 'profile_revisions']) old.run(`DROP TABLE ${table}`)
  // Before the bio became the profile's single "Sobre", the longer text lived in member_profiles.readme.
  old.run('ALTER TABLE member_profiles ADD COLUMN readme TEXT')
  old.run("UPDATE member_profiles SET readme = 'Texto Sobre antigo' WHERE user_id = 'u2'")
  old.close()
  const upgraded = await startApi(directory, false, path)
  const response = await fetch(`${upgraded}/api/state`, { headers: { cookie } })
  expect(response.status).toBe(200)
  const view = await response.json() as MockDb
  expect(view.session?.userId).toBe('u2')
  expect(view.users.find((u) => u.id === 'u2')?.email).toBe('ana@he4rt.dev')
  expect(view.users.find((u) => u.id === 'u2')?.bio).toBe('Texto Sobre antigo')
  expect(view.githubSync.repositories).toEqual([])
})

test('authentication requests a private mail link and only its single-use token verifies the address over HTTP', async () => {
  fixture.users.find((u) => u.id === 'u2')!.emailVerifiedAt = null
  saveFixture()
  const member = await login('u2')
  const admin = await login('u1', true)
  const reminders = 'modules/panel-app/features/community/feed/reminders/actions'
  expect((await call(reminders, 'verifyEmail', ['u2'], member)).status).toBe(404)
  expect((await call(reminders, 'sendEmailVerification', ['u2'], member)).status).toBe(404)
  expect((await call(AUTH, 'sendEmailVerification', ['u2'], member)).status).toBe(200)
  expect((await state(member)).users.find((u) => u.id === 'u2')?.emailVerifiedAt).toBeNull()
  expect((await fetch(`${origin}/api/debug/mail`, { headers: { cookie: admin } })).status).toBe(404)
  expect((await fetch(`${debugOrigin}/api/debug/mail`)).status).toBe(401)
  const mailbox = await fetch(`${debugOrigin}/api/debug/mail`, { headers: { cookie: admin } })
  expect(mailbox.status).toBe(200)
  const messages = (await mailbox.json()).messages as { body: string; purpose: string }[]
  const token = messages.find((message) => message.purpose === 'email-verification')!.body.match(/token=([A-Za-z0-9_-]{43})/)![1]
  expect(JSON.stringify(await state(member))).not.toContain(token)
  expect((await fetch(`${origin}/api/auth/email/verify?token=${token}`)).status).toBe(200)
  expect((await state(member)).users.find((u) => u.id === 'u2')?.emailVerifiedAt).toBeNull()
  const confirm = () => fetch(`${origin}/api/auth/email/verify`, { method: 'POST', body: new URLSearchParams({ token }) })
  expect((await confirm()).status).toBe(200)
  expect((await state(member)).users.find((u) => u.id === 'u2')?.emailVerifiedAt).toBeTruthy()
  expect((await confirm()).status).toBe(422)
})

test('two concurrent acceptances reserve only one last seat without exposing candidates publicly', async () => {
  const project = fixture.projects.find((p) => p.id === 'p1')!
  project.seats = 2
  fixture.squads.find((s) => s.id === project.squadId)!.captainId = 'u6'
  fixture.memberships = fixture.memberships.filter((m) => m.projectId !== project.id || m.userId === 'u6')
  fixture.applications = ['u2', 'u3'].map((userId) => ({ id: `last-${userId}`, userId, projectId: project.id, answers: [], roleId: null, evidence: [], status: 'pending', decision: null, githubInvite: 'not-needed', createdAt: new Date().toISOString() }))
  saveFixture()
  const captain = await login('u6')
  const responses = await Promise.all(['last-u2', 'last-u3'].map((id) => call('modules/panel-app/features/squads/squads/applications/actions', 'acceptApplication', ['u6', id, { feedback: 'Atende aos critérios de back-end e tem testes no PR de entrada.' }], captain)))
  expect(responses.map((r) => r.status).sort()).toEqual([200, 422])
  const view = await state()
  expect(view.applications).toEqual([])
  expect(view.projects.find((p) => p.id === project.id)!.reservedSeats).toBe(1)
})

test('debug keeps impersonation and safe table inspection without exposing tables to visitors', async () => {
  expect((await fetch(`${debugOrigin}/api/tables/users`)).status).toBe(401)
  const member = await login('u2')
  expect((await fetch(`${debugOrigin}/api/tables/users`, { headers: { cookie: member } })).status).toBe(401)
  const admin = await login('u1', true)
  const tables = await fetch(`${debugOrigin}/api/tables/users`, { headers: { cookie: admin } })
  expect(tables.status).toBe(200)
  expect((await tables.json()).rows.every((u: { password: string | null }) => !u.password || u.password === '••••')).toBe(true)
  const response = await fetch(`${debugOrigin}/api/debug/state`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ set: { session: { userId: 'u2' } }, arrays: {} }),
  })
  expect(response.status).toBe(200)
  const cookie = response.headers.get('set-cookie')!.split(';')[0]
  expect((await state(cookie)).session?.userId).toBe('u2')
  const hiddenUser = (await state(cookie)).users.find((u) => u.id === 'u3')!
  const update = await fetch(`${debugOrigin}/api/debug/state`, {
    method: 'POST', headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify({ set: {}, arrays: { users: { keys: ['u3'], upserts: [{ ...hiddenUser, published: true }], deletes: [] } } }),
  })
  expect(update.status).toBe(200)
  const restored = (await state(admin)).users.find((u) => u.id === 'u3')!
  expect(restored).toMatchObject({ email: fixture.users.find((u) => u.id === 'u3')!.email, published: true, startingPoint: fixture.users.find((u) => u.id === 'u3')!.startingPoint })
  expect((await state()).passwordResets).toEqual([])
})

test('a staff removal reaches only its author, with the reason and without who removed it', async () => {
  const MODERATION = 'modules/panel-admin/features/community/moderation/actions'
  const reason = 'Expõe dados pessoais de um cliente. Publique de novo sem nomes e contatos.'
  const author = await login('u2')
  expect((await call(MODERATION, 'removePost', ['u2', 'p6', reason], author)).status).toBe(401)
  const admin = await login('u1', true)
  expect((await call(MODERATION, 'removePost', ['u1', 'p6', 'Spam.'], admin)).status).not.toBe(200)
  expect((await call(MODERATION, 'removeComment', ['u1', 'fc1', reason], admin)).status).toBe(200)
  expect((await call(MODERATION, 'removePost', ['u1', 'p6', reason], admin)).status).toBe(200)

  const mine = await state(author)
  expect(mine.feedPosts.find((p) => p.id === 'p6')!.removal).toMatchObject({ reason, removedBy: '' })
  const commenter = await state(await login('u3'))
  expect(commenter.feedPosts.some((p) => p.id === 'p6')).toBe(false)
  expect(commenter.feedComments.some((c) => c.id === 'fc1')).toBe(false)
  expect((await state(admin)).feedPosts.find((p) => p.id === 'p6')!.removal!.removedBy).toBe('u1')
})

test('mural publication, edits and reactions persist with a public/member/staff access boundary', async () => {
  const MURAL = 'modules/panel-app/features/community/mural/actions'
  const MURAL_CARD = 'modules/panel-app/actions'
  const staff = await login('u1')
  const member = await login('u2')
  const seededEvent = fixture.muralPosts.find((p) => p.kind === 'event')!
  // Canonicalizing an ISO timestamp must not turn a title edit into a schedule change.
  expect((await call(MURAL, 'updateMuralPost', ['u1', seededEvent.id, { ...seededEvent, title: 'Título revisado' }, null], staff)).status).toBe(200)
  const content: MuralPostContent = { ...fixture.muralPosts.find((p) => p.kind === 'event')!, title: 'Encontro de exemplo',
    startsAt: new Date(Date.now() + 172_800_000).toISOString(),
    place: { mode: 'in-person', venue: 'Local reservado', address: 'Endereço reservado', city: 'São Paulo', uf: 'SP' },
  }
  expect((await call(MURAL, 'storeMuralPost', ['u1', content, { mode: 'now' }])).status).toBe(401)
  expect((await call(MURAL, 'storeMuralPost', ['u2', content, { mode: 'now' }], member)).status).toBe(422)
  expect((await call(MURAL, 'storeMuralPost', ['u1', content, { mode: 'now' }], member)).status).toBe(403)
  const draft = await call(MURAL, 'storeMuralPost', ['u1', content, { mode: 'draft' }], staff)
  expect(draft.status).toBe(200)
  const { output: { id } } = await draft.json() as { output: { id: string } }
  expect((await state()).muralPosts.some((p) => p.id === id)).toBe(false)
  expect((await state(member)).muralPosts.some((p) => p.id === id)).toBe(false)
  const scheduled = await call(MURAL, 'publishMuralPost', ['u1', id, { mode: 'schedule', publishAt: new Date(Date.now() + 3600_000).toISOString() }], staff)
  expect(scheduled.status).toBe(200)
  expect((await state()).muralPosts.some((p) => p.id === id)).toBe(false)
  expect((await call(MURAL, 'publishMuralPost', ['u1', id, { mode: 'now' }], staff)).status).toBe(200)
  const publicPost = (await state()).muralPosts.find((p) => p.id === id)!
  expect(publicPost).toMatchObject({ title: content.title, createdBy: '', publishedBy: '', revisions: [], place: { city: 'São Paulo', address: '', venue: '' } })
  expect((await state(member)).muralPosts.find((p) => p.id === id)?.place).toEqual(content.place)
  const edited = { ...content, startsAt: new Date(Date.now() + 259_200_000).toISOString(), body: 'Texto revisado.' }
  expect((await call(MURAL, 'updateMuralPost', ['u1', id, edited, null], staff)).status).toBe(422)
  expect((await call(MURAL, 'updateMuralPost', ['u1', id, edited, true], staff)).status).toBe(200)
  const audit = (await state(staff)).muralPosts.find((p) => p.id === id)!
  expect(audit.revisions).toMatchObject([{ editedBy: 'u1', content: { body: content.body }, notifiedMembers: true }])
  expect(audit.editedAt).not.toBeNull()
  expect((await state()).muralPosts.find((p) => p.id === id)?.revisions).toEqual([])
  for (const reaction of ['hype', 'achievement']) expect((await call(MURAL_CARD, 'toggleMuralReaction', ['u2', id, reaction], member)).status).toBe(200)
  expect((await state(member)).muralPosts.find((p) => p.id === id)?.reactions.map((r) => r.type)).toEqual(['hype', 'achievement'])
  expect((await state()).muralPosts.find((p) => p.id === id)?.reactions.every((r) => r.userId === '')).toBe(true)
  expect((await call(MURAL_CARD, 'toggleMuralReaction', ['u2', id, 'hype'], member)).status).toBe(200)
  expect((await state(member)).muralPosts.find((p) => p.id === id)?.reactions.map((r) => r.type)).toEqual(['achievement'])
  expect((await call(MURAL_CARD, 'unpublishMuralPost', ['u1', id], staff)).status).toBe(200)
  expect((await state()).muralPosts.some((p) => p.id === id)).toBe(false)
  expect((await state(staff)).muralPosts.find((p) => p.id === id)?.unpublishedBy).toBe('u1')
})

const SETTINGS = 'modules/panel-app/features/account/settings/actions'

test('changing the password asks for the current one, ends the other sessions and keeps the one that changed it', async () => {
  const here = await login('u2')
  const elsewhere = await login('u2')
  const change = (args: object) => call(SETTINGS, 'updatePassword', ['u2', args], here)
  const wrong = await change({ currentPassword: 'errada', password: 'nova-senha-123', confirmation: 'nova-senha-123' })
  expect(wrong.status).toBe(422)
  expect(await wrong.json()).toMatchObject({ message: 'A senha atual está incorreta.', field: 'currentPassword' })
  expect((await change({ currentPassword: 'password', password: 'curta', confirmation: 'curta' })).status).toBe(422)
  expect((await change({ currentPassword: 'password', password: 'nova-senha-123', confirmation: 'outra-senha-123' })).status).toBe(422)
  // Nothing changed and nobody was signed out by the refusals.
  expect((await state(elsewhere)).session).not.toBeNull()
  const ok = await change({ currentPassword: 'password', password: 'nova-senha-123', confirmation: 'nova-senha-123' })
  expect(ok.status).toBe(200)
  expect(JSON.stringify(await ok.json())).not.toContain('$2')
  expect((await state(here)).session).toEqual({ userId: 'u2' })
  expect((await state(elsewhere)).session).toBeNull()
  const email = fixture.users.find((u) => u.id === 'u2')!.email
  expect((await call(AUTH, 'login', [{ email, password: 'password' }])).status).toBe(422)
  expect((await call(AUTH, 'login', [{ email, password: 'nova-senha-123' }])).status).toBe(200)
  expect((await state(here)).users.find((u) => u.id === 'u2')!.hasPassword).toBe(true)
})

test('an account with only a social login creates a password without a current one, and cannot "change" one it does not have', async () => {
  // Bianca (u12) came from Google: no password in the database, so no password login to open her session.
  connection.sql.run("INSERT INTO sessions (id, guard, user_id, created_at, last_activity_at) VALUES ('social-session', 'web', 'u12', datetime('now'), datetime('now'))")
  connection.sql.run("INSERT INTO sessions (id, guard, user_id, created_at, last_activity_at) VALUES ('other-session', 'web', 'u12', datetime('now'), datetime('now'))")
  const cookie = 'hub_session=social-session'
  const view = await state(cookie)
  expect(view.users.find((u) => u.id === 'u12')!.hasPassword).toBe(false)
  expect((await call(SETTINGS, 'updatePassword', ['u12', { currentPassword: '', password: 'senha-nova-123', confirmation: 'senha-nova-123' }], cookie)).status).toBe(422)
  expect((await call(SETTINGS, 'createPassword', ['u12', { password: 'curta', confirmation: 'curta' }], cookie)).status).toBe(422)
  expect((await call(SETTINGS, 'createPassword', ['u12', { password: 'senha-nova-123', confirmation: 'senha-nova-123' }], cookie)).status).toBe(200)
  expect((await state(cookie)).users.find((u) => u.id === 'u12')!.hasPassword).toBe(true)
  expect((await state('hub_session=other-session')).session).toBeNull()
  const email = fixture.users.find((u) => u.id === 'u12')!.email
  expect((await call(AUTH, 'login', [{ email, password: 'senha-nova-123' }])).status).toBe(200)
  expect((await call(SETTINGS, 'createPassword', ['u12', { password: 'outra-senha-123', confirmation: 'outra-senha-123' }], cookie)).status).toBe(422)
  // Only the owner acts on a password.
  expect((await call(SETTINGS, 'createPassword', ['u2', { password: 'senha-nova-123', confirmation: 'senha-nova-123' }], cookie)).status).toBe(403)
})

const ADMIN_AUTH = 'modules/panel-admin/features/auth/actions'
const attempt = async (module: string, email: string, password: string) => {
  const response = await call(module, 'login', [{ email, password }])
  return { status: response.status, message: ((await response.json()) as { message?: string }).message }
}

test('five wrong passwords for an e-mail make it wait 15 minutes, with the same answer whether or not the e-mail has an account', async () => {
  const wait = 'Muitas tentativas. Tente de novo em 15 minutos.'
  for (const email of [fixture.users.find((u) => u.id === 'u2')!.email, 'ninguem@he4rt.dev']) {
    for (let i = 1; i <= 4; i++) expect(await attempt(AUTH, email, 'errada')).toEqual({ status: 422, message: 'E-mail ou senha inválidos.' })
    expect(await attempt(AUTH, email, 'errada')).toEqual({ status: 422, message: wait })
  }
  // The wait holds even for the right password, and it is the API's table that holds it, not the browser.
  const email = fixture.users.find((u) => u.id === 'u2')!.email
  expect(await attempt(AUTH, email, 'password')).toEqual({ status: 422, message: wait })
  expect(await attempt(AUTH, email.toUpperCase(), 'password')).toEqual({ status: 422, message: wait })
  expect(connection.all('SELECT guard, attempts FROM login_attempts ORDER BY email')).toEqual([
    { guard: 'web', attempts: 5 }, { guard: 'web', attempts: 5 },
  ])
  // Another e-mail is not affected.
  expect((await attempt(AUTH, fixture.users.find((u) => u.id === 'u3')!.email, 'password')).status).toBe(200)
  // The wait ends: the e-mail logs in, and the count starts from zero.
  connection.sql.query("UPDATE login_attempts SET locked_until = datetime('now', '-1 minute') WHERE email = $email").run({ email })
  expect((await attempt(AUTH, email, 'password')).status).toBe(200)
  expect(connection.all('SELECT * FROM login_attempts WHERE email = $email', { email })).toEqual([])
  const minutes = connection.first<{ locked_until: string }>("SELECT locked_until FROM login_attempts WHERE email = 'ninguem@he4rt.dev'")!.locked_until
  expect(Date.parse(minutes) - Date.now()).toBeGreaterThan(14 * 60_000)
  expect(Date.parse(minutes) - Date.now()).toBeLessThanOrEqual(15 * 60_000)
})

test('a correct login zeroes the count, and the admin entry counts apart from the member entry', async () => {
  const ana = fixture.users.find((u) => u.id === 'u2')!.email
  for (let i = 0; i < 4; i++) await attempt(AUTH, ana, 'errada')
  expect((await attempt(AUTH, ana, 'password')).status).toBe(200)
  for (let i = 0; i < 4; i++) expect((await attempt(AUTH, ana, 'errada')).message).toBe('E-mail ou senha inválidos.')
  // Five wrong passwords at /admin/login for the same address do not close /app/login, and the other way around.
  const daniel = fixture.users.find((u) => u.id === 'u1')!.email
  for (let i = 0; i < 4; i++) await attempt(ADMIN_AUTH, daniel, 'errada')
  expect((await attempt(ADMIN_AUTH, daniel, 'errada')).message).toBe('Muitas tentativas. Tente de novo em 15 minutos.')
  expect((await attempt(ADMIN_AUTH, daniel, 'password')).message).toBe('Muitas tentativas. Tente de novo em 15 minutos.')
  expect((await attempt(AUTH, daniel, 'password')).status).toBe(200)
  // A member's right password on the admin entry is not a wrong password: it does not count.
  for (let i = 0; i < 6; i++) expect((await attempt(ADMIN_AUTH, ana, 'password')).message).toBe('Esta entrada é só da administração. Membros entram pelo Hub.')
  expect(connection.all<{ guard: string }>('SELECT guard FROM login_attempts ORDER BY guard, email').map((r) => r.guard)).toEqual(['admin', 'web'])
  expect((await state(await login('u3'))).events.some((e) => e.event === 'login_locked')).toBe(false)
  connection.sql.run("DELETE FROM login_attempts WHERE guard = 'admin'")
  expect((await state(await login('u1', true))).events.filter((e) => e.event === 'login_locked').map((e) => e.props)).toEqual([{ guard: 'admin' }])
})

const typed = (value: string) => ({ password: value })
const RIGHT = 'password'

test('the data download is the member\'s own, cut like the state: no hash, no staff-only notes, nobody else\'s data, and no receipt', async () => {
  const cookie = await login('u2')
  const response = await fetch(`${origin}/api/actions/contract`, {
    method: 'POST', headers: { 'content-type': 'application/json', cookie, 'idempotency-key': crypto.randomUUID() },
    body: JSON.stringify({ module: SETTINGS, export: 'exportMyData', args: ['u2'] }),
  })
  expect(response.status).toBe(200)
  const text = JSON.stringify(((await response.json()) as { output: unknown }).output)
  const data = JSON.parse(text)
  expect(data.account).toMatchObject({ id: 'u2', email: fixture.users.find((u) => u.id === 'u2')!.email, hasPassword: true })
  expect(data.profile.bio).toBe('Published biography')
  expect(data.trajectory.knowledge).toHaveLength(3)
  expect(data.validations.received).toHaveLength(1)
  expect(data.validations.contestations).toHaveLength(1)
  expect(text).not.toContain('$2')
  expect(text).not.toContain('Staff-only conflict')
  for (const other of fixture.users.filter((u) => u.id !== 'u2')) expect(text).not.toContain(other.email)
  expect(connection.all('SELECT 1 FROM action_receipts WHERE output LIKE \'%exportedAt%\'')).toHaveLength(0)
  // Only the owner downloads it.
  expect((await call(SETTINGS, 'exportMyData', ['u3'], cookie)).status).toBe(403)
  expect((await call(SETTINGS, 'exportMyData', ['u2'])).status).toBe(401)
})

test('deleting the account asks for the password, refuses a captain and an active validator, and says what to do first', async () => {
  // The shared fixture leaves s1 without a captain; Rafael (u6) is back as its captain here.
  const captainId = 'u6'
  fixture.squads = fixture.squads.map((s) => (s.id === 's1' ? { ...s, captainId } : s))
  saveFixture()
  const validatorId = fixture.validations[0].validatorId
  const cookie = await login('u2')
  const wrong = await call(SETTINGS, 'deleteAccount', ['u2', typed('errada')], cookie)
  expect(wrong.status).toBe(422)
  expect(await wrong.json()).toMatchObject({ message: 'A senha está incorreta.', field: 'password' })
  expect((await call(SETTINGS, 'deleteAccount', ['u2', {}], cookie)).status).toBe(422)
  expect((await state(cookie)).users.find((u) => u.id === 'u2')!.deletedAt).toBeNull()

  const captain = await call(SETTINGS, 'deleteAccount', [captainId, typed(RIGHT)], await login(captainId))
  expect(captain.status).toBe(422)
  expect(((await captain.json()) as { message: string }).message).toContain('capitão do squad')
  const validator = await call(SETTINGS, 'deleteAccount', [validatorId, typed(RIGHT)], await login(validatorId))
  expect(validator.status).toBe(422)
  expect(((await validator.json()) as { message: string }).message).toContain('validador')
  expect((await state(cookie)).users.filter((u) => u.deletedAt)).toHaveLength(0)
  // Another account's deletion is refused outright.
  expect((await call(SETTINGS, 'deleteAccount', ['u3', typed(RIGHT)], cookie)).status).toBe(403)
})

test('a deleted account is anonymized: sessions and private content leave, the log stays, validations lose the holder\'s name', async () => {
  const validation = fixture.validations[0]
  const validatorId = validation.validatorId
  // The validator left the team first, which is what the refusal asks for.
  fixture.validators = fixture.validators.map((v) => (v.userId === validatorId ? { ...v, exit: { reason: 'Saída', requestedAt: v.approvedAt, decidedBy: 'u1', decidedAt: v.approvedAt } } : v))
  fixture.validationRequests = fixture.validationRequests.map((r) => (r.validatorId === validatorId && ['offered', 'assigned'].includes(r.status) ? { ...r, status: 'queued', validatorId: null } : r))
  fixture.squads = fixture.squads.map((s) => (s.captainId === validatorId ? { ...s, captainId: null } : s))
  saveFixture()
  const logBefore = (await state(await login('u1', true))).squadLog.length
  const here = await login('u2')
  const elsewhere = await login('u2')
  const staff = await login('u1', true)
  const email = fixture.users.find((u) => u.id === 'u2')!.email

  const ok = await call(SETTINGS, 'deleteAccount', ['u2', typed(RIGHT)], here)
  expect(ok.status).toBe(200)
  expect(ok.headers.get('set-cookie')).toContain('hub_session=;')
  expect((await state(here)).session).toBeNull()
  expect((await state(elsewhere)).session).toBeNull()
  expect((await call(AUTH, 'login', [{ email, password: RIGHT }])).status).toBe(422)

  const after = await state(staff)
  const user = after.users.find((u) => u.id === 'u2')!
  expect(user).toMatchObject({ name: 'Um membro', bio: '', birthDate: '', objective: null, situation: null, published: false, hasPassword: false, linkedAccounts: [] })
  expect(user.deletedAt).not.toBeNull()
  expect(user.email).not.toBe(email)
  expect(after.profiles.some((p) => p.userId === 'u2')).toBe(false)
  expect(connection.all("SELECT 1 FROM users WHERE id = 'u2' AND password IS NOT NULL")).toHaveLength(0)
  expect(connection.all("SELECT 1 FROM sessions WHERE user_id = 'u2'")).toHaveLength(0)
  expect(JSON.stringify(after)).not.toContain('Published biography')
  // A published profile of the account is no longer public.
  expect((await state()).users.find((u) => u.id === 'u2')!.published).toBe(false)
  // What the terms keep: the squad log, and the validation, which stays without the holder's name.
  expect(after.squadLog.length).toBeGreaterThanOrEqual(logBefore)
  expect(after.validations.find((v) => v.id === validation.id)).toMatchObject({ memberId: 'u2', status: 'recorded' })
  expect(JSON.stringify(after.validations)).not.toContain(fixture.users.find((u) => u.id === 'u2')!.name)
  expect(after.events.some((e) => e.event === 'account_deleted' && e.props.userId === 'u2')).toBe(true)

  // The validator who deleted the account keeps the validations they recorded, as "Um membro".
  const gone = await call(SETTINGS, 'deleteAccount', [validatorId, typed(RIGHT)], await login(validatorId))
  expect(gone.status).toBe(200)
  const final = await state(await login('u1', true))
  expect(final.validations.find((v) => v.id === validation.id)!.validator.name).toBe('Um membro')
  expect(final.validations.find((v) => v.id === validation.id)!.validatorId).toBe(validatorId)
})

test('an account with only a social login confirms the deletion with its e-mail', async () => {
  connection.sql.run("INSERT INTO sessions (id, guard, user_id, created_at, last_activity_at) VALUES ('bianca', 'web', 'u12', datetime('now'), datetime('now'))")
  const cookie = 'hub_session=bianca'
  const email = fixture.users.find((u) => u.id === 'u12')!.email
  const wrong = await call(SETTINGS, 'deleteAccount', ['u12', { email: 'outro@example.com' }], cookie)
  expect(wrong.status).toBe(422)
  expect(await wrong.json()).toMatchObject({ field: 'email' })
  expect((await call(SETTINGS, 'deleteAccount', ['u12', typed(RIGHT)], cookie)).status).toBe(422)
  expect((await call(SETTINGS, 'deleteAccount', ['u12', { email: ` ${email.toUpperCase()} ` }], cookie)).status).toBe(200)
  expect((await state(cookie)).session).toBeNull()
})
