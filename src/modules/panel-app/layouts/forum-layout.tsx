import { useDb } from '@/mocks/db'
import { AppLayout } from './app-layout'
import { PublicLayout } from './public-layout'

/**
 * Layout of the Mural, chosen by who reads it, like the public profile: a signed-in member reads it
 * inside the Hub, with its sidebar; a visitor reads it with the public top bar.
 */
export function ForumLayout() {
  const signedIn = useDb((db) => db.session !== null)
  return signedIn ? <AppLayout fullWidth /> : <PublicLayout />
}
