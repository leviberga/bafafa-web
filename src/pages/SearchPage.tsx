import { PeopleSearch } from '../features/discovery/PeopleSearch'

export function SearchPage() {
  return (
    <>
      <h1 className="border-b border-tinta/15 px-4 py-4 text-xl font-extrabold">Buscar</h1>
      <div className="px-4 py-4"><PeopleSearch /></div>
    </>
  )
}
