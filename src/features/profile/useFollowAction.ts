import { useRequireAccount } from '../../auth/useRequireAccount'
import { useToggleFollow } from './queries'

export function useFollowAction(handle: string, following: boolean, hasStats: boolean) {
  const toggleFollow = useToggleFollow(handle)
  const { runWithAccount, isLoading, isAuthenticated } = useRequireAccount()

  return {
    toggleFollow,
    disabled: isLoading || (isAuthenticated && !hasStats) || toggleFollow.isPending,
    follow: () => runWithAccount(() => {
      if (hasStats) toggleFollow.mutate(following)
    }),
  }
}
