import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './context'

export function useRequireAccount() {
  const { status } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  function runWithAccount(action: () => void) {
    if (status === 'authenticated') {
      action()
      return
    }
    if (status === 'anonymous') {
      navigate('/entrar', { state: { from: location.pathname + location.search + location.hash } })
    }
  }

  return { runWithAccount, isLoading: status === 'loading', isAuthenticated: status === 'authenticated' }
}
