import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/context'
import { Avatar } from '../../components/Avatar'
import { describeError } from '../../lib/errors'
import type { ProfileCard as ProfileCardData } from '../../lib/types'
import { useFollowAction } from './useFollowAction'

export function ProfileCard({ profile }: { profile: ProfileCardData }) {
  const { account } = useAuth()
  const { toggleFollow, disabled, follow } = useFollowAction(profile.handle, profile.followedByMe, true)
  const isSelf = account?.handle.toLowerCase() === profile.handle.toLowerCase()

  return (
    <article className="flex gap-3 border-b border-tinta/15 py-4">
      <Link to={`/perfil/${profile.handle}`} tabIndex={-1} aria-hidden="true" className="shrink-0">
        <Avatar name={profile.displayName} seed={profile.handle} size="sm" />
      </Link>
      <div className="min-w-0 flex-1">
        <Link to={`/perfil/${profile.handle}`} className="block break-words font-bold hover:underline">
          {profile.displayName}
        </Link>
        <p className="break-all text-sm text-tinta/65">@{profile.handle}</p>
        {profile.bio ? <p className="mt-1 whitespace-pre-wrap break-words font-texto text-sm">{profile.bio}</p> : null}
        {!isSelf ? (
          <button
            type="button"
            aria-label={profile.followedByMe ? `Deixar de seguir @${profile.handle}` : `Seguir @${profile.handle}`}
            aria-pressed={profile.followedByMe}
            disabled={disabled}
            onClick={follow}
            className={`mt-2 min-h-11 rounded-md px-4 font-bold disabled:opacity-50 ${
              profile.followedByMe
                ? 'border-2 border-tinta hover:border-pitanga hover:text-pitanga'
                : 'bg-cobalto text-white hover:bg-cobalto/90'
            }`}
          >
            {profile.followedByMe ? 'Seguindo' : 'Seguir'}
          </button>
        ) : null}
        {toggleFollow.isError ? (
          <p role="alert" className="mt-2 font-semibold text-pitanga">
            {describeError(toggleFollow.error, 'Não foi possível atualizar. Tente de novo.')}
          </p>
        ) : null}
      </div>
    </article>
  )
}
