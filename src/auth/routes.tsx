import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './context'

function Loading() {
  return (
    <div className="grid min-h-screen place-items-center font-semibold text-tinta/65" role="status">
      Carregando…
    </div>
  )
}

/** A página inicial exige login. */
export function RequireAuth() {
  const { status } = useAuth()

  if (status === 'loading') return <Loading />
  if (status === 'anonymous') return <Navigate to="/explorar" replace />
  return <Outlet />
}

/** Telas de entrada e cadastro: quem já entrou vai para o início. */
export function GuestOnly() {
  const { status } = useAuth()

  if (status === 'loading') return <Loading />
  if (status === 'authenticated') return <Navigate to="/" replace />
  return <Outlet />
}
