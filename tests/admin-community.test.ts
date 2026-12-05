import { afterEach, expect, test } from 'bun:test'

// Run the public action handlers against an in-memory store only, never the API/database.
Object.assign(globalThis, { __HUB_SERVER__: true, window: { matchMedia: () => ({ matches: false }) } })
const { db, seedState } = await import('@/mocks/db')
const { MockError } = await import('@/mocks/mock-action')
const { achievementDefinitions, memberAchievements } = await import('@/mocks/achievements')
const users = await import('@/modules/panel-admin/features/setup/users/actions')
const moderation = await import('@/modules/panel-admin/features/community/moderation/actions')
const manual = await import('@/modules/panel-admin/features/community/achievements/actions')
const { login } = await import('@/modules/panel-app/features/auth/actions')
const { createComment, updateComment } = await import('@/modules/panel-app/features/community/feed/actions')
const { deleteShowcaseProject, updateShowcaseProject } = await import('@/modules/panel-app/features/community/showcase/actions')
const { updateNotificationPreferences } = await import('@/modules/panel-app/features/account/notifications/actions')
const { notify } = await import('@/mocks/notifications')

const reset = () => db.set(() => structuredClone(seedState))
afterEach(() => db.reset())

const as = (id: string) => db.set((s) => ({ ...s, session: { userId: id } }))
const user = (id: string) => db.get().users.find((u) => u.id === id)!
const refused = (work: Promise<unknown>) => expect(work).rejects.toBeInstanceOf(MockError)

test('deleting an account needs a reason and keeps the squad log and the validations, without the holder name', async () => {
  reset()
  // Diego (u9) is an active validator: he leaves the role first, so the staff cannot delete him yet.
  await expect(users.deleteUser('u1', 'u9', 'Pedido do membro por e-mail.')).rejects.toThrow('é validador')
  // Rafael (u6) is the captain of a squad.
  await expect(users.deleteUser('u1', 'u6', 'Pedido do membro por e-mail.')).rejects.toThrow('é capitão')
  // Ana (u2) received a validation and is in a squad.
  await refused(users.deleteUser('u1', 'u2', 'curto'))
  const logBefore = db.get().squadLog.length
  await users.deleteUser('u1', 'u2', 'Pedido do membro por e-mail, conferido pela staff.')
  expect(user('u2')).toMatchObject({ name: 'Um membro', deletedAt: expect.any(String) })
  expect(user('u2').email).toContain('conta-excluida')
  // The validation she received stays, and the log only grew.
  expect(db.get().validations.some((v) => v.memberId === 'u2')).toBe(true)
  expect(db.get().squadLog.length).toBeGreaterThanOrEqual(logBefore)
  expect(db.get().activityLog.at(-1)).toMatchObject({ action: 'user.deleted', subjectId: 'u2', actorId: 'u1' })
  await expect(users.deleteUser('u1', 'u2', 'Pedido do membro por e-mail, conferido de novo.')).rejects.toThrow('já foi excluída')
})

test('a validator that was deleted keeps the validations given, without the name', async () => {
  reset()
  db.set((s) => ({ ...s, validators: s.validators.map((v) => (v.userId === 'u9' ? { ...v, exit: { reason: 'x', requestedAt: '2026-11-01T00:00:00Z', decidedBy: 'u1', decidedAt: '2026-11-02T00:00:00Z' } } : v)) }))
  await users.deleteUser('u1', 'u9', 'Pedido do membro por e-mail, conferido pela staff.')
  const given = db.get().validations.find((v) => v.validatorId === 'u9')!
  expect(given.validator.name).toBe('Um membro')
})

test('only the super admin deletes staff, and nobody deletes the super admin or themselves', async () => {
  reset()
  await refused(users.deleteUser('u8', 'u1', 'Tentativa de teste com motivo.'))
  await refused(users.deleteUser('u8', 'u8', 'Tentativa de teste com motivo.'))
  await refused(users.deleteUser('u2', 'u3', 'Quem não é da staff não exclui.'))
})

test('a suspended member cannot sign in and reads the reason; the staff reactivates, with a log', async () => {
  reset()
  await refused(users.suspendMember('u1', 'u3', 'curto'))
  await refused(users.suspendMember('u1', 'u8', 'A staff não é suspensa por aqui.'))
  await users.suspendMember('u1', 'u3', 'Mensagens ofensivas repetidas no Feed e no Showcase.')
  await expect(login({ email: 'bruno@he4rt.dev', password: 'password' })).rejects.toThrow('Mensagens ofensivas repetidas')
  expect(db.get().session).toBeNull()
  await expect(users.suspendMember('u1', 'u3', 'Mais uma vez, por engano de teste.')).rejects.toThrow('já está suspensa')
  await users.reinstateMember('u1', 'u3')
  await login({ email: 'bruno@he4rt.dev', password: 'password' })
  expect(db.get().session?.userId).toBe('u3')
  expect(db.get().activityLog.map((a) => a.action)).toEqual(['user.suspended', 'user.reinstated'])
})

test('only the super admin changes the staff role; losing it also loses the qualification to approve validators', async () => {
  reset()
  await expect(users.setUserRole('u8', 'u2', 'admin')).rejects.toThrow('Só o super admin')
  await users.setUserRole('u1', 'u2', 'admin')
  expect(user('u2').role).toBe('admin')
  expect(db.get().notifications.some((n) => n.notifiableId === 'u2' && n.type === 'role-changed')).toBe(true)
  db.set((s) => ({ ...s, users: s.users.map((u) => (u.id === 'u2' ? { ...u, approvesValidators: true } : u)) }))
  await users.setUserRole('u1', 'u2', 'member')
  expect(user('u2')).toMatchObject({ role: 'member', approvesValidators: false })
  await refused(users.setUserRole('u1', 'u1', 'member'))
})

test('the staff gives a removed publication back, the author hears it, and what cannot return is refused', async () => {
  reset()
  const reason = 'A publicação expõe dados pessoais de um cliente. Publique de novo sem nomes.'
  await moderation.removePost('u1', 'p2', reason)
  expect(db.get().feedPosts.find((p) => p.id === 'p2')!.removal).not.toBeNull()
  await moderation.restorePost('u1', 'p2')
  expect(db.get().feedPosts.find((p) => p.id === 'p2')).toMatchObject({ deletedAt: null, removal: null })
  expect(db.get().notifications.some((n) => n.notifiableId === 'u2' && n.type === 'moderation-restored')).toBe(true)
  expect(db.get().activityLog.map((a) => a.action)).toEqual(['feed.post-removed', 'feed.post-restored'])
  await expect(moderation.restorePost('u1', 'p2')).rejects.toThrow('Só volta o que a moderação removeu')
  // An author that deleted the account does not get the text back.
  await moderation.removePost('u1', 'p3', reason)
  await users.deleteUser('u1', 'u3', 'Pedido do membro por e-mail, conferido pela staff.')
  await expect(moderation.restorePost('u1', 'p3')).rejects.toThrow('foi excluída')
})

test('a removed comment comes back only while its publication stands', async () => {
  reset()
  const reason = 'O comentário ataca outra pessoa. Escreva de novo sem ofensas.'
  await moderation.removeComment('u1', 'fc1', reason)
  await moderation.restoreComment('u1', 'fc1')
  expect(db.get().feedComments.find((c) => c.id === 'fc1')).toMatchObject({ deletedAt: null, removal: null })
  await moderation.removeComment('u1', 'fc1', reason)
  db.set((s) => ({ ...s, feedPosts: s.feedPosts.map((p) => (p.id === 'p6' ? { ...p, deletedAt: '2026-11-20T00:00:00Z' } : p)) }))
  await expect(moderation.restoreComment('u1', 'fc1')).rejects.toThrow('não está mais no Feed')
})

test('only the author edits a comment, with the same limit and moderation, and a changed text is marked as edited', async () => {
  reset()
  const comment = await createComment('u2', 'p6', 'Primeiro texto do comentário.')
  await expect(updateComment('u3', comment.id, 'Outra pessoa tenta editar.')).rejects.toThrow('Só quem escreveu')
  await refused(updateComment('u2', comment.id, ''))
  await refused(updateComment('u2', comment.id, 'x'.repeat(301)))
  await refused(updateComment('u2', comment.id, 'Que ideia de imbecil.'))
  await updateComment('u2', comment.id, 'Primeiro texto do comentário.')
  expect(db.get().feedComments.find((c) => c.id === comment.id)!.editedAt).toBeNull()
  await updateComment('u2', comment.id, 'Texto novo do comentário.')
  expect(db.get().feedComments.find((c) => c.id === comment.id)).toMatchObject({ body: 'Texto novo do comentário.', editedAt: expect.any(String) })
})

test('the author edits a published Showcase project keeping its place, and deletes it for everyone', async () => {
  reset()
  const before = db.get().showcaseProjects.find((p) => p.id === 'sp3')!
  as('u3')
  await expect(updateShowcaseProject('u3', 'sp3', { title: 'Roubo' })).rejects.toThrow('Só quem publicou')
  as('u2')
  await refused(updateShowcaseProject('u2', 'sp3', { title: '' }))
  await refused(updateShowcaseProject('u2', 'sp3', { title: 'N'.repeat(51) }))
  await updateShowcaseProject('u2', 'sp3', { title: 'Filas no Laravel, revisado', commercial: true })
  const edited = db.get().showcaseProjects.find((p) => p.id === 'sp3')!
  expect(edited).toMatchObject({ title: 'Filas no Laravel, revisado', commercial: true, slug: before.slug, publishedAt: before.publishedAt })
  const feedbacks = db.get().showcaseFeedbacks.filter((f) => f.projectId === 'sp3').length
  as('u3')
  await expect(deleteShowcaseProject('u3', 'sp3')).rejects.toThrow('Só quem publicou')
  as('u2')
  await deleteShowcaseProject('u2', 'sp3')
  expect(db.get().showcaseProjects.find((p) => p.id === 'sp3')!.deletedAt).not.toBeNull()
  // The feedback stays archived with the project.
  expect(db.get().showcaseFeedbacks.filter((f) => f.projectId === 'sp3')).toHaveLength(feedbacks)
  await refused(updateShowcaseProject('u2', 'sp3', { title: 'De novo' }))
})

test('the staff creates a manual achievement and grants it; it shows on the profile as granted by the staff', async () => {
  reset()
  await expect(manual.createStaffAchievement('u2', { name: 'Palestrante', description: 'Deu uma palestra num meetup aberto.', glyph: 'mic' })).rejects.toThrow('Só a staff')
  await refused(manual.createStaffAchievement('u1', { name: 'Mantenedor', description: 'Nome que o catálogo já usa.', glyph: 'x' }))
  const { key } = await manual.createStaffAchievement('u1', { name: 'Palestrante', description: 'Deu uma palestra num meetup aberto.', glyph: 'mic' })
  expect(achievementDefinitions(db.get()).find((a) => a.key === key)).toMatchObject({ manual: true, group: 'manual', name: 'Palestrante' })
  // Only manual achievements: a computed one is not granted by hand.
  await expect(manual.grantAchievement('u1', 'u3', 'git-init', 'Tentando conceder uma que é da plataforma.')).rejects.toThrow('manuais')
  await refused(manual.grantAchievement('u1', 'u3', key, 'curto'))
  await manual.grantAchievement('u1', 'u3', key, 'Palestra de abertura no meetup de novembro.')
  const granted = memberAchievements(db.get(), 'u3', Date.now()).find((a) => a.key === key)!
  expect(granted).toMatchObject({ source: 'administration', isPublic: true, grantReason: 'Palestra de abertura no meetup de novembro.' })
  await expect(manual.grantAchievement('u1', 'u3', key, 'Segunda vez, mesma conquista.')).rejects.toThrow('já tem')
  await manual.grantAchievement('u1', 'u3', 'went-to-market', 'Primeiro emprego confirmado pela administração.')
  const grant = db.get().achievementGrants.find((g) => g.key === key)!
  await manual.revokeAchievement('u1', grant.id, 'Concedida por engano, o evento era outro.')
  expect(memberAchievements(db.get(), 'u3', Date.now()).some((a) => a.key === key)).toBe(false)
  expect(db.get().achievementGrants.find((g) => g.id === grant.id)).toMatchObject({ revokedBy: 'u1' })
})

test('a bell notice turned off is not sent, and a mandatory one cannot be turned off', async () => {
  reset()
  db.set((s) => ({ ...s, session: { userId: 'u2' } }))
  await updateNotificationPreferences('u2', { delivery: false })
  const before = db.get().notifications.length
  notify('u2', 'delivery-decided', { title: 'Entrega aceita.', url: '/app/squads/x' })
  expect(db.get().notifications.length).toBe(before)
  // The same member still gets what is mandatory.
  notify('u2', 'validation', { title: 'Nova validação.', url: '/app/validation' })
  notify('u2', 'moderation-restored', { title: 'Voltou.', url: '/app' })
  expect(db.get().notifications.length).toBe(before + 2)
  await expect(updateNotificationPreferences('u2', { validation: false })).rejects.toThrow('obrigatório')
  await updateNotificationPreferences('u2', { delivery: true })
  notify('u2', 'delivery-decided', { title: 'Entrega aceita.', url: '/app/squads/x' })
  expect(db.get().notifications.length).toBe(before + 3)
})
