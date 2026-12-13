import { beforeEach, describe, expect, it, vi } from 'vitest'
import { usePeopleSearch } from './usePeopleSearch'

const mocks = vi.hoisted(() => ({
  query: '',
  options: { enabled: false, queryFn: () => Promise.resolve([]) },
  people: vi.fn(),
}))

vi.mock('react', () => ({
  useState: () => [mocks.query, vi.fn()],
  useEffect: vi.fn(),
}))
vi.mock('@tanstack/react-query', () => ({
  useQuery: (options: typeof mocks.options) => {
    mocks.options = options
    return {}
  },
}))
vi.mock('../../lib/endpoints', () => ({ discoveryApi: { people: mocks.people } }))

describe('consulta da busca', () => {
  beforeEach(() => {
    mocks.query = ''
    mocks.people.mockReset()
  })

  it('não habilita a consulta com menos de dois caracteres nem com o valor anterior', () => {
    usePeopleSearch('a')
    expect(mocks.options.enabled).toBe(false)
    mocks.query = 'ana'
    usePeopleSearch('a')
    expect(mocks.options.enabled).toBe(false)
    usePeopleSearch('anab')
    expect(mocks.options.enabled).toBe(false)
    expect(mocks.people).not.toHaveBeenCalled()
  })

  it('habilita a consulta somente após o termo debounced coincidir', () => {
    mocks.query = 'ana'
    usePeopleSearch(' ana ')
    expect(mocks.options.enabled).toBe(true)
    mocks.options.queryFn()
    expect(mocks.people).toHaveBeenCalledWith('ana')
  })
})
