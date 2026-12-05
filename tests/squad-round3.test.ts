import { afterEach, beforeEach, expect, test } from 'bun:test'

// Run the public action handlers against an in-memory store only, never the API/database.
Object.assign(globalThis, { __HUB_SERVER__: true, window: { matchMedia: () => ({ matches: false }) } })
const { db, seedState } = await import('@/mocks/db')
const squads = await import('@/mocks/squads')
const { changeCaptain, createSquad, decideProjectExtension, inviteInterim, pauseProject, replyCaptainExit, resumeProject } = await import('@/modules/panel-admin/features/squads/squads/actions')
const { acceptCaptainInvitation, declineCaptainInvitation, updateSquadCrest } = await import('@/modules/panel-app/features/squads/squads/actions')
const members = await import('@/modules/panel-app/features/squads/squads/members/actions')
const { extendProject, requestProjectEnd } = await import('@/modules/panel-app/features/squads/squads/projects/actions')
const { activityRecorded, boardItemMoved, inviteAccepted } = await import('@/mocks/github')

const DAY = 24 * 60 * 60 * 1000
const past = (ms = 60_000) => new Date(Date.now() - ms).toISOString()
const open = (squadId: string, userId: string) => db.get().memberships.find((m) => m.squadId === squadId && m.userId === userId && m.leftAt === null)
const squad = (id: string) => db.get().squads.find((s) => s.id === id)!
/** The person's last activity in the project (join date and what GitHub recorded) was `days` ago. The board does not count. */
const idle = (membershipId: string, days: number) =>
  db.set((s) => {
    const m = s.memberships.find((x) => x.id === membershipId)!
    const at = past(days * DAY)
    return {
      ...s,
      memberships: s.memberships.map((x) => (x.id === m.id ? { ...x, lastActiveAt: at } : x)),
      projectActivities: s.projectActivities.map((x) => (x.projectId === m.projectId && x.userId === m.userId && x.at > at ? { ...x, at } : x)),
    }
  })

// Seed: Rafael (u6) captains Loja Comunitária (s1, project p1) with Ana (u2) and Júlia (u7); Bot do Discord
// (s3) has no captain; Júlia (u7) is in s1 too; Daniel (u1) is the super admin and Marina (u8) the staff.
beforeEach(() => db.set(() => structuredClone(seedState)))
afterEach(() => db.reset())

const FB = 'Liberei o lugar porque não tivemos notícia. Quando der, candidate-se de novo.'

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

test('the captain leaves at once with a reason for the staff; the subcaptain takes over on the spot and the squad hears who, never why', async () => {
  const reason = 'Mudei de emprego e não tenho mais tempo para conduzir o squad.'
  await expect(members.leaveCaptaincy('u2', 's1', { reason })).rejects.toThrow('Só o capitão')
  await expect(members.leaveCaptaincy('u6', 's1', { reason: '' })).rejects.toThrow('motivo')
  db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === 's1' ? { ...q, subcaptainId: 'u2' } : q)) }))
  await members.leaveCaptaincy('u6', 's1', { reason })
  expect(squad('s1')).toMatchObject({ captainId: 'u2', subcaptainId: null, status: 'active' })
  // The captain who left stays as a member; nobody waits.
  expect(open('s1', 'u6')).toBeUndefined()
  expect(db.get().captainExits[0]).toMatchObject({ captainId: 'u6', reason, successorId: 'u2', successorKind: 'subcaptain' })
  // The subcaptain became captain: another vote opens by itself.
  const voted = squads.settleSubcaptainVotes(db.get(), Date.now())!
  expect(voted.subcaptainVotes.some((v) => v.squadId === 's1' && v.status === 'open')).toBe(true)
  // The reason is in the exit only: not in the squad log nor in any notification, which the squad reads.
  expect(JSON.stringify(db.get().squadLog)).not.toContain('emprego')
  expect(JSON.stringify(db.get().notifications)).not.toContain('emprego')
  const told = db.get().notifications.filter((n) => n.type === 'squad-captain')
  expect(told.map((n) => n.notifiableId).sort()).toEqual(['u2', 'u7'])
  expect(told[0].data.title).toContain('Ana')
})

test('without a subcaptain the captain invites someone of the squad; no answer in the days of the rule sends it to the staff, who allocates a temporary captain', async () => {
  const reason = 'Mudei de emprego e não tenho mais tempo para conduzir o squad.'
  await expect(members.leaveCaptaincy('u6', 's1', { reason, inviteeId: 'u3' })).rejects.toThrow('Convide alguém do squad')
  await members.leaveCaptaincy('u6', 's1', { reason, inviteeId: 'u2' })
  expect(squad('s1').captainId).toBeNull()
  const invitation = db.get().captainInvitations.find((i) => i.squadId === 's1')!
  expect(invitation).toMatchObject({ userId: 'u2', invitedBy: 'u6', status: 'pending', kind: 'captain' })
  expect(Date.parse(invitation.expiresAt!) - Date.now()).toBeGreaterThan(1.9 * DAY)
  // The squad waits for a captain and the super admin covers deliveries meanwhile.
  expect(squads.isStalled(db.get(), 's1')).toBe(true)
  expect(squads.canManageSquad(db.get(), 's1', 'u1')).toBe(true)

  // Nobody answers: the step expires and the staff is told.
  db.set((s) => ({ ...s, captainInvitations: s.captainInvitations.map((i) => ({ ...i, expiresAt: past() })) }))
  await expect(acceptCaptainInvitation('u2', invitation.id)).rejects.toThrow('prazo')
  const settled = squads.settleSquadPeople(db.get(), Date.now())!
  expect(settled.captainInvitations.find((i) => i.id === invitation.id)?.status).toBe('expired')
  expect(settled.notifications.some((n) => n.type === 'squad-follow-up' && n.notifiableId === 'u8')).toBe(true)
  db.set(() => settled)
  expect(squads.followUpItems(db.get(), Date.now()).some((i) => i.squadId === 's1' && i.kind === 'exit-reply')).toBe(true)

  // The staff answers the captain (confirms and thanks) and allocates a temporary captain.
  await expect(replyCaptainExit('u2', db.get().captainExits[0].id, 'Obrigado por tudo pelo squad.')).rejects.toThrow('Só a staff')
  await replyCaptainExit('u8', db.get().captainExits[0].id, 'Recebemos a sua saída e agradecemos o cuidado com o time.')
  expect(db.get().notifications.some((n) => n.notifiableId === 'u6' && n.data.title.includes('respondeu à sua saída'))).toBe(true)
  const { invitationId } = await changeCaptain('u8', 's1', 'u2', '')
  await acceptCaptainInvitation('u2', invitationId)
  expect(squad('s1').captainId).toBe('u2')
  expect(db.get().captainExits[0]).toMatchObject({ successorId: 'u2', successorKind: 'staff' })
})

test('the invited member of the leaving captain accepts and takes over; declining sends the squad to the staff', async () => {
  const reason = 'Mudei de emprego e não tenho mais tempo para conduzir o squad.'
  await members.leaveCaptaincy('u6', 's1', { reason, inviteeId: 'u2' })
  const invitation = db.get().captainInvitations.find((i) => i.squadId === 's1')!
  await declineCaptainInvitation('u2', invitation.id)
  expect(db.get().notifications.some((n) => n.type === 'squad-follow-up' && n.notifiableId === 'u1')).toBe(true)
  expect(squad('s1').captainId).toBeNull()

  db.set(() => structuredClone(seedState))
  await members.leaveCaptaincy('u6', 's1', { reason, inviteeId: 'u2' })
  await acceptCaptainInvitation('u2', db.get().captainInvitations.find((i) => i.squadId === 's1')!.id)
  expect(squad('s1')).toMatchObject({ captainId: 'u2' })
  expect(db.get().captainExits[0]).toMatchObject({ successorId: 'u2', successorKind: 'invitee' })
})

test('a captain of another squad who accepts leaves the squad by the exit rule: reason to the staff, the subcaptain takes over there', async () => {
  // Rafael (u6) captains s1 with Ana as subcaptain; the staff invites him to captain the vacant Bot do Discord (s3).
  db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === 's1' ? { ...q, subcaptainId: 'u2' } : q)) }))
  const { invitationId } = await changeCaptain('u1', 's3', 'u6', 'Queremos você conduzindo o bot do Discord.')
  await acceptCaptainInvitation('u6', invitationId)
  expect(squad('s3').captainId).toBe('u6')
  expect(squad('s1').captainId).toBe('u2')
  expect(db.get().captainExits.find((e) => e.squadId === 's1')).toMatchObject({ captainId: 'u6', successorKind: 'subcaptain' })
  // No immediate "Transferência": the participation closes as a captain's exit.
  expect(db.get().memberships.find((m) => m.id === 'm1')?.leftReason).toBe(squads.CAPTAIN_EXIT_REASON)
})

test('the captain on leave: the subcaptain is the interim; without one the staff invites a free person; capitain of another squad cannot; the leave ends with a return', async () => {
  const reason = 'Vou viajar a trabalho e fico sem tempo por algumas semanas.'
  db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === 's1' ? { ...q, subcaptainId: 'u2' } : q)) }))
  await members.startCaptainLeave('u6', 's1', reason)
  expect(squad('s1').captainId).toBe('u2')
  expect(db.get().captainLeaves[0]).toMatchObject({ captainId: 'u6', interimId: 'u2', status: 'open' })
  // The captain who is away is not counted as inactive, and the leave is one at a time.
  await expect(members.startCaptainLeave('u2', 's1', reason)).rejects.toThrow()
  await members.returnFromCaptainLeave('u6', 's1')
  expect(squad('s1').captainId).toBe('u6')
  expect(db.get().captainLeaves[0]).toMatchObject({ status: 'ended', outcome: 'returned' })

  db.set(() => structuredClone(seedState))
  await members.startCaptainLeave('u6', 's1', reason)
  expect(squad('s1').captainId).toBeNull()
  // The staff invites an interim; a captain of another squad is refused, a person without a squad is accepted.
  await expect(inviteInterim('u8', 's1', 'u1')).rejects.toThrow()
  db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === 's3' ? { ...q, captainId: 'u5' } : q)) }))
  await expect(inviteInterim('u8', 's1', 'u5')).rejects.toThrow('outro squad')
  await inviteInterim('u8', 's1', 'u7')
  await acceptCaptainInvitation('u7', db.get().captainInvitations.find((i) => i.kind === 'interim')!.id)
  expect(squad('s1').captainId).toBe('u7')
  expect(db.get().captainLeaves[0].interimId).toBe('u7')
  // The interim does not ask to close the project by completion: waits for the captain.
  await expect(requestProjectEnd('u7', 'p1', { reason: 'Está tudo entregue e pronto.', criteriaMet: db.get().projects.find((p) => p.id === 'p1')!.acceptanceCriteria.map((c) => c.id), archiveRepository: false })).rejects.toThrow('interino espera o capitão')
})

test('nobody takes the project: the staff pauses it with a reason; it still is the squad project, blocks the captain who paused, and resuming tells the squad', async () => {
  const reason = 'Vou viajar a trabalho e fico sem tempo por algumas semanas.'
  await members.startCaptainLeave('u6', 's1', reason)
  await expect(pauseProject('u8', 'p1', 'Curto')).rejects.toThrow('10 caracteres')
  await pauseProject('u8', 'p1', 'Sem capitão nem interino: o projeto espera quem o conduza.')
  const project = db.get().projects.find((p) => p.id === 'p1')!
  expect(project).toMatchObject({ status: 'paused', pausedCaptainId: 'u6' })
  // Paused counts as the squad's one project.
  expect(squads.activeProject(db.get(), 's1')?.id).toBe('p1')
  expect(() => squads.projectBase(db.get(), 's1', { name: 'Outro projeto', goal: 'Um objetivo de ao menos vinte caracteres.', acceptanceCriteria: ['a'], stack: 'x', expectedLevel: ['junior'], repositoryMode: 'create', repository: 'he4rt/outro', durationWeeks: 4 } as never)).toThrow('já tem um projeto ativo')
  // The captain who paused cannot lead another project for the rule's days; the person is blocked, not punished.
  expect(squads.captainPauseBlocker(db.get(), 'u6', 's3', Date.now())).toContain('pausou')
  expect(squads.captainPauseBlocker(db.get(), 'u6', 's3', Date.now() + 15 * DAY)).toBeNull()
  await expect(changeCaptain('u1', 's3', 'u6', '')).rejects.toThrow('pausou')
  // The staff is reminded every 7 days and sees it in Acompanhamento while it stays paused.
  expect(squads.followUpItems(db.get(), Date.now()).some((i) => i.kind === 'paused' && i.strong)).toBe(true)
  const reminded = squads.settleSquadPeople(db.get(), Date.now() + 8 * DAY)!
  expect(reminded.notifications.filter((n) => n.notifiableId === 'u8' && n.data.title.includes('continua pausado'))).toHaveLength(1)
  db.set(() => reminded)
  expect(squads.settleSquadPeople(db.get(), Date.now() + 8 * DAY)).toBeNull()
  // Resuming needs a captain; the whole squad is notified.
  await expect(resumeProject('u8', 'p1')).rejects.toThrow('Aloque um capitão')
  const { invitationId } = await changeCaptain('u8', 's1', 'u2', 'Convite para conduzir o projeto que estava pausado.')
  await acceptCaptainInvitation('u2', invitationId)
  await resumeProject('u8', 'p1')
  expect(db.get().projects.find((p) => p.id === 'p1')?.status).toBe('active')
  expect(db.get().notifications.some((n) => n.notifiableId === 'u7' && n.data.title.includes('foi retomado'))).toBe(true)
})

test('a squad without a subcaptain is in the staff follow-up and the captain is told', () => {
  db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === 's1' ? { ...q, captainSince: past(8 * DAY) } : q)) }))
  expect(squads.followUpItems(db.get(), Date.now()).some((i) => i.kind === 'no-subcaptain' && i.squadId === 's1')).toBe(true)
  const next = squads.settleSquadPeople(db.get(), Date.now())!
  expect(next.notifications.some((n) => n.notifiableId === 'u6' && n.data.title.includes('sem subcapitão'))).toBe(true)
  // Told once: the same notice is not sent again.
  expect(squads.settleSquadPeople(next, Date.now())).toBeNull()
})

test('a project without a captain for 14 days goes to the follow-up, standing out', () => {
  db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === 's1' ? { ...q, captainId: null, captainlessSince: past(15 * DAY) } : q)) }))
  expect(squads.followUpItems(db.get(), Date.now()).find((i) => i.kind === 'no-captain')).toMatchObject({ squadId: 's1', strong: true })
  db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === 's1' ? { ...q, captainlessSince: past(3 * DAY) } : q)) }))
  expect(squads.followUpItems(db.get(), Date.now()).some((i) => i.kind === 'no-captain')).toBe(false)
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
  db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === 's1' ? { ...q, captainSince: past(8 * DAY) } : q)) }))
  expect(squads.settleSubcaptainVotes(db.get(), Date.now() - 2 * DAY)).toBeNull()
  const next = squads.settleSubcaptainVotes(db.get(), Date.now())!
  expect(next.subcaptainVotes).toMatchObject([{ squadId: 's1', status: 'open', openedBy: null }])
  // 3 days to sign up and 3 to vote.
  const vote = next.subcaptainVotes[0]
  expect(Date.parse(vote.signupEndsAt) - Date.parse(vote.openedAt)).toBe(3 * DAY)
  expect(Date.parse(vote.votingEndsAt) - Date.parse(vote.signupEndsAt)).toBe(3 * DAY)
})

test('when the subcaptain leaves the role another vote opens by itself, with no new wait', async () => {
  db.set((s) => ({ ...s, squads: s.squads.map((q) => (q.id === 's1' ? { ...q, subcaptainId: 'u2', captainSince: past(1 * DAY) } : q)) }))
  await members.leaveSubcaptainRole('u2', 's1')
  expect(squad('s1').subcaptainVacatedAt).not.toBeNull()
  const next = squads.settleSubcaptainVotes(db.get(), Date.now())!
  expect(next.subcaptainVotes).toMatchObject([{ squadId: 's1', status: 'open', openedBy: null }])
  expect(next.squads.find((q) => q.id === 's1')?.subcaptainVacatedAt).toBeNull()
})

test('inactivity: the Hub only tells the captain, who writes; the seat is never freed by itself', async () => {
  // Júlia (u7, m3) has done nothing for 8 days: only the captain is told (at 7), and nothing changes by itself.
  idle('m3', 8)
  expect(squads.needsInactivityMessage(db.get(), open('s1', 'u7'), Date.now() - 2 * DAY)).toBe(false)
  expect(squads.needsInactivityMessage(db.get(), open('s1', 'u7'), Date.now())).toBe(true)
  expect(squads.needsInactivityMessage(db.get(), open('s1', 'u6'), Date.now() + 30 * DAY)).toBe(false)
  expect(squads.awaitsInactivityAnswer(db.get(), open('s1', 'u7'))).toBe(false)
  expect('settleInactivity' in squads).toBe(false)

  // Only the captain writes, with at least 20 characters and moderated.
  await expect(members.sendInactivityMessage('u2', 'm3', 'Oi, Júlia! Está tudo bem com o projeto?')).rejects.toThrow('Só o capitão')
  await expect(members.sendInactivityMessage('u6', 'm3', 'Oi, Júlia!')).rejects.toThrow('20 caracteres')
  await expect(members.sendInactivityMessage('u6', 'm3', 'Oi, você é muito preguiçosa no projeto.')).rejects.toThrow('Reescreva')
  await expect(members.sendInactivityMessage('u6', 'm2', 'Oi, Ana! Está tudo bem com o projeto?')).rejects.toThrow('sem atividade')
  await members.sendInactivityMessage('u6', 'm3', 'Oi, Júlia! Está tudo bem com o projeto?')
  expect(open('s1', 'u7')).toMatchObject({ inactivityMessage: 'Oi, Júlia! Está tudo bem com o projeto?', inactivityMessageBy: 'u6', inactivityAnswer: null })
  expect(squads.awaitsInactivityAnswer(db.get(), open('s1', 'u7'))).toBe(true)
  expect(squads.needsInactivityMessage(db.get(), open('s1', 'u7'), Date.now())).toBe(false)

  // Freeing the seat needs 14 days without activity, counted from the last activity (not added to the warning).
  await expect(members.freeInactiveSeat('u6', 'm3', FB)).rejects.toThrow('14 dias')
  expect(squads.freeSeatBlocker(db.get(), open('s1', 'u7'), Date.now() + 6 * DAY)).toBeNull()
})

test('inactivity: "Vou continuar" restarts the count and blocks freeing the seat', async () => {
  idle('m3', 8)
  await expect(members.answerInactivityMessage('u7', 's1', 'continue')).rejects.toThrow('Não há mensagem')
  await members.sendInactivityMessage('u6', 'm3', 'Oi, Júlia! Está tudo bem com o projeto?')
  await members.answerInactivityMessage('u7', 's1', 'continue')
  expect(open('s1', 'u7')).toMatchObject({ inactivityAnswer: 'continue', leavesAt: null })
  expect(squads.inactiveDays(db.get(), open('s1', 'u7')!, Date.now())).toBe(0)
  expect(squads.awaitsInactivityAnswer(db.get(), open('s1', 'u7'))).toBe(false)
  // The answer holds; the captain never frees the seat of who answered. Another stretch of 7 days without activity is told again.
  expect(squads.freeSeatBlocker(db.get(), open('s1', 'u7'), Date.now() + 25 * DAY)).toBe('A pessoa respondeu à sua mensagem.')
  expect(squads.needsInactivityMessage(db.get(), open('s1', 'u7'), Date.now() + 8 * DAY)).toBe(true)
})

test('inactivity: "Quero sair" starts the member exit notice', async () => {
  idle('m3', 8)
  await members.sendInactivityMessage('u6', 'm3', 'Oi, Júlia! Está tudo bem com o projeto?')
  await members.answerInactivityMessage('u7', 's1', 'leave')
  const leavesIn = Date.parse(open('s1', 'u7')!.leavesAt!) - Date.now()
  expect(open('s1', 'u7')).toMatchObject({ inactivityAnswer: 'leave' })
  expect(leavesIn).toBeGreaterThan(23 * 60 * 60 * 1000)
  expect(leavesIn).toBeLessThanOrEqual(24 * 60 * 60 * 1000)
  expect(db.get().squadLog.at(-1)).toMatchObject({ kind: 'member-leaving', subjectId: 'u7' })
  expect(squads.needsInactivityMessage(db.get(), open('s1', 'u7'), Date.now() + 30 * DAY)).toBe(false)
  await expect(members.freeInactiveSeat('u6', 'm3', FB)).rejects.toThrow('já avisou')
})

test('inactivity: after 14 days and 3 days without an answer, the captain frees the seat', async () => {
  idle('m3', 15)
  await expect(members.freeInactiveSeat('u6', 'm3', FB)).rejects.toThrow('Mande uma mensagem')
  await members.sendInactivityMessage('u6', 'm3', 'Oi, Júlia! Está tudo bem com o projeto?')
  db.set((s) => ({ ...s, memberships: s.memberships.map((m) => (m.id === 'm3' ? { ...m, inactivityMessageAt: past(3 * DAY) } : m)) }))
  await expect(members.freeInactiveSeat('u2', 'm3', FB)).rejects.toThrow('Só o capitão')
  await expect(members.freeInactiveSeat('u6', 'm3', 'Sem tempo.')).rejects.toThrow('retorno')
  await members.freeInactiveSeat('u6', 'm3', FB)
  expect(db.get().memberships.find((m) => m.id === 'm3')).toMatchObject({ leftReason: squads.INACTIVITY_REASON, exitFeedback: FB })
  expect(db.get().notifications.filter((n) => n.notifiableId === 'u7').at(-1)?.data.title).toContain('ficou livre')
  expect(db.get().memberships.find((m) => m.id === 'm3')?.leftAt).not.toBeNull()
  expect(db.get().squadLog.at(-1)).toMatchObject({ kind: 'member-left', actorId: 'u6', subjectId: 'u7', detail: 'lugar livre por inatividade' })
  await expect(members.freeInactiveSeat('u6', 'm3', FB)).rejects.toThrow('não está mais')
})

test('inactivity: the seat is freed only 3 days after an unanswered message, even at 14+ days', async () => {
  idle('m3', 15)
  await members.sendInactivityMessage('u6', 'm3', 'Oi, Júlia! Está tudo bem com o projeto?')
  await expect(members.freeInactiveSeat('u6', 'm3', FB)).rejects.toThrow('3 dias para responder')
  const sentAt = Date.parse(open('s1', 'u7')!.inactivityMessageAt!)
  expect(squads.inactivityFreeAt(db.get(), open('s1', 'u7')!)).toBe(new Date(sentAt + 3 * DAY).toISOString())
  expect(squads.freeSeatBlocker(db.get(), open('s1', 'u7'), sentAt + 2 * DAY)).not.toBeNull()
  expect(squads.freeSeatBlocker(db.get(), open('s1', 'u7'), sentAt + 3 * DAY)).toBeNull()
})

test('inactivity: the second message has the same buttons and days, a fixed suggested text, and the general 7 and 14 days apply', async () => {
  idle('m3', 8)
  await members.sendInactivityMessage('u6', 'm3', 'Oi, Júlia! Está tudo bem com o projeto?')
  await members.answerInactivityMessage('u7', 's1', 'continue')
  expect(open('s1', 'u7')?.inactivityRepeats).toBe(1)
  expect(squads.isInactivityRepeat(open('s1', 'u7'))).toBe(true)
  // No separate rule for the next notice: the general 7 days apply.
  expect('inactivity_repeat_days' in Object.fromEntries(squads.SQUAD_RULES.map((r) => [r.key, r]))).toBe(false)
  expect(squads.needsInactivityMessage(db.get(), open('s1', 'u7'), Date.now() + 6 * DAY)).toBe(false)
  expect(squads.needsInactivityMessage(db.get(), open('s1', 'u7'), Date.now() + 7 * DAY)).toBe(true)
  const text = squads.suggestedInactivityMessage('Ana Souza', 'Checkout', true)
  expect(text).toBe('Oi, Ana! Tudo certo? Você está sem atividade no Checkout há alguns dias. Me diz como prefere seguir.')
  expect(text).not.toMatch(/prazo|lugar|dias para/)
  // The second message is answered with the same two answers, and again waits the 3 days before the seat is freed.
  db.set((s) => ({ ...s, memberships: s.memberships.map((m) => (m.id === 'm3' ? { ...m, lastActiveAt: past(8 * DAY) } : m)) }))
  await members.sendInactivityMessage('u6', 'm3', text.replace('Ana', 'Júlia'))
  await members.answerInactivityMessage('u7', 's1', 'leave')
  expect(open('s1', 'u7')).toMatchObject({ inactivityAnswer: 'leave' })
})

test('activity: commits (with or without a PR), reviews, comments and opening a PR count; moving a board card does not, not even someone else moving one assigned to them', async () => {
  idle('m3', 10)
  const days = () => squads.inactiveDays(db.get(), open('s1', 'u7')!, Date.now())
  expect(days()).toBe(10)
  // Another person moves the card assigned to Júlia: still inactive.
  db.set((s) => ({ ...s, boardItems: s.boardItems.map((b) => (b.projectId === 'p1' ? { ...b, assigneeIds: [...b.assigneeIds, 'u7'], updatedAt: new Date().toISOString() } : b)) }))
  expect(days()).toBe(10)
  await boardItemMoved(db.get().boardItems.find((b) => b.projectId === 'p1')!.id, 'in-progress')
  expect(days()).toBe(10)
  for (const kind of ['commit', 'review', 'comment', 'pull-request'] as const) {
    idle('m3', 10)
    await activityRecorded('p1', 'u7', kind, `loja-checkout#9:${kind}`)
    expect(days()).toBe(0)
  }
  // The same event delivered twice changes nothing; someone outside the project is not recorded.
  expect(await activityRecorded('p1', 'u7', 'commit', 'loja-checkout#9:commit')).toEqual({ recorded: false })
  expect(await activityRecorded('p1', 'u3', 'commit', 'abc')).toEqual({ recorded: false })
})

test('inactivity: the super admin sends the message and frees the seat; other members are refused', async () => {
  idle('m3', 15)
  await expect(members.sendInactivityMessage('u2', 'm3', 'Oi, Júlia! Está tudo bem com o projeto?')).rejects.toThrow('Só o capitão')
  await expect(members.sendInactivityMessage('u8', 'm3', 'Oi, Júlia! Está tudo bem com o projeto?')).rejects.toThrow('Só o capitão')
  await members.sendInactivityMessage('u1', 'm3', 'Oi, Júlia! Está tudo bem com o projeto?')
  expect(open('s1', 'u7')).toMatchObject({ inactivityMessageBy: 'u1' })
  expect(db.get().squadLog.some((e) => e.subjectId === 'u7' && e.kind !== 'member-joined')).toBe(false)
  db.set((s) => ({ ...s, memberships: s.memberships.map((m) => (m.id === 'm3' ? { ...m, inactivityMessageAt: past(4 * DAY) } : m)) }))
  await expect(members.freeInactiveSeat('u2', 'm3', FB)).rejects.toThrow('Só o capitão')
  await members.freeInactiveSeat('u1', 'm3', FB)
  expect(db.get().squadLog.at(-1)).toMatchObject({ kind: 'member-left', actorId: 'u1', subjectId: 'u7' })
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

test('crest: the Hub draws one not in use when the staff creates the squad, and only the captain changes it later', async () => {
  const input = { name: 'Squad Novo', description: 'Um squad de teste para o brasão.', captainId: 'u7' }
  const key = (c: { shape: string; symbol: string; color: number }) => `${c.shape}/${c.symbol}/${c.color}`
  const inUse = new Set(db.get().squads.map((q) => key(q.crest!)))
  // The staff does not choose: whatever the input carries is ignored, and the draw avoids the crests in use.
  await createSquad('u8', { ...input, crest: { shape: 'banner', symbol: 'compass', color: 3 } } as typeof input)
  const drawn = db.get().squads.at(-1)!.crest!
  expect(inUse.has(key(drawn))).toBe(false)
  // The draw is a number in [0, 1): the first and the last pick never repeat a crest in use.
  for (const pick of [0, 0.5, 0.9999]) expect(inUse.has(key(squads.drawCrest(db.get(), pick)))).toBe(false)
  expect(squads.drawCrest(db.get(), 0)).not.toEqual(squads.drawCrest(db.get(), 0.9999))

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
