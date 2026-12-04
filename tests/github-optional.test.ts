import { beforeEach, expect, test } from 'bun:test'

// Run the public action handlers against an in-memory store only, never the API/database.
Object.assign(globalThis, { __HUB_SERVER__: true, window: { matchMedia: () => ({ matches: false }) } })
const { db, makeUser, seedState } = await import('@/mocks/db')
const { GITHUB_REQUIRED } = await import('@/mocks/squads')
const { answerOnboardingStep, needsOnboarding } = await import('@/modules/panel-app/features/auth/actions')
const { applyToProject } = await import('@/modules/panel-app/features/squads/squads/applications/actions')
const { requestValidation } = await import('@/modules/panel-app/features/validation/requests/actions')
const { applyAsValidator } = await import('@/modules/panel-app/features/validation/validator-application/actions')

/** Gustavo (u11) with no GitHub: he enters the Hub, but nothing that needs the GitHub works for him. */
beforeEach(() =>
  db.set(() => {
    const s = structuredClone(seedState)
    return { ...s, users: s.users.map((u) => (u.id === 'u11' ? { ...u, linkedAccounts: u.linkedAccounts.filter((a) => a.provider !== 'github') } : u)) }
  }),
)

const refused = async (run: () => Promise<unknown>) => {
  try {
    await run()
  } catch (error) {
    return error instanceof Error ? error.message : String(error)
  }
  return null
}

test('the onboarding ends without the GitHub, and the app does not send the member back for it', async () => {
  const user = makeUser({ id: 'new', name: 'Nova Pessoa', email: 'nova@he4rt.dev', username: 'nova', birthDate: '2000-01-01' })
  db.set((s) => ({ ...s, users: [...s.users, user] }))
  const answers = { objective: 'learn' as const, areas: ['back-end' as const], startingPoint: 'junior' as const, languages: [] }
  await answerOnboardingStep('new', 'objective', answers)
  await answerOnboardingStep('new', 'areas', answers)
  await answerOnboardingStep('new', 'startingPoint', answers)
  expect(needsOnboarding(db.get().users.find((u) => u.id === 'new')!)).toBe(true)
  const { done } = await answerOnboardingStep('new', 'languages', answers, { skip: true })
  const after = db.get().users.find((u) => u.id === 'new')!
  expect(done).toBe(true)
  expect(after.linkedAccounts).toEqual([])
  expect(needsOnboarding(after)).toBe(false)
  // The old first question no longer exists.
  expect(await refused(() => answerOnboardingStep('new', 'github' as never, answers))).toBe('Responda às etapas anteriores antes de continuar.')
})

test('applying, asking for validation and applying to validate refuse without the GitHub, and say how to fix it', async () => {
  const project = seedState.projects[0]
  expect(await refused(() => applyToProject('u11', project.id, {}))).toBe(GITHUB_REQUIRED.squad)
  expect(await refused(() => requestValidation('u11', { deliveryIds: [], brief: {} as never }))).toBe(GITHUB_REQUIRED.validationRequest)
  const input = {
    primaryArea: 'back-end' as const, secondaryArea: null, mentoring: 'm'.repeat(250), communityContribution: 'c'.repeat(100),
    linkedinUrl: '', jobTitle: '', company: '', noEmployer: true, links: [], certifications: [], consent: true,
  }
  expect(await refused(() => applyAsValidator('u11', input))).toBe(GITHUB_REQUIRED.validator)
  // Each refusal is measured, with what asked for the GitHub.
  expect(db.get().events.filter((e) => e.event === 'github_required_refused').map((e) => e.props.action).toSorted()).toEqual([
    'squad_application', 'validation_request', 'validator_application',
  ])
})
