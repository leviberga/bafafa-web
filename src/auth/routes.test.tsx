import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Navigate, Outlet } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from '../App'
import { AuthContext, type AuthContextValue, type Status } from './context'
import { GuestOnly, RequireAuth } from './routes'

function auth(status: Status): AuthContextValue {
  return {
    status,
    account: null,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  }
}

function render(path: string, status: Status) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <AuthContext.Provider value={auth(status)}>
          <App />
        </AuthContext.Provider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('rotas', () => {
  it.each([
    ['/explorar', 'Explorar'],
    ['/perfil/ana', 'Carregando o perfil'],
    ['/post/123', 'Carregando o post'],
  ])('renderiza %s durante a restauração', (path, content) => {
    expect(render(path, 'loading')).toContain(content)
  })

  it('mostra ações de visitante sem mostrar sair', () => {
    const html = render('/explorar', 'anonymous')
    expect(html).toContain('Entrar')
    expect(html).toContain('Criar conta')
    expect(html).not.toContain('>Sair<')
  })
})

describe('guardas de rota', () => {
  it('mantém a home protegida e as telas de entrada exclusivas para visitantes', () => {
    // Os elementos das guardas são inspecionados com o contexto real em uma renderização de teste.
    let protectedResult: ReturnType<typeof RequireAuth> | undefined
    let guestResult: ReturnType<typeof GuestOnly> | undefined
    function Inspect() {
      protectedResult = RequireAuth()
      guestResult = GuestOnly()
      return null
    }
    const inspect = (status: Status) => renderToStaticMarkup(
      <MemoryRouter>
        <AuthContext.Provider value={auth(status)}><Inspect /></AuthContext.Provider>
      </MemoryRouter>,
    )
    inspect('anonymous')
    expect(protectedResult?.type).toBe(Navigate)
    expect(protectedResult?.props).toMatchObject({ to: '/explorar', replace: true })
    expect(guestResult?.type).toBe(Outlet)
    inspect('authenticated')
    expect(protectedResult?.type).toBe(Outlet)
    expect(guestResult?.type).toBe(Navigate)
    expect(guestResult?.props).toMatchObject({ to: '/', replace: true })
    inspect('loading')
    expect(protectedResult?.type).not.toBe(Navigate)
    expect(protectedResult?.type).not.toBe(Outlet)
    expect(guestResult?.type).not.toBe(Navigate)
    expect(guestResult?.type).not.toBe(Outlet)
  })
})
