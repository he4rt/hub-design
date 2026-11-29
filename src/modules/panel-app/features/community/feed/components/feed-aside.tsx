import { MuralSummary } from '@/modules/panel-app/components/mural-summary'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import './feed-aside.css'

/**
 * POC B's column beside the Feed, about learning, not popularity: the next aulões, lives and
 * meetings from the mural. Finishing the profile stays in the side navigation; applications in the mural.
 */
export function FeedAside() {
  const account = useAccount()
  if (!account) return null
  return (
    <aside className="feed-aside" aria-label="Próximos encontros da He4rt">
      <MuralSummary />
    </aside>
  )
}
