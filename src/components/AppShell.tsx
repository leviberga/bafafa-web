import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/context'
import { PeopleSearch } from '../features/discovery/PeopleSearch'
import { Suggestions } from '../features/discovery/Suggestions'
import { Avatar } from './Avatar'
import { Wordmark } from './Wordmark'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-md px-3 py-2 text-lg font-bold ${isActive ? 'bg-ipe text-tinta' : 'text-tinta/80 hover:bg-tinta/5'}`

const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-11 items-center rounded-md px-3 py-1.5 font-semibold ${isActive ? 'bg-ipe' : 'hover:bg-tinta/5'}`

export function AppShell() {
  const { account, status, logout } = useAuth()
  const location = useLocation()
  const from = location.pathname + location.search + location.hash
  const guestActions = (
    <>
      <Link to="/entrar" state={{ from }} className="flex min-h-11 items-center rounded-md px-3 font-semibold text-cobalto hover:bg-tinta/5">
        Entrar
      </Link>
      <Link to="/cadastro" state={{ from }} className="flex min-h-11 items-center rounded-md bg-cobalto px-3 font-bold text-white hover:bg-cobalto/90">
        Criar conta
      </Link>
    </>
  )

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[74rem]">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col justify-between overflow-y-auto border-r border-tinta/15 px-4 py-6 md:flex">
        <div className="flex flex-col gap-8">
          <Wordmark className="px-3 text-4xl" />
          <nav aria-label="Principal">
            <ul className="flex flex-col gap-1">
              {account ? (
                <li>
                  <NavLink to="/" end className={navLinkClass}>
                    Início
                  </NavLink>
                </li>
              ) : null}
              <li>
                <NavLink to="/explorar" className={navLinkClass}>
                  Explorar
                </NavLink>
              </li>
              <li>
                <NavLink to="/buscar" className={navLinkClass}>Buscar</NavLink>
              </li>
              {account ? (
                <li>
                  <NavLink to={`/perfil/${account.handle}`} className={navLinkClass}>
                    Perfil
                  </NavLink>
                </li>
              ) : null}
            </ul>
          </nav>
          <PeopleSearch />
        </div>

        {account ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3 px-3">
              <Avatar name={account.handle} seed={account.handle} size="sm" />
              <span className="min-w-0 truncate font-semibold">@{account.handle}</span>
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-md px-3 py-2 text-left font-semibold text-tinta/80 hover:bg-tinta/5"
            >
              Sair
            </button>
          </div>
        ) : status === 'anonymous' ? <div className="flex flex-col gap-2">{guestActions}</div> : null}
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-2 border-b border-tinta/15 bg-papel/95 px-4 py-3 backdrop-blur md:hidden">
          <Wordmark className="text-3xl" />
          <nav aria-label="Principal" className="flex flex-wrap items-center gap-1">
            {account ? (
              <>
                <NavLink to="/" end className={mobileLinkClass}>
                  Início
                </NavLink>
                <NavLink to="/explorar" className={mobileLinkClass}>
                  Explorar
                </NavLink>
                <NavLink to="/buscar" className={mobileLinkClass}>Buscar</NavLink>
                <NavLink to={`/perfil/${account.handle}`} className={mobileLinkClass}>
                  Perfil
                </NavLink>
                <button type="button" onClick={() => void logout()} className="min-h-11 rounded-md px-3 py-1.5 font-semibold hover:bg-tinta/5">
                  Sair
                </button>
              </>
            ) : status === 'anonymous' ? (
              <>
                <NavLink to="/explorar" className={mobileLinkClass}>Explorar</NavLink>
                <NavLink to="/buscar" className={mobileLinkClass}>Buscar</NavLink>
                {guestActions}
              </>
            ) : null}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-[40rem] md:min-h-screen md:border-r md:border-tinta/15">
          <Outlet />
        </main>
      </div>
      {status === 'authenticated' ? (
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 overflow-y-auto px-5 py-6 lg:block">
          <Suggestions />
        </aside>
      ) : null}
    </div>
  )
}
