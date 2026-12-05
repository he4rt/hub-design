import { LANGUAGE_LEVELS, LINKED_PROVIDERS, SITUATIONS, SPOKEN_LANGUAGES } from '@/lib/member-profile'
import { track } from '@/mocks/analytics'
import { db, findUser, updateUser, type City, type LinkedProvider, type Situation, type SpokenLanguage } from '@/mocks/db'
import { anonymizeAccount, deletionBlocker } from '@/mocks/account-deletion'
import { exportOf } from '@/mocks/data-export'
import { MockError, mockAction } from '@/mocks/mock-action'
import { MUNICIPALITIES } from '@/mocks/municipalities'
import { validateDevProfile, type DevProfileInput } from '@/modules/panel-app/lib/dev-profile'
import { canUnlink, linkAccount } from '@/modules/panel-app/lib/linked-accounts'
import { assertNewPassword } from '@/modules/panel-app/lib/password'
import { assertProfileOwner, moderateProfileText } from '@/mocks/member-profile'
import { locksValidatorRequirements, VALIDATOR_LOCK } from '@/mocks/validation'

export const BIO_MAX_LENGTH = 5000

/** A photo arrives resized to a small JPEG data URL; this caps it. */
const PHOTO_MAX_LENGTH = 200_000
const PORTFOLIO_PATTERN = /^https?:\/\/[^\s.]+\.[^\s]+$/

export function updateProfile(userId: string, input: { name: string; email: string }) {
  return mockAction('panel-app.settings.profile.update', input, () => {
    assertProfileOwner(userId)
    const name = input.name.trim()
    if (name.length < 2) throw new MockError('O nome precisa ter ao menos 2 caracteres.')
    moderateProfileText(name)
    const email = input.email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new MockError('Informe um e-mail válido.', 'email')
    if (db.get().users.some((u) => u.email === email && u.id !== userId)) {
      throw new MockError('Este e-mail já está em uso.')
    }
    // A new e-mail has to be confirmed again.
    updateUser(userId, (u) => ({
      ...u,
      name,
      email,
      emailVerifiedAt: u.email === email ? u.emailVerifiedAt : null,
    }))
    return { userId }
  })
}

export type PasswordInput = { currentPassword: string; password: string; confirmation: string }

/**
 * "Trocar senha": the account has a password, so the current one is asked first. The API ends the member's other
 * sessions after it (server/actions.ts); this session stays. The password never goes in the logged input.
 */
export function updatePassword(userId: string, input: PasswordInput) {
  return mockAction('panel-app.settings.password.update', { userId }, () => {
    assertProfileOwner(userId)
    if (db.get().passwords[userId] === undefined) {
      throw new MockError('Sua conta entra só com login social. Crie uma senha primeiro.')
    }
    if (db.get().passwords[userId] !== input.currentPassword) throw new MockError('A senha atual está incorreta.', 'currentPassword')
    assertNewPassword(input.password, input.confirmation)
    if (input.password === input.currentPassword) throw new MockError('A nova senha precisa ser diferente da atual.', 'password')
    db.set((s) => ({ ...s, passwords: { ...s.passwords, [userId]: input.password } }))
    track('password_changed', { userId })
    return { userId }
  })
}

/** "Criar senha": an account that signs in only with a social login adds a password, without one to confirm. */
export function createPassword(userId: string, input: Pick<PasswordInput, 'password' | 'confirmation'>) {
  return mockAction('panel-app.settings.password.store', { userId }, () => {
    assertProfileOwner(userId)
    if (db.get().passwords[userId] !== undefined) throw new MockError('Sua conta já tem senha. Troque a senha.')
    assertNewPassword(input.password, input.confirmation)
    db.set((s) => ({ ...s, passwords: { ...s.passwords, [userId]: input.password } }))
    updateUser(userId, (u) => ({ ...u, hasPassword: true }))
    track('password_created', { userId })
    return { userId }
  })
}

/**
 * "Baixar meus dados": the member's own data as the API holds it (src/mocks/data-export.ts), for the screen to save as
 * a JSON file. Reading it is not a change, so it leaves no receipt (the file would sit in the database for two days).
 */
export function exportMyData(userId: string) {
  return mockAction('panel-app.settings.data-export.show', { userId }, () => {
    assertProfileOwner(userId)
    track('data_exported', { userId })
    return exportOf(db.get(), userId, new Date().toISOString())
  })
}

export type AccountDeletionInput = { password?: string; email?: string }

/**
 * "Excluir minha conta", confirmed with the password, or with the e-mail typed for an account that has none. Refuses a
 * captain and an active validator, who have to hand over first. The account is anonymized, not erased: see
 * `anonymizeAccount`. The API ends every session of the account (server/actions.ts).
 */
export function deleteAccount(userId: string, input: AccountDeletionInput) {
  return mockAction('panel-app.settings.account.destroy', { userId }, () => {
    assertProfileOwner(userId)
    const blocker = deletionBlocker(db.get(), userId)
    if (blocker) throw new MockError(blocker)
    const user = findUser(userId)
    if (!user) throw new MockError('Conta não encontrada.')
    const password = db.get().passwords[userId]
    if (password !== undefined) {
      if (!input.password || input.password !== password) throw new MockError('A senha está incorreta.', 'password')
    } else if ((input.email ?? '').trim().toLowerCase() !== user.email.toLowerCase()) {
      throw new MockError('Digite o seu e-mail como está na conta.', 'email')
    }
    db.set((s) => anonymizeAccount(s, userId, new Date().toISOString()))
    track('account_deleted', { userId })
    return { deleted: true }
  })
}

export type MemberProfileInput = DevProfileInput & {
  situation: Situation | null
  openToOpportunities: boolean
  city: City | null
  spokenLanguages: SpokenLanguage[]
  photoUrl: string | null
  bio: string
  portfolioUrl: string
}

/** Profile fields of the settings page. Fires `profile_completed` the first time it reaches 100%. */
export function updateMemberProfile(userId: string, input: MemberProfileInput) {
  return mockAction(
    'panel-app.settings.member-profile.update',
    { ...input, photoUrl: input.photoUrl ? '(imagem)' : null },
    () => {
      assertProfileOwner(userId)
      validateDevProfile(input)
      moderateProfileText(input.bio)
      if (input.situation && !SITUATIONS.some((o) => o.value === input.situation)) {
        throw new MockError('Situação inválida.', 'situation')
      }
      if (input.city && !MUNICIPALITIES.some((c) => c.name === input.city?.name && c.uf === input.city.uf)) {
        throw new MockError('Escolha a cidade na lista.', 'city')
      }
      if (
        !Array.isArray(input.spokenLanguages) ||
        !input.spokenLanguages.every((item) => SPOKEN_LANGUAGES.includes(item?.language) && LANGUAGE_LEVELS.some((l) => l.value === item.level)) ||
        new Set(input.spokenLanguages.map((item) => item.language)).size !== input.spokenLanguages.length
      ) {
        throw new MockError('Escolha cada idioma uma vez, com o nível.', 'spokenLanguages')
      }
      if (input.bio.length > BIO_MAX_LENGTH) {
        throw new MockError(`O texto Sobre tem no máximo ${BIO_MAX_LENGTH.toLocaleString('pt-BR')} caracteres.`, 'bio')
      }
      if (input.photoUrl && (!input.photoUrl.startsWith('data:image/') || input.photoUrl.length > PHOTO_MAX_LENGTH)) {
        throw new MockError('Não foi possível usar esta foto. Tente outra imagem.', 'photo')
      }
      const portfolioUrl = input.portfolioUrl.trim()
      if (portfolioUrl && !PORTFOLIO_PATTERN.test(portfolioUrl)) {
        throw new MockError('Informe um link que comece com https://', 'portfolio')
      }

      const { firstComplete } = updateUser(userId, (u) => ({
        ...u,
        objective: input.objective,
        areas: input.areas,
        startingPoint: input.startingPoint,
        languages: input.languages,
        spokenLanguages: input.spokenLanguages.map(({ language, level }) => ({ language, level })),
        situation: input.situation,
        openToOpportunities: input.openToOpportunities,
        city: input.city,
        photoUrl: input.photoUrl,
        bio: input.bio.trim(),
        portfolioUrl,
      }))
      if (firstComplete) track('profile_completed', { userId })
      return { completeness: findUser(userId)?.completeness.percent }
    },
  )
}

/** "Publicar meu perfil". Profiles are born private. */
export function setProfilePublished(userId: string, published: boolean) {
  return mockAction(
    published ? 'panel-app.settings.profile-publication.store' : 'panel-app.settings.profile-publication.destroy',
    { userId },
    () => {
      assertProfileOwner(userId)
      const user = findUser(userId)
      if (!user) throw new MockError('Conta não encontrada.')
      if (user.published === published) return { published }
      if (!published && locksValidatorRequirements(db.get(), userId)) throw new MockError(VALIDATOR_LOCK)
      updateUser(userId, (u) => ({ ...u, published }))
      track(published ? 'profile_published' : 'profile_unpublished', { userId })
      return { published }
    },
  )
}

function providerLabel(provider: LinkedProvider): string {
  return LINKED_PROVIDERS.find((option) => option.value === provider)?.label ?? provider
}

/**
 * "Conectar" in the linked accounts. Stands in for the provider's OAuth
 * callback, which returns the handle there.
 */
export function connectAccount(userId: string, provider: LinkedProvider, handle: string) {
  return mockAction('panel-app.settings.linked-accounts.store', { provider, handle }, () => {
    const user = findUser(userId)
    if (!user) throw new MockError('Conta não encontrada.')
    const owner = db
      .get()
      .users.find((u) => u.id !== userId && u.linkedAccounts.some((a) => a.provider === provider && a.handle === handle))
    if (owner) throw new MockError(`Este ${providerLabel(provider)} já está vinculado a outra conta.`)
    if (!linkAccount(userId, provider, handle)) throw new MockError(`O ${providerLabel(provider)} já está vinculado.`)
    return { provider }
  })
}

export function disconnectAccount(userId: string, provider: LinkedProvider) {
  return mockAction('panel-app.settings.linked-accounts.destroy', { provider }, () => {
    const user = findUser(userId)
    if (!user) throw new MockError('Conta não encontrada.')
    if ((provider === 'github' || provider === 'linkedin') && locksValidatorRequirements(db.get(), userId)) throw new MockError(VALIDATOR_LOCK)
    if (!canUnlink(user, provider)) {
      throw new MockError('Esta é a única forma de entrar na sua conta. Vincule outra ou crie uma senha antes.')
    }
    updateUser(userId, (u) => ({
      ...u,
      linkedAccounts: u.linkedAccounts.filter((a) => a.provider !== provider),
      githubSuggestion: provider === 'github' ? null : u.githubSuggestion,
    }))
    return { provider }
  })
}

/** Confirms or discards the areas and languages suggested from the GitHub. */
export function resolveGithubSuggestion(userId: string, accept: boolean) {
  return mockAction(
    accept ? 'panel-app.settings.github-suggestion.update' : 'panel-app.settings.github-suggestion.destroy',
    { userId },
    () => {
      const user = findUser(userId)
      const suggestion = user?.githubSuggestion
      if (!user || !suggestion) throw new MockError('Não há sugestão do GitHub.')
      const languages = [...user.languages, ...suggestion.languages].slice(0, 5)
      const { firstComplete } = updateUser(userId, (u) => ({
        ...u,
        githubSuggestion: null,
        ...(accept ? { areas: [...u.areas, ...suggestion.areas], languages } : {}),
      }))
      if (firstComplete) track('profile_completed', { userId })
      return { accepted: accept }
    },
  )
}
