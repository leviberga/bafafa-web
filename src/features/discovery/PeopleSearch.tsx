import { useId, useState } from 'react'
import { describeError } from '../../lib/errors'
import { ProfileCard } from '../profile/ProfileCard'
import { usePeopleSearch } from './usePeopleSearch'

export function PeopleSearch() {
  const [value, setValue] = useState('')
  const id = useId()
  const { results, hasMinimum, isWaiting } = usePeopleSearch(value)

  return (
    <section aria-label="Busca de pessoas">
      <label htmlFor={id} className="block font-bold">Buscar pessoas</label>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Nome ou @usuário"
        autoComplete="off"
        className="mt-2 min-h-11 w-full rounded-md border border-tinta/30 bg-papel px-3 text-tinta"
      />
      {!hasMinimum ? <p className="mt-3 text-sm text-tinta/65">Digite pelo menos 2 caracteres.</p> : null}
      {hasMinimum && (isWaiting || results.isPending) ? (
        <p role="status" className="mt-3 text-sm text-tinta/65">Buscando pessoas…</p>
      ) : null}
      {hasMinimum && !isWaiting && results.isError ? (
        <div role="alert" className="mt-3 text-sm text-pitanga">
          <p>{describeError(results.error, 'Não foi possível buscar pessoas. Tente de novo.')}</p>
          <button type="button" onClick={() => void results.refetch()} className="min-h-11 font-bold underline">
            Tentar de novo
          </button>
        </div>
      ) : null}
      {hasMinimum && !isWaiting && results.isSuccess && results.data.length === 0 ? (
        <p className="mt-3 text-sm text-tinta/65">Nenhuma pessoa encontrada. Tente outra busca.</p>
      ) : null}
      {hasMinimum && !isWaiting && results.isSuccess
        ? results.data.map((profile) => <ProfileCard key={profile.id} profile={profile} />)
        : null}
    </section>
  )
}
