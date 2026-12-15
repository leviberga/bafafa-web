import { expect, test } from '@playwright/test'

test('visitante entra e curte um post no explorar', async ({ page }) => {
  const post = {
    kind: 'POST',
    repostedBy: null,
    post: {
      id: 'post-1',
      author: { id: 'author-1', handle: 'ana', displayName: 'Ana' },
      text: 'Um post para explorar',
      createdAt: '2026-01-01T12:00:00Z',
      engagement: { likeCount: 2, repostCount: 0, likedByMe: false, repostedByMe: false },
    },
  }

  await page.route('**/api/v1/**', async (route) => {
    const request = route.request()
    const path = new URL(request.url()).pathname
    if (path === '/api/v1/auth/refresh') {
      await route.fulfill({ status: 401, json: { detail: 'Sem sessão' } })
    } else if (path === '/api/v1/timeline/explore' || path === '/api/v1/timeline/home') {
      await route.fulfill({ json: { items: [post], nextCursor: null } })
    } else if (path === '/api/v1/auth/login') {
      expect(request.method()).toBe('POST')
      expect(request.postDataJSON()).toEqual({ identifier: 'ana', password: 'senha-de-teste' })
      await route.fulfill({ json: { accessToken: 'token-de-teste' } })
    } else if (path === '/api/v1/auth/me') {
      await route.fulfill({ json: { id: 'user-1', handle: 'ana', email: 'ana@example.test' } })
    } else if (path === '/api/v1/discovery/suggestions') {
      await route.fulfill({ json: { items: [] } })
    } else if (path === '/api/v1/posts/post-1/like') {
      expect(request.method()).toBe('PUT')
      expect(request.headers().authorization).toBe('Bearer token-de-teste')
      await route.fulfill({ status: 204 })
    } else {
      await route.fulfill({ status: 500, json: { detail: `Rota não simulada: ${path}` } })
    }
  })

  await page.goto('/explorar')
  await expect(page.getByText('Um post para explorar')).toBeVisible()
  await page.getByRole('button', { name: 'Curtir', exact: true }).click()
  await expect(page).toHaveURL(/\/entrar$/)
  await page.getByLabel('E-mail ou @usuário').fill('@ana')
  await page.getByLabel('Senha').fill('senha-de-teste')
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible()
  await page.getByRole('link', { name: 'Explorar', exact: true }).click()
  await expect(page).toHaveURL(/\/explorar$/)
  await expect(page.getByText('Um post para explorar')).toBeVisible()
  const likeRequest = page.waitForRequest((request) =>
    new URL(request.url()).pathname === '/api/v1/posts/post-1/like',
  )
  await page.getByRole('button', { name: 'Curtir', exact: true }).click()
  await likeRequest
  await expect(page.getByRole('button', { name: 'Descurtir', exact: true })).toHaveText('3')
})
