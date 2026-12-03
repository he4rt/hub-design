import { afterEach, beforeEach, expect, test } from 'bun:test'

// Run the public action handlers against an in-memory store only, never the API/database.
Object.assign(globalThis, { __HUB_SERVER__: true, window: { matchMedia: () => ({ matches: false }) } })
const { db, seedState } = await import('@/mocks/db')
const squads = await import('@/mocks/squads')
const { changeCaptain, createSquad, decideProjectExtension } = await import('@/modules/panel-admin/features/squads/squads/actions')
const { acceptCaptainInvitation, declineCaptainInvitation, updateSquadCrest } = await import('@/modules/panel-app/features/squads/squads/actions')
const members = await import('@/modules/panel-app/features/squads/squads/members/actions')
const { extendProject } = await import('@/modules/panel-app/features/squads/squads/projects/actions')
const { inviteAccepted } = await import('@/mocks/github')

const DAY = 24 * 60 * 60 * 1000
const past = (ms = 60_000) => new Date(Date.now() - ms).toISOString()
const open = (squadId: string, userId: string) => db.get().memberships.find((m) => m.squadId === squadId && m.userId === userId && m.leftAt === null)
const squad = (id: string) => db.get().squads.find((s) => s.id === id)!

// Seed: Rafael (u6) captains Loja Comunitária (s1, project p1) with Ana (u2) and Júlia (u7); Bot do Discord
// (s3) has no captain; Júlia (u7) is in s1 too; Daniel (u1) is the super admin and Marina (u8) the staff.
beforeEach(() => db.set(() => structuredClone(seedState)))
afterEach(() => db.reset())

test('captain allocation is an invitation: accepting takes over and closes the current squad; declining goes to Pedidos', async () => {
  const { invitationId } = await changeCaptain('u8', 's3', 'u2', '')
  expect(squad('s3').captainId).toBeNull()
  await expect(acceptCaptainInvitation('u7', invitationId)).rejects.toThrow('não está mais aberto')
  await acceptCaptainInvitation('u2', invitationId)
  expect(squad('s3')).toMatchObject({ captainId: 'u2' })
  expect(open('s1', 'u2')).toBeUndefined()
  expect(db.get().memberships.find((m) => m.id === 'm2')?.leftReason).toBe('Capitão de Bot do Discord')

  // Someone else declines: the allocation is back with the staff until a new invitation.
  db.set(() => structuredClone(seedState))
  const declined = await changeCaptain('u8', 's3', 'u7', '')
  await declineCaptainInvitation('u7', declined.invitationId)
  expect(squads.staffRequests(db.get()).find((r) => r.id === declined.invitationId)).toMatchObject({ kind: 'captain-allocation', status: 'pending' })
  await changeCaptain('u8', 's3', 'u2', '')
  expect(squads.staffRequests(db.get()).find((r) => r.id === declined.invitationId)?.status).toBe('resolved')
})

test('during the captain exit notice the staff picks a successor, who takes over on the exit day', async () => {
  // A sitting captain is replaced only by the super admin; during the notice any staff picks the successor.
  await expect(changeCaptain('u8', 's1', 'u2', 'Motivo qualquer da staff')).rejects.toThrow()
  const leavesAt = squads.dayOf(Date.now() + DAY)
  await members.announceCaptainExit('u6', 's1', leavesAt)
  const { invitationId } = await changeCaptain('u8', 's1', 'u2', '')
  await acceptCaptainInvitation('u2', invitationId)
  expect(db.get().captainInvitations.find((i) => i.id === invitationId)?.status).toBe('scheduled')
  expect(squad('s1').captainId).toBe('u6')

  const next = squads.settleCaptainExits(db.get(), Date.now() + DAY)!
  expect(next.squads.find((s) => s.id === 's1')).toMatchObject({ captainId: 'u2', status: 'active' })
  expect(next.memberships.find((m) => m.id === 'm1')?.leftAt).not.toBeNull()
  expect(next.captainInvitations.find((i) => i.id === invitationId)?.status).toBe('accepted')
})

test('without a successor, the subcaptain becomes captain on the exit day', () => {
  db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === 's1' ? { ...q, subcaptainId: 'u2', captainLeavesAt: squads.dayOf(Date.now()) } : q)) }))
  const next = squads.settleCaptainExits(db.get(), Date.now())!
  expect(next.squads.find((s) => s.id === 's1')).toMatchObject({ captainId: 'u2', subcaptainId: null })
})

test('subcaptain vote: sign-up, yes or no per candidate, elected at the end; nobody signed up means the captain invites', async () => {
  await expect(members.openSubcaptainVote('u2', 's1')).rejects.toThrow('Só o capitão')
  await members.openSubcaptainVote('u6', 's1')
  await expect(members.signUpForSubcaptain('u6', 's1')).rejects.toThrow('menos o capitão')
  await members.signUpForSubcaptain('u2', 's1')
  await expect(members.voteForSubcaptain('u7', 's1', 'u2', true)).rejects.toThrow('não está aberta')

  db.set((s) => ({ ...s, subcaptainVotes: s.subcaptainVotes.map((v) => ({ ...v, signupEndsAt: past() })) }))
  await expect(members.voteForSubcaptain('u2', 's1', 'u2', true)).rejects.toThrow('não vota em si')
  await members.voteForSubcaptain('u7', 's1', 'u2', true)
  await expect(members.voteForSubcaptain('u7', 's1', 'u2', false)).rejects.toThrow('já votou')

  db.set((s) => ({ ...s, subcaptainVotes: s.subcaptainVotes.map((v) => ({ ...v, votingEndsAt: past() })) }))
  const elected = squads.settleSubcaptainVotes(db.get(), Date.now())!
  expect(elected.squads.find((s) => s.id === 's1')?.subcaptainId).toBe('u2')
  expect(elected.subcaptainVotes[0]).toMatchObject({ status: 'closed', electedId: 'u2' })

  // Nobody signs up: the vote closes when the sign-up ends and the captain invites.
  db.set(() => structuredClone(seedState))
  await members.openSubcaptainVote('u6', 's1')
  db.set((s) => ({ ...s, subcaptainVotes: s.subcaptainVotes.map((v) => ({ ...v, signupEndsAt: past() })) }))
  db.set(() => squads.settleSubcaptainVotes(db.get(), Date.now())!)
  expect(squads.captainInvitesSubcaptain(db.get(), squad('s1'))).toBe(true)
  await members.inviteSubcaptain('u6', 's1', 'u7')
  await members.answerSubcaptainInvitation('u7', 's1', true)
  expect(squad('s1').subcaptainId).toBe('u7')
  await members.leaveSubcaptainRole('u7', 's1')
  expect(squad('s1').subcaptainId).toBeNull()
  expect(open('s1', 'u7')).toBeDefined()
})

test('the vote opens by itself when the captain did not open it within the rule days', () => {
  db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === 's1' ? { ...q, captainSince: past(15 * DAY) } : q)) }))
  const next = squads.settleSubcaptainVotes(db.get(), Date.now())!
  expect(next.subcaptainVotes).toMatchObject([{ squadId: 's1', status: 'open', openedBy: null }])
})

test('inactivity: notice at 10 days, "Vou continuar" restarts the count, the seat is free at 20 days', async () => {
  db.set((s) => ({ ...s, memberships: s.memberships.map((m) => (m.id === 'm3' ? { ...m, lastActiveAt: past() } : m)) }))
  const last = Date.parse(squads.lastActivity(db.get(), open('s1', 'u7')!)!)
  expect(squads.settleInactivity(db.get(), last + 9 * DAY)).toBeNull()

  // Day 10: the notice. Its date is set to now so the person answers in the test.
  const noticed = squads.settleInactivity(db.get(), last + 10 * DAY)!
  expect(noticed.memberships.find((m) => m.id === 'm3')?.inactivityNoticeAt).not.toBeNull()
  db.set((s) => ({ ...s, memberships: s.memberships.map((m) => (m.id === 'm3' ? { ...m, inactivityNoticeAt: new Date().toISOString() } : m)) }))
  expect(squads.hasInactivityNotice(db.get(), open('s1', 'u7'))).toBe(true)
  await members.confirmActivity('u7', 's1')
  expect(squads.hasInactivityNotice(db.get(), open('s1', 'u7'))).toBe(false)

  // Day 20 without anything: the seat is free and the history stays. The captain is never counted.
  const freed = squads.settleInactivity(db.get(), Date.now() + 20 * DAY)!
  expect(freed.memberships.find((m) => m.id === 'm3')).toMatchObject({ leftReason: squads.INACTIVITY_REASON })
  expect(freed.memberships.find((m) => m.id === 'm1')?.leftAt).toBeNull()
})

test('extensions: the captain extends alone twice, the third is a request the staff decides', async () => {
  const reason = 'O time precisa revisar o cupom com a loja.'
  const ends = squads.projectEndsAt(db.get(), db.get().projects.find((p) => p.id === 'p1')!)!
  await expect(extendProject('u2', 'p1', { weeks: 2, reason })).rejects.toThrow('Só o capitão')
  await expect(extendProject('u6', 'p1', { weeks: 2, reason: 'curto' })).rejects.toThrow('10 caracteres')
  // Seed: one extension already made by the captain. The second is still his.
  expect(await extendProject('u6', 'p1', { weeks: 2, reason })).toEqual({ pending: false })
  expect(Date.parse(squads.projectEndsAt(db.get(), db.get().projects.find((p) => p.id === 'p1')!)!) - Date.parse(ends)).toBe(14 * DAY)

  expect(await extendProject('u6', 'p1', { weeks: 3, reason })).toEqual({ pending: true })
  await expect(extendProject('u6', 'p1', { weeks: 1, reason })).rejects.toThrow('espera a staff')
  const request = squads.staffRequests(db.get()).find((r) => r.kind === 'project-extension' && r.status === 'pending')!
  await expect(decideProjectExtension('u8', request.id, { decision: 'refused', reason: '' })).rejects.toThrow('10 caracteres')
  await decideProjectExtension('u8', request.id, { decision: 'approved', reason: '' })
  expect(db.get().squadLog.filter((e) => e.kind === 'project-extended' && e.projectId === 'p1')).toHaveLength(2)
})

test('crest: required when the staff creates the squad, changed later by the captain only', async () => {
  const input = { name: 'Squad Novo', description: 'Um squad de teste para o brasão.', captainId: 'u7' }
  await expect(createSquad('u8', { ...input, crest: { shape: 'circle', symbol: 'x', color: 99 } })).rejects.toThrow('brasão')
  await createSquad('u8', { ...input, crest: { shape: 'banner', symbol: 'star', color: 2 } })
  expect(db.get().squads.at(-1)?.crest).toEqual({ shape: 'banner', symbol: 'star', color: 2 })

  await expect(updateSquadCrest('u2', 's1', { shape: 'shield', symbol: 'star', color: 1 })).rejects.toThrow('Só o capitão')
  await updateSquadCrest('u6', 's1', { shape: 'shield', symbol: 'star', color: 1 })
  expect(squad('s1').crest).toEqual({ shape: 'shield', symbol: 'star', color: 1 })
})

test('transfer: confirming the seat in another squad closes the current membership and frees that seat', async () => {
  const p1 = db.get().projects.find((p) => p.id === 'p1')!
  const before = squads.activeMemberships(db.get(), 'p1').length
  db.set((s) => ({
    ...s,
    projects: [...s.projects, { ...p1, id: 'p9', squadId: 's2', slug: 'outro', seats: 5 }],
    applications: [
      ...s.applications,
      { id: 'tr', projectId: 'p9', userId: 'u7', answers: [], roleId: null, evidence: [], decision: null, status: 'accepted', githubInvite: 'pending', createdAt: past(), invitedAt: past() },
    ],
  }))
  await inviteAccepted('tr')
  expect(open('s1', 'u7')).toBeUndefined()
  expect(db.get().memberships.find((m) => m.id === 'm3')?.leftReason).toBe('Transferência para Agenda He4rt')
  expect(open('s2', 'u7')).toBeDefined()
  expect(squads.activeMemberships(db.get(), 'p1')).toHaveLength(before - 1)
})
