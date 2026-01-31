import { describe, it, expect } from 'vitest'
import { fetchPyPIDownloads, fetchPyPIOverallStats } from '@/services/data-collectors/pypi'

describe('fetchPyPIDownloads', () => {
  it('正常にダウンロード数を取得できる', async () => {
    const result = await fetchPyPIDownloads('aider-chat')

    expect(result.success).toBe(true)
    expect(result.data).toBeDefined()
    expect(result.data?.downloads).toBe(25000)
    expect(result.data?.package).toBe('aider-chat')
  })

  it('存在しないパッケージの場合はエラー', async () => {
    const result = await fetchPyPIDownloads('notfound-package')

    expect(result.success).toBe(false)
    expect(result.error).toContain('not found')
  })

  it('レート制限時はエラー', async () => {
    const result = await fetchPyPIDownloads('ratelimited-package')

    expect(result.success).toBe(false)
    expect(result.error).toContain('rate limited')
  })
})

describe('fetchPyPIOverallStats', () => {
  it('正常に全体のダウンロード数を取得できる', async () => {
    const result = await fetchPyPIOverallStats('aider-chat')

    expect(result.success).toBe(true)
    expect(result.data).toBeDefined()
    // モックは100000 + 50000 = 150000を返す
    expect(result.data?.downloads).toBe(150000)
    expect(result.data?.package).toBe('aider-chat')
  })

  it('存在しないパッケージの場合はエラー', async () => {
    const result = await fetchPyPIOverallStats('notfound-package')

    expect(result.success).toBe(false)
    expect(result.error).toContain('not found')
  })
})
