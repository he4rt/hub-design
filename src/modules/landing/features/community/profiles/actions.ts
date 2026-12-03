import { track } from '@/mocks/analytics'
import { db, updateUser } from '@/mocks/db'
import { assertProfileOwner, preserveProfileRevision, profileOf } from '@/mocks/member-profile'
import { MockError, mockAction } from '@/mocks/mock-action'

/** A 1584×396 JPEG fits well under this; anything bigger was not made by the cover picker. */
export const COVER_IMAGE_MAX_LENGTH = 400_000

/** The member sends a cover picture for the profile header, or removes it to go back to the ink band. */
export function updateProfileCover(userId: string, imageUrl: string | null) {
  return mockAction('panel-app.members.cover.update', { userId, imageUrl: imageUrl ? '(imagem)' : null }, () => {
    assertProfileOwner(userId)
    if (imageUrl !== null && (!imageUrl.startsWith('data:image/') || imageUrl.length > COVER_IMAGE_MAX_LENGTH)) {
      throw new MockError('Não foi possível usar esta imagem. Tente outra.')
    }
    const profile = profileOf(userId)
    preserveProfileRevision(userId, 'presentation', userId, 'update', { coverImageUrl: profile.coverImageUrl })
    db.set((state) => ({
      ...state,
      profiles: [...state.profiles.filter((p) => p.userId !== userId), { ...profile, coverImageUrl: imageUrl }],
    }))
    track('profile_cover_updated', { userId, removed: imageUrl === null })
    return { removed: imageUrl === null }
  })
}

/** A 400×400 JPEG fits well under this; anything bigger was not made by the photo picker. */
export const PHOTO_MAX_LENGTH = 200_000

/** The member changes their photo from the camera on their own profile; it is the account's photo. */
export function updateProfilePhoto(userId: string, photoUrl: string) {
  return mockAction('panel-app.members.photo.update', { userId, photoUrl: '(imagem)' }, () => {
    assertProfileOwner(userId)
    if (!photoUrl.startsWith('data:image/') || photoUrl.length > PHOTO_MAX_LENGTH) {
      throw new MockError('Não foi possível usar esta foto. Tente outra imagem.')
    }
    updateUser(userId, (user) => ({ ...user, photoUrl }))
    return { saved: true }
  })
}
