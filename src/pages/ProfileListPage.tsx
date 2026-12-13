import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ProfileCard } from '../features/profile/ProfileCard'
import { useProfileList } from '../features/profile/queries'
import { describeError } from '../lib/errors'

export function ProfileListPage({ kind }: { kind: 'followers' | 'following' }) {
  const { handle = '' } = useParams()
  const list = useProfileList(handle, kind)
  const sentinel = useRef<HTMLDivElement>(null)
  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = list
  const title = kind === 'followers' ? 'Seguidores' : 'Seguindo'

  useEffect(() => {
    const node = sentinel.current
    if (!node || !hasNextPage || isFetchNextPageError) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting && !isFetchingNextPage) void fetchNextPage()
    }, { rootMargin: '400px' })
    observer.observe(node)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage])

  const profiles = list.data?.pages.flatMap((page) => page.items) ?? []

  return (
    <>
      <header className="border-b border-tinta/15 px-4 py-4">
        <Link to={`/perfil/${handle}`} className="font-semibold text-cobalto hover:underline">Voltar ao perfil de @{handle}</Link>
        <h1 className="mt-2 text-xl font-extrabold">{title}</h1>
      </header>
      <div className="px-4">
        {list.isPending ? <p role="status" className="py-10 text-center text-tinta/65">Carregando pessoas…</p> : null}
        {list.isError ? (
          <div role="alert" className="py-6 text-center text-pitanga">
            <p>{describeError(list.error, 'Não foi possível carregar as pessoas. Tente de novo.')}</p>
            <button type="button" onClick={() => void (isFetchNextPageError ? fetchNextPage() : list.refetch())} className="min-h-11 font-bold underline">
              Tentar de novo
            </button>
          </div>
        ) : null}
        {list.isSuccess && profiles.length === 0 && !hasNextPage ? (
          <p className="py-10 text-center text-tinta/65">
            {kind === 'followers' ? 'Este perfil ainda não tem seguidores.' : 'Este perfil ainda não segue ninguém.'}
          </p>
        ) : null}
        {profiles.map((profile) => <ProfileCard key={profile.id} profile={profile} />)}
        <div ref={sentinel} aria-hidden="true" />
        {isFetchingNextPage ? <p role="status" className="py-6 text-center text-tinta/65">Carregando mais…</p> : null}
      </div>
    </>
  )
}
