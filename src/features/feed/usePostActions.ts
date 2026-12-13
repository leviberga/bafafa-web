import { useNavigate } from 'react-router-dom'
import { useRequireAccount } from '../../auth/useRequireAccount'
import type { PostCardData } from '../../lib/types'
import { useToggleLike, useToggleRepost } from './queries'

export function usePostActions(post: PostCardData) {
  const like = useToggleLike()
  const repost = useToggleRepost()
  const { runWithAccount, isLoading } = useRequireAccount()
  const navigate = useNavigate()

  return {
    likePending: isLoading || like.isPending,
    repostPending: isLoading || repost.isPending,
    isLoading,
    like: () => runWithAccount(() => like.mutate({ postId: post.id, active: post.engagement.likedByMe })),
    repost: () => runWithAccount(() => repost.mutate({ postId: post.id, active: post.engagement.repostedByMe })),
    reply: () => runWithAccount(() => navigate(`/post/${post.id}`)),
  }
}
