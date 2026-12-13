import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../auth/context'
import { discoveryApi } from '../../lib/endpoints'
import { describeError } from '../../lib/errors'
import { ProfileCard } from '../profile/ProfileCard'

export function Suggestions() {
  const { status } = useAuth()
  const suggestions = useQuery({
    queryKey: ['discovery', 'suggestions'],
    queryFn: discoveryApi.suggestions,
    enabled: status === 'authenticated',
  })

  if (status !== 'authenticated') return null

  return (
    <section aria-label="Quem seguir">
      <h2 className="text-xl font-extrabold">Quem seguir</h2>
      {suggestions.isPending ? <p role="status" className="mt-3 text-tinta/65">Carregando sugestões…</p> : null}
      {suggestions.isError ? (
        <div role="alert" className="mt-3 text-pitanga">
          <p>{describeError(suggestions.error, 'Não foi possível carregar sugestões. Tente de novo.')}</p>
          <button type="button" onClick={() => void suggestions.refetch()} className="min-h-11 font-bold underline">
            Tentar de novo
          </button>
        </div>
      ) : null}
      {suggestions.isSuccess && suggestions.data.length === 0 ? (
        <p className="mt-3 text-tinta/65">Nenhuma sugestão por enquanto.</p>
      ) : null}
      {suggestions.data?.slice(0, 5).map((profile) => <ProfileCard key={profile.id} profile={profile} />)}
    </section>
  )
}
