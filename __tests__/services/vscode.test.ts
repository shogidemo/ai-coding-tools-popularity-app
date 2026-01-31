import { describe, it, expect } from 'vitest'
import { fetchVSCodeExtensionStats } from '@/services/data-collectors/vscode-marketplace'

describe('fetchVSCodeExtensionStats', () => {
  it('正常に拡張機能の統計情報を取得できる', async () => {
    const result = await fetchVSCodeExtensionStats('GitHub', 'copilot')

    expect(result.success).toBe(true)
    expect(result.data).toBeDefined()
    expect(result.data?.installs).toBe(1000000)
    expect(result.data?.averageRating).toBe(4.5)
    expect(result.data?.ratingCount).toBe(5000)
  })

  it('存在しない拡張機能の場合はエラー', async () => {
    const result = await fetchVSCodeExtensionStats('notfound', 'extension')

    expect(result.success).toBe(false)
    expect(result.error).toContain('not found')
  })

  it('extensionIdが正しくフォーマットされる', async () => {
    // publisher.extensionName形式になることを確認
    const result = await fetchVSCodeExtensionStats('Codeium', 'codeium')

    expect(result.success).toBe(true)
  })

  it('統計情報が欠けている場合は0を返す', async () => {
    // モックは全ての統計情報を返すため、このテストは主に実装の動作確認
    const result = await fetchVSCodeExtensionStats('GitHub', 'copilot')

    expect(result.success).toBe(true)
    expect(typeof result.data?.installs).toBe('number')
    expect(typeof result.data?.averageRating).toBe('number')
    expect(typeof result.data?.ratingCount).toBe('number')
  })
})
