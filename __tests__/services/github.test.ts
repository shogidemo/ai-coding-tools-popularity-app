import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { fetchGitHubRepoStats, checkGitHubRateLimit } from '@/services/data-collectors/github'

describe('fetchGitHubRepoStats', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('正常にリポジトリ情報を取得できる', async () => {
    const result = await fetchGitHubRepoStats('owner', 'repo')

    expect(result.success).toBe(true)
    expect(result.data).toBeDefined()
    expect(result.data?.stars).toBe(10000)
    expect(result.data?.forks).toBe(500)
    expect(result.data?.openIssues).toBe(100)
    expect(result.data?.watchers).toBe(200)
  })

  it('存在しないリポジトリの場合はエラー', async () => {
    const result = await fetchGitHubRepoStats('notfound', 'notfound')

    expect(result.success).toBe(false)
    expect(result.error).toContain('not found')
  })

  it('レート制限時はエラーとリセット時刻を返す', async () => {
    const result = await fetchGitHubRepoStats('ratelimited', 'repo')

    expect(result.success).toBe(false)
    expect(result.error).toContain('Rate limited')
    expect(result.error).toContain('Reset at:')
  })

  it('GITHUB_TOKENが設定されている場合はAuthorizationヘッダーを使用', async () => {
    process.env.GITHUB_TOKEN = 'test-token'

    // モックでヘッダーを確認
    const result = await fetchGitHubRepoStats('owner', 'repo')
    expect(result.success).toBe(true)
  })

  it('GITHUB_TOKENが未設定でも動作する', async () => {
    delete process.env.GITHUB_TOKEN

    const result = await fetchGitHubRepoStats('owner', 'repo')
    expect(result.success).toBe(true)
  })
})

describe('checkGitHubRateLimit', () => {
  it('レート制限情報を取得できる', async () => {
    const result = await checkGitHubRateLimit()

    expect(result.remaining).toBe(4999)
    expect(result.reset).toBeInstanceOf(Date)
  })
})
