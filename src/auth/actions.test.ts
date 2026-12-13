import { beforeEach, describe, expect, it, vi } from 'vitest'
import { usePostActions } from '../features/feed/usePostActions'
import { useFollowAction } from '../features/profile/useFollowAction'
import type { PostCardData } from '../lib/types'

const mocks = vi.hoisted(() => ({
  status: 'anonymous' as 'anonymous' | 'authenticated' | 'loading',
  navigate: vi.fn(),
  like: vi.fn(),
  repost: vi.fn(),
  follow: vi.fn(),
}))

vi.mock('./context', () => ({ useAuth: () => ({ status: mocks.status }) }))
vi.mock('react-router-dom', () => ({
  useNavigate: () => mocks.navigate,
  useLocation: () => ({ pathname: '/perfil/ana', search: '', hash: '' }),
}))
vi.mock('../features/feed/queries', () => ({
  useToggleLike: () => ({ mutate: mocks.like, isPending: false }),
  useToggleRepost: () => ({ mutate: mocks.repost, isPending: false }),
}))
vi.mock('../features/profile/queries', () => ({
  useToggleFollow: () => ({ mutate: mocks.follow, isPending: false }),
}))

const post: PostCardData = {
  id: '123',
  author: { id: '1', handle: 'ana', displayName: 'Ana' },
  text: 'Olá',
  createdAt: '2026-01-01T00:00:00Z',
  engagement: { likeCount: 1, repostCount: 2, likedByMe: true, repostedByMe: false },
}

describe('ações de posts e perfis', () => {
  beforeEach(() => {
    mocks.status = 'anonymous'
    vi.clearAllMocks()
  })

  it.each(['like', 'repost', 'reply'] as const)('redireciona visitante ao tentar %s', (action) => {
    usePostActions(post)[action]()
    expect(mocks.navigate).toHaveBeenCalledWith('/entrar', { state: { from: '/perfil/ana' } })
    expect(mocks.like).not.toHaveBeenCalled()
    expect(mocks.repost).not.toHaveBeenCalled()
  })

  it('redireciona visitante ao seguir, mesmo sem estatísticas', () => {
    const action = useFollowAction('ana', false, false)
    expect(action.disabled).toBe(false)
    action.follow()
    expect(mocks.navigate).toHaveBeenCalledWith('/entrar', { state: { from: '/perfil/ana' } })
    expect(mocks.follow).not.toHaveBeenCalled()
  })

  it('mantém as ações autenticadas e seus parâmetros', () => {
    mocks.status = 'authenticated'
    const actions = usePostActions(post)
    actions.like()
    actions.repost()
    actions.reply()
    useFollowAction('ana', true, true).follow()
    expect(mocks.like).toHaveBeenCalledWith({ postId: '123', active: true })
    expect(mocks.repost).toHaveBeenCalledWith({ postId: '123', active: false })
    expect(mocks.navigate).toHaveBeenCalledWith('/post/123')
    expect(mocks.follow).toHaveBeenCalledWith(true)
    expect(useFollowAction('ana', false, false).disabled).toBe(true)
  })
})
