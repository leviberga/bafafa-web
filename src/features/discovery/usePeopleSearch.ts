import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { discoveryApi } from '../../lib/endpoints'

export function schedulePeopleSearch(value: string, onReady: (value: string) => void) {
  const query = value.trim()
  if (query.length < 2) {
    onReady('')
    return () => {}
  }
  const timer = setTimeout(() => onReady(query), 300)
  return () => clearTimeout(timer)
}

export function usePeopleSearch(value: string) {
  const [query, setQuery] = useState('')
  const input = value.trim()

  useEffect(() => schedulePeopleSearch(value, setQuery), [value])

  const results = useQuery({
    queryKey: ['discovery', 'people', query],
    queryFn: () => discoveryApi.people(query),
    enabled: query.length >= 2 && query === input,
  })

  return { results, hasMinimum: input.length >= 2, isWaiting: input !== query }
}
