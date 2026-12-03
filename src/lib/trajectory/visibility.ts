import type { Visibility } from '@/mocks/db'

/** Who is reading the profile. The owner can read it as a member or a visitor would ("Ver como"). */
export type Viewer = 'owner' | 'member' | 'visitor'

export const visibilityOptions: { value: Visibility; label: string }[] = [
  { value: 'private', label: 'Privado' },
  { value: 'community', label: 'Comunidade' },
  { value: 'public', label: 'Público' },
]

export const viewerOptions: { value: Viewer; label: string; param: string | null }[] = [
  // As the member reads their own profile, then as the community and the public read it.
  { value: 'owner', label: 'Você', param: null },
  { value: 'member', label: 'Comunidade', param: 'membro' },
  { value: 'visitor', label: 'Público', param: 'visitante' },
]

export function canSee(visibility: Visibility, viewer: Viewer): boolean {
  if (viewer === 'owner') return true
  if (viewer === 'member') return visibility !== 'private'
  return visibility === 'public'
}
