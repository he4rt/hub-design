import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { FormMessage } from '@/components/form-message'
import { NotFound } from '@/components/not-found'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { useDebugActions } from '@/debug/use-debug-actions'
import { db, newId, useDb } from '@/mocks/db'
import { useAccount } from '@/modules/panel-app/hooks/use-account'
import { canCommentOn, canManagePost } from '../actions'
import { PostCard, type Notice } from '../components/post-card'

/**
 * One publication with its whole conversation, in the order it was written. The Feed's comment
 * stack opens it at the conversation; it ends there, without loading more by itself.
 */
export default function FeedShow() {
  const { postId } = useParams()
  const account = useAccount()
  const post = useDb((state) => state.feedPosts.find((p) => p.id === postId))
  const users = useDb((state) => state.users)
  const [notice, setNotice] = useState<Notice | null>(null)

  useDebugActions('Publicação', [
    {
      label: 'Gerar 25 comentários',
      run: () => {
        const others = db.get().users.filter((u) => u.id !== account?.id && u.onboardedAt)
        if (!post || others.length === 0) return
        const now = Date.now()
        const made = Array.from({ length: 25 }, (_, i) => ({
          id: newId(),
          postId: post.id,
          userId: others[i % others.length].id,
          body: `Comentário gerado ${i + 1}: anotei para estudar também, obrigado por compartilhar o que funcionou.`,
          createdAt: new Date(now - (25 - i) * 60_000).toISOString(),
          editedAt: null,
          deletedAt: null,
          removal: null,
        }))
        db.set((s) => ({ ...s, feedComments: [...s.feedComments, ...made] }))
      },
    },
    {
      label: 'Esvaziar a conversa',
      run: () => {
        if (!post) return
        db.set((s) => ({ ...s, feedComments: s.feedComments.filter((c) => c.postId !== post.id) }))
      },
    },
    {
      label: 'A publicação é excluída',
      description: 'Quem não é o autor passa a ver “Página não encontrada”.',
      run: () => {
        if (!post) return
        const deletedAt = new Date().toISOString()
        db.set((s) => ({ ...s, feedPosts: s.feedPosts.map((p) => (p.id === post.id ? { ...p, deletedAt } : p)) }))
      },
    },
  ])

  if (!account) return null
  // A deleted or unshared publication looks like a missing one, except to its author.
  if (!post || !(canCommentOn(post) || canManagePost(post, account.id))) return <NotFound />

  return (
    <>
      <PageHeader
        title="Publicação"
        actions={
          <Button asChild variant="secondary">
            <Link to="/app">Voltar ao Feed</Link>
          </Button>
        }
      />
      <FormMessage tone={notice?.tone ?? 'success'}>{notice?.text}</FormMessage>
      <div id="comentarios">
        <PostCard
          post={post}
          author={users.find((u) => u.id === post.userId)}
          viewerId={account.id}
          onNotice={setNotice}
          full
        />
      </div>
    </>
  )
}
