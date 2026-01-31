import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '@/app/api/timeseries/route'
import { prismaMock, resetPrismaMock } from '../mocks/prisma'
import { NextRequest } from 'next/server'

function createRequest(url: string): NextRequest {
  return new NextRequest(new URL(url, 'http://localhost:3000'))
}

describe('GET /api/timeseries', () => {
  beforeEach(() => {
    resetPrismaMock()
  })

  it('日付範囲を指定して時系列データを取得できる', async () => {
    const mockMetrics = [
      {
        id: '1',
        toolId: 'cursor',
        date: new Date('2025-01-10'),
        githubStars: 10000,
        githubForks: 500,
        vscodeInstalls: null,
        npmDownloads: null,
        pypiDownloads: null,
        tool: {
          id: 'cursor',
          name: 'Cursor',
          category: 'editor-integrated',
        },
      },
      {
        id: '2',
        toolId: 'cursor',
        date: new Date('2025-01-11'),
        githubStars: 10100,
        githubForks: 505,
        vscodeInstalls: null,
        npmDownloads: null,
        pypiDownloads: null,
        tool: {
          id: 'cursor',
          name: 'Cursor',
          category: 'editor-integrated',
        },
      },
    ]

    prismaMock.dailyMetric.findMany.mockResolvedValue(mockMetrics as never)

    const request = createRequest('/api/timeseries?from=2025-01-10&to=2025-01-15')
    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)
    expect(json.from).toBe('2025-01-10')
    expect(json.to).toBe('2025-01-15')
    expect(json.data.cursor).toBeDefined()
    expect(json.data.cursor.data).toHaveLength(2)
  })

  it('toolIdsでフィルタできる', async () => {
    const mockMetrics = [
      {
        id: '1',
        toolId: 'cursor',
        date: new Date('2025-01-10'),
        githubStars: 10000,
        githubForks: 500,
        vscodeInstalls: null,
        npmDownloads: null,
        pypiDownloads: null,
        tool: {
          id: 'cursor',
          name: 'Cursor',
          category: 'editor-integrated',
        },
      },
    ]

    prismaMock.dailyMetric.findMany.mockResolvedValue(mockMetrics as never)

    const request = createRequest('/api/timeseries?toolIds=cursor,aider')
    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)

    // Prismaが正しいパラメータで呼ばれたか確認
    expect(prismaMock.dailyMetric.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          toolId: { in: ['cursor', 'aider'] },
        }),
      })
    )
  })

  it('パラメータなしの場合は過去30日分を返す', async () => {
    prismaMock.dailyMetric.findMany.mockResolvedValue([])

    const request = createRequest('/api/timeseries')
    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)

    // 日付範囲が30日であることを確認
    const from = new Date(json.from)
    const to = new Date(json.to)
    const diffDays = Math.round((to.getTime() - from.getTime()) / (24 * 60 * 60 * 1000))
    expect(diffDays).toBe(30)
  })

  it('複数ツールのデータをツールIDでグループ化する', async () => {
    const mockMetrics = [
      {
        id: '1',
        toolId: 'cursor',
        date: new Date('2025-01-10'),
        githubStars: 10000,
        githubForks: 500,
        vscodeInstalls: null,
        npmDownloads: null,
        pypiDownloads: null,
        tool: {
          id: 'cursor',
          name: 'Cursor',
          category: 'editor-integrated',
        },
      },
      {
        id: '2',
        toolId: 'aider',
        date: new Date('2025-01-10'),
        githubStars: 5000,
        githubForks: 300,
        vscodeInstalls: null,
        npmDownloads: null,
        pypiDownloads: 10000,
        tool: {
          id: 'aider',
          name: 'Aider',
          category: 'cli',
        },
      },
    ]

    prismaMock.dailyMetric.findMany.mockResolvedValue(mockMetrics as never)

    const request = createRequest('/api/timeseries')
    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.data.cursor).toBeDefined()
    expect(json.data.aider).toBeDefined()
    expect(json.data.cursor.tool.name).toBe('Cursor')
    expect(json.data.aider.tool.name).toBe('Aider')
  })

  it('データがない場合は空のオブジェクトを返す', async () => {
    prismaMock.dailyMetric.findMany.mockResolvedValue([])

    const request = createRequest('/api/timeseries?from=2020-01-01&to=2020-01-10')
    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)
    expect(json.data).toEqual({})
  })

  it('DBエラー時は500エラーを返す', async () => {
    prismaMock.dailyMetric.findMany.mockRejectedValue(new Error('Database error'))

    const request = createRequest('/api/timeseries')
    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(500)
    expect(json.success).toBe(false)
    expect(json.error).toBe('Database error')
  })
})
