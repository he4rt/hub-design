import { db } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { isStaff } from '@/mocks/squads'

const INVITE_PREFIX = 'https://chat.whatsapp.com/'

/** Any staff member changes the WhatsApp invite; an empty link takes the invite off the Hub. */
export function updateWhatsappInvite(actorId: string, url: string) {
  return mockAction('panel-admin.community-settings.update', { url }, () => {
    if (!isStaff(db.get().users.find((u) => u.id === actorId))) throw new MockError('Só a staff troca o convite.')
    const link = url.trim()
    if (link && (!link.startsWith(INVITE_PREFIX) || link.length <= INVITE_PREFIX.length)) {
      throw new MockError(`Use um convite de grupo do WhatsApp, que começa com ${INVITE_PREFIX}`)
    }
    db.set((s) => ({
      ...s,
      communitySettings: {
        whatsappInviteUrl: link || null,
        whatsappInviteUpdatedAt: new Date().toISOString(),
        whatsappInviteUpdatedBy: actorId,
      },
    }))
  })
}
