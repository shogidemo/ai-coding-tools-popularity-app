import { describe, it, expect } from 'vitest'
import { fetchNpmDownloads, fetchNpmDownloadsRange } from '@/services/data-collectors/npm'

describe('fetchNpmDownloads', () => {
  it('正常にダウンロード数を取得できる', async () => {
    const result = await fetchNpmDownloads('test-package')

    expect(result.success).toBe(true)
    expect(result.data).toBeDefined()
    expect(result.data?.downloads).toBe(50000)
    expect(result.data?.package).toBe('test-package')
  })

  it('スコープ付きパッケージも取得できる', async () => {
    const result = await fetchNpmDownloads('@scope/package')

    expect(result.success).toBe(true)
    expect(result.data).toBeDefined()
    expect(result.data?.downloads).toBe(50000)
  })

  it('存在しないパッケージの場合はエラー', async () => {
    const result = await fetchNpmDownloads('notfound-package')

    expect(result.success).toBe(false)
    expect(result.error).toContain('not found')
  })

  it('期間を指定できる', async () => {
    const resultWeek = await fetchNpmDownloads('test-package', 'last-week')
    expect(resultWeek.success).toBe(true)

    const resultMonth = await fetchNpmDownloads('test-package', 'last-month')
    expect(resultMonth.success).toBe(true)
  })
})

describe('fetchNpmDownloadsRange', () => {
  it('日付範囲を指定してダウンロード数を取得できる', async () => {
    const result = await fetchNpmDownloadsRange('test-package', '2025-01-01', '2025-01-07')

    expect(result.success).toBe(true)
    expect(result.data).toBeDefined()
    expect(result.data?.downloads).toBe(50000)
  })

  it('存在しないパッケージの場合はエラー', async () => {
    const result = await fetchNpmDownloadsRange('notfound-package', '2025-01-01', '2025-01-07')

    expect(result.success).toBe(false)
    expect(result.error).toContain('not found')
  })
})
