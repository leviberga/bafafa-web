import { afterEach, describe, expect, it, vi } from 'vitest'
import { discoveryApi } from './endpoints'

const profile = {
  id: '1',
  handle: 'ana',
  displayName: 'Ana',
  bio: '',
  followedByMe: false,
}

afterEach(() => vi.unstubAllGlobals())

describe('endpoints de descoberta', () => {
  it.each([
    ['busca', () => discoveryApi.people('ana')],
    ['sugestões', () => discoveryApi.suggestions()],
  ])('extrai os perfis de items em %s', async (_label, load) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ items: [profile] }), { status: 200 }),
    ))
    await expect(load()).resolves.toEqual([profile])
  })

  it('informa erro quando a resposta não contém uma lista de perfis', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ items: null }), { status: 200 }),
    ))
    await expect(discoveryApi.suggestions()).rejects.toThrow('Resposta inválida da API de descoberta.')
  })
})
