import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useRequireAccount } from './useRequireAccount'

const mocks = vi.hoisted(() => ({
  status: 'anonymous' as 'anonymous' | 'authenticated' | 'loading',
  navigate: vi.fn(),
}))

vi.mock('./context', () => ({ useAuth: () => ({ status: mocks.status }) }))
vi.mock('react-router-dom', () => ({
  useNavigate: () => mocks.navigate,
  useLocation: () => ({ pathname: '/perfil/ana', search: '?aba=posts', hash: '#post' }),
}))

describe('ações que exigem conta', () => {
  beforeEach(() => {
    mocks.status = 'anonymous'
    mocks.navigate.mockReset()
  })

  it('impede a publicação de visitantes e preserva a origem', () => {
    const publish = vi.fn()
    const { runWithAccount } = useRequireAccount()
    runWithAccount(publish)

    expect(publish).not.toHaveBeenCalled()
    expect(mocks.navigate).toHaveBeenCalledWith('/entrar', {
      state: { from: '/perfil/ana?aba=posts#post' },
    })
  })

  it('permite a ação autenticada sem redirecionar', () => {
    mocks.status = 'authenticated'
    const action = vi.fn()
    const { runWithAccount } = useRequireAccount()
    runWithAccount(action)
    expect(action).toHaveBeenCalledOnce()
    expect(mocks.navigate).not.toHaveBeenCalled()
  })

  it('aguarda a restauração sem executar ação nem redirecionar', () => {
    mocks.status = 'loading'
    const { runWithAccount, isLoading } = useRequireAccount()
    const action = vi.fn()
    expect(isLoading).toBe(true)
    runWithAccount(action)
    expect(action).not.toHaveBeenCalled()
    expect(mocks.navigate).not.toHaveBeenCalled()
  })
})
