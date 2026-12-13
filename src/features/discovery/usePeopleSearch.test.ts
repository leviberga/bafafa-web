import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { schedulePeopleSearch } from './usePeopleSearch'

describe('busca de pessoas', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('espera 300 ms após a última digitação', () => {
    const search = vi.fn()
    const cancel = schedulePeopleSearch('an', search)
    vi.advanceTimersByTime(299)
    expect(search).not.toHaveBeenCalled()
    cancel()
    schedulePeopleSearch(' ana ', search)
    vi.advanceTimersByTime(299)
    expect(search).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(search).toHaveBeenCalledOnce()
    expect(search).toHaveBeenCalledWith('ana')
  })

  it('não agenda buscas com menos de dois caracteres úteis', () => {
    const search = vi.fn()
    schedulePeopleSearch(' a ', search)
    expect(search).toHaveBeenCalledWith('')
    vi.advanceTimersByTime(300)
    expect(search).toHaveBeenCalledOnce()
    expect(vi.getTimerCount()).toBe(0)
  })
})
