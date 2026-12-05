import { emptyProfile } from '@/lib/trajectory/graph'
import { track } from '@/mocks/analytics'
import { db, newId, type LearningRecord, type MockDb, type ValidationArea } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { approvers, notifyOnce } from '@/mocks/notifications'
import { formatDate, GITHUB_REQUIRED, requireGithub, requireText } from '@/mocks/squads'
import { NO_EMPLOYER, reapplyAt, VALIDATION_AREAS } from '@/mocks/validation'
import { linkAccount } from '@/modules/panel-app/lib/linked-accounts'

/** Below this the answer is "fraca" and cannot be sent; "boa" from here, "excelente" halfway to MENTORING_EXCELLENT. */
export const MENTORING_MIN = 200
/** Where the meter fills: the length worth aiming for, well under the limit. */
export const MENTORING_EXCELLENT = 400
export const MENTORING_MAX = 1200
/** Community contribution is a requirement: enough to say what was done and for whom. */
export const COMMUNITY_MIN = 80
export const COMMUNITY_MAX = 800

/** A certification typed in the request; it becomes one of the profile's "Cursos e certificações". */
export type CertificationInput = { name: string; issuer: string; year: number; url: string | null }

export type ValidatorApplicationInput = {
  primaryArea: ValidationArea | null
  secondaryArea: ValidationArea | null
  mentoring: string
  /** How the member already helped the community grow; code or not. */
  communityContribution: string
  /** Only when the LinkedIn is not linked yet: the profile URL, linked on submit. */
  linkedinUrl: string
  /** Only without a current experience on the profile; it becomes that experience. */
  jobTitle: string
  company: string
  noEmployer: boolean
  /** References beyond LinkedIn, GitHub and the portfolio. */
  links: string[]
  /** New certifications; each becomes a public course or certification on the profile. */
  certifications: CertificationInput[]
  consent: boolean
}

const URL_PATTERN = /^https?:\/\/\S+\.\S+$/
const LINKEDIN_PATTERN = /^https?:\/\/(www\.)?linkedin\.com\/in\/([\w-]+)\/?$/i

/** What the profile already has for the request: it is read, never typed again. */
export function profileSource(state: MockDb, userId: string) {
  const user = state.users.find((u) => u.id === userId)
  const profile = state.profiles.find((p) => p.userId === userId)
  const experience = profile?.experiences.find((e) => e.endedAt === null) ?? null
  return {
    user,
    linkedin: user?.linkedAccounts.find((a) => a.provider === 'linkedin')?.handle ?? null,
    github: user?.linkedAccounts.find((a) => a.provider === 'github')?.handle ?? null,
    portfolio: user?.portfolioUrl || null,
    experience,
    // The member's own "Cursos e certificações"; Basement courses come from the shared account.
    certifications: profile?.learnings.filter((l) => l.origin === 'member') ?? [],
  }
}

/**
 * "Quero validar": technical proof the staff weighs, area by area. What the profile already has is
 * read from it; what is missing is filled here and saved to the profile. A decline is never permanent: the member asks again after REAPPLY_DAYS.
 */
export function applyAsValidator(userId: string, input: ValidatorApplicationInput) {
  return mockAction('panel-app.validator-applications.store', input, () => {
    const state = db.get()
    if (state.validators.some((v) => v.userId === userId && !v.exit?.decidedAt)) throw new MockError('Você já é validador.')
    if (state.validatorApplications.some((a) => a.userId === userId && a.status === 'pending')) {
      throw new MockError('Seu pedido anterior ainda está com a staff.')
    }
    const reopensAt = reapplyAt(state, userId)
    if (reopensAt !== null && Date.now() < reopensAt) {
      throw new MockError(`Você pode pedir de novo a partir de ${formatDate(new Date(reopensAt).toISOString())}.`)
    }
    const source = profileSource(state, userId)
    if (!source.user) throw new MockError('Conta não encontrada.')

    const primaryArea = input.primaryArea
    if (!primaryArea || !VALIDATION_AREAS.includes(primaryArea)) throw new MockError('Escolha a sua especialização principal.', 'primaryArea')
    const secondaryArea = input.secondaryArea
    if (secondaryArea && (!VALIDATION_AREAS.includes(secondaryArea) || secondaryArea === primaryArea)) {
      throw new MockError('A secundária precisa ser diferente da principal.', 'secondaryArea')
    }
    const mentoring = requireText(input.mentoring, MENTORING_MIN, `Conte como você orienta em ao menos ${MENTORING_MIN} caracteres.`, 'mentoring')
    if (mentoring.length > MENTORING_MAX) throw new MockError(`Use até ${MENTORING_MAX} caracteres.`, 'mentoring')
    const communityContribution = requireText(
      input.communityContribution ?? '',
      COMMUNITY_MIN,
      `Conte como você já contribuiu com a comunidade em ao menos ${COMMUNITY_MIN} caracteres.`,
      'communityContribution',
    )
    if (communityContribution.length > COMMUNITY_MAX) throw new MockError(`Use até ${COMMUNITY_MAX} caracteres.`, 'communityContribution')

    requireGithub(state, userId, 'validator_application', GITHUB_REQUIRED.validator, 'github')
    let linkedin = source.linkedin
    if (!linkedin) {
      const match = LINKEDIN_PATTERN.exec(input.linkedinUrl.trim())
      if (!match) throw new MockError('Informe o link do seu perfil, como https://linkedin.com/in/seu-perfil', 'linkedin')
      linkedin = match[2]
      const owner = state.users.find((u) => u.id !== userId && u.linkedAccounts.some((a) => a.provider === 'linkedin' && a.handle === linkedin))
      if (owner) throw new MockError('Este LinkedIn já está vinculado a outra conta.', 'linkedin')
    }

    let jobTitle = source.experience?.role ?? ''
    let company: string | null = source.experience?.organization ?? null
    if (!source.experience) {
      jobTitle = requireText(input.jobTitle, 2, 'Informe seu cargo atual.', 'jobTitle')
      company = input.noEmployer ? null : requireText(input.company, 2, 'Informe a empresa atual ou marque sem vínculo.', 'company')
    }
    if (company === NO_EMPLOYER) company = null

    const links = input.links.map((l) => l.trim()).filter(Boolean)
    if (links.some((l) => !URL_PATTERN.test(l))) throw new MockError('Cada referência precisa começar com https://', 'links')

    const year = new Date().getFullYear()
    const certifications: LearningRecord[] = input.certifications.map((c) => {
      const name = requireText(c.name, 2, 'Informe o nome da certificação.', 'certifications')
      const issuer = requireText(c.issuer, 2, 'Informe quem emitiu a certificação.', 'certifications')
      if (!Number.isInteger(c.year) || c.year < 1980 || c.year > year) throw new MockError('Informe o ano da certificação.', 'certifications')
      const url = c.url?.trim() || null
      if (url && !/^https:\/\/\S+\.\S+$/.test(url)) throw new MockError('O link da certificação precisa começar com https://', 'certifications')
      // A validator's certifications always show (PRODUCT.md), so they are public.
      return { id: newId(), title: name, description: `Emitida por ${issuer}`, origin: 'member', completedAt: `${c.year}-01-01T00:00:00.000Z`, url, visibility: 'public' }
    })

    if (!source.user.published) throw new MockError('Ligue o seu perfil público para validar.', 'published')
    if (!input.consent) throw new MockError('Confirme que cargo, empresa e certificações aparecem nas suas validações.', 'consent')

    // What was missing goes to the profile, the single source of the identity.
    if (!source.linkedin) linkAccount(userId, 'linkedin', linkedin)
    if (certifications.length > 0 || !source.experience) {
      const profile = state.profiles.find((p) => p.userId === userId) ?? emptyProfile(userId)
      const experiences = source.experience ? [] : [{
        id: newId(),
        role: jobTitle,
        organization: company ?? NO_EMPLOYER,
        description: null,
        startedAt: new Date().toISOString().slice(0, 10),
        endedAt: null,
        // Role and employer of a validator always show (PRODUCT.md), so this record is born public.
        visibility: 'public' as const,
      }]
      db.set((s) => ({
        ...s,
        profiles: [
          ...s.profiles.filter((p) => p.userId !== userId),
          { ...profile, learnings: [...profile.learnings, ...certifications], experiences: [...profile.experiences, ...experiences] },
        ],
      }))
    }

    const now = new Date().toISOString()
    db.set((s) => ({
      ...s,
      validatorApplications: [
        ...s.validatorApplications,
        {
          id: newId(),
          userId,
          primaryArea,
          secondaryArea,
          mentoring,
          communityContribution,
          // A snapshot of what was sent, so the staff weighs exactly this.
          links: [
            `https://www.linkedin.com/in/${linkedin}`,
            `https://github.com/${source.github}`,
            ...(source.portfolio ? [source.portfolio] : []),
            ...links,
          ],
          jobTitle,
          company,
          employerConsentAt: now,
          status: 'pending',
          decision: null,
          createdAt: now,
        },
      ],
    }))
    track('validator_application_submitted', { userId })
    const name = source.user.name
    for (const id of approvers(db.get())) notifyOnce(id, `application-sent:${userId}:${now}`, 'Novo pedido para validar', `${name} pediu para ser validador.`, '/admin/validation/validators')
  })
}
