import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '@/app/api/metrics/route'
import { prismaMock, resetPrismaMock } from '../mocks/prisma'
import { TOOL_DEFINITIONS, CATEGORY_LABELS } from '@/lib/tool-definitions'

describe('GET /api/metrics', () => {
  beforeEach(() => {
    resetPrismaMock()
  })

  it('ツールとメトリクスを正常に取得できる', async () => {
    const mockTools = [
      {
        id: 'cursor',
        name: 'Cursor',
        category: 'editor-integrated',
        description: 'AI-first code editor',
        website: 'https://cursor.sh',
        metrics: [
          {
            id: '1',
            toolId: 'cursor',
            date: new Date('2025-01-15'),
            githubStars: 10000,
            githubForks: 500,
            vscodeInstalls: null,
            npmDownloads: null,
            pypiDownloads: null,
          },
        ],
      },
    ]

    prismaMock.tool.findMany.mockResolvedValue(mockTools as never)

    const response = await GET()
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)
    expect(json.data).toHaveLength(1)
    expect(json.data[0].id).toBe('cursor')
    expect(json.data[0].latestMetrics.githubStars).toBe(10000)
  })

  it('DBが空の場合はフォールバックデータを返す', async () => {
    prismaMock.tool.findMany.mockResolvedValue([])

    const response = await GET()
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)
    expect(json.data.length).toBe(TOOL_DEFINITIONS.length)
    expect(json.message).toBe('No metrics collected yet. Run /api/cron/collect to populate.')
    // フォールバックデータはlatestMetricsがnull
    expect(json.data[0].latestMetrics).toBeNull()
  })

  it('ツールにメトリクスがない場合はlatestMetricsがnull', async () => {
    const mockTools = [
      {
        id: 'cursor',
        name: 'Cursor',
        category: 'editor-integrated',
        description: 'AI-first code editor',
        website: 'https://cursor.sh',
        metrics: [], // メトリクスなし
      },
    ]

    prismaMock.tool.findMany.mockResolvedValue(mockTools as never)

    const response = await GET()
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)
    expect(json.data[0].latestMetrics).toBeNull()
  })

  it('カテゴリラベルが正しく設定される', async () => {
    const mockTools = [
      {
        id: 'cursor',
        name: 'Cursor',
        category: 'editor-integrated',
        description: 'AI-first code editor',
        website: 'https://cursor.sh',
        metrics: [],
      },
      {
        id: 'aider',
        name: 'Aider',
        category: 'cli',
        description: 'AI pair programming',
        website: 'https://aider.chat',
        metrics: [],
      },
    ]

    prismaMock.tool.findMany.mockResolvedValue(mockTools as never)

    const response = await GET()
    const json = await response.json()

    expect(json.data[0].categoryLabel).toBe(CATEGORY_LABELS['editor-integrated'])
    expect(json.data[1].categoryLabel).toBe(CATEGORY_LABELS['cli'])
  })

  it('DBエラー時は500エラーを返す', async () => {
    prismaMock.tool.findMany.mockRejectedValue(new Error('Database connection failed'))

    const response = await GET()
    const json = await response.json()

    expect(response.status).toBe(500)
    expect(json.success).toBe(false)
    expect(json.error).toBe('Database connection failed')
  })
})
