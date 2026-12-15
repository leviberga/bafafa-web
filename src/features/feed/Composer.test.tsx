import type { ComponentProps } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '../../auth/context'
import { ApiError } from '../../lib/api'
import { Composer } from './Composer'

const props = {
  label: 'Escreva um post',
  placeholder: 'Solte o verbo',
  buttonLabel: 'Publicar',
  pendingLabel: 'Publicando…',
  errorFallback: 'Confira o texto e tente de novo.',
}

const mutation: ComponentProps<typeof Composer>['mutation'] = {
  mutate: vi.fn(),
  isPending: false,
  isError: false,
  error: null,
}

function render(status: AuthContextValue['status'], currentMutation = mutation) {
  const auth: AuthContextValue = {
    status,
    account: status === 'authenticated' ? { id: '1', handle: 'ana', email: 'ana@example.test' } : null,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  }
  return renderToStaticMarkup(
    <MemoryRouter>
      <AuthContext.Provider value={auth}>
        <Composer {...props} mutation={currentMutation} />
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

describe('Composer', () => {
  it('oferece a ação de publicar ao visitante sem mostrar o formulário', () => {
    const html = render('anonymous')
    expect(html).toContain('>Publicar</button>')
    expect(html).not.toContain('<textarea')
    expect(render('loading')).toContain('disabled')
  })

  it('mostra o campo e impede a publicação de texto vazio', () => {
    const html = render('authenticated')
    expect(html).toContain('Escreva um post')
    expect(html).toContain('<textarea')
    expect(html).toContain('disabled')
    expect(html).toContain('>280</span>')
  })

  it('mostra o erro da publicação com orientação', () => {
    const html = render('authenticated', {
      ...mutation,
      isError: true,
      error: new ApiError(429, 'Limite', 30),
    })
    expect(html).toContain('role="alert"')
    expect(html).toContain('Tente de novo em 30 segundos.')
  })
})
