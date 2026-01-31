import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { POST, GET } from '@/app/api/cron/collect/route'
import { prismaMock, resetPrismaMock } from '../../mocks/prisma'
import { NextRequest } from 'next/server'

// collectAllMetricsをモック
vi.mock('@/services/data-collectors', () => ({
  collectAllMetrics: vi.fn(),
}))

import { collectAllMetrics } from '@/services/data-collectors'

const mockedCollectAllMetrics = collectAllMetrics as ReturnType<typeof vi.fn>

function createRequest(headers: Record<string, string> = {}): NextRequest {
  return new NextRequest(new URL('/api/cron/collect', 'http://localhost:3000'), {
    method: 'POST',
    headers,
  })
}

describe('POST /api/cron/collect', () => {
  const originalEnv = process.env

  beforeEach(() => {
    resetPrismaMock()
    vi.clearAllMocks()
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('CRON_SECRET設定時、正しいトークンで認証成功', async () => {
    process.env.CRON_SECRET = 'test-secret'

    mockedCollectAllMetrics.mockResolvedValue([
      {
        toolId: 'cursor',
        date: new Date(),
        githubStars: 10000,
        githubForks: 500,
        errors: [],
      },
    ])

    prismaMock.tool.upsert.mockResolvedValue({} as never)
    prismaMock.dailyMetric.upsert.mockResolvedValue({
      id: '1',
      toolId: 'cursor',
      date: new Date(),
      githubStars: 10000,
      githubForks: 500,
      vscodeInstalls: null,
      npmDownloads: null,
      pypiDownloads: null,
    } as never)

    const request = createRequest({ authorization: 'Bearer test-secret' })
    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)
    expect(json.collected).toBe(1)
  })

  it('CRON_SECRET設定時、不正なトークンで401エラー', async () => {
    process.env.CRON_SECRET = 'test-secret'

    const request = createRequest({ authorization: 'Bearer wrong-token' })
    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(401)
    expect(json.error).toBe('Unauthorized')
  })

  it('CRON_SECRET設定時、トークンなしで401エラー', async () => {
    process.env.CRON_SECRET = 'test-secret'

    const request = createRequest({})
    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(401)
    expect(json.error).toBe('Unauthorized')
  })

  it('CRON_SECRET未設定時は認証をスキップ（既存動作）', async () => {
    delete process.env.CRON_SECRET

    mockedCollectAllMetrics.mockResolvedValue([])
    prismaMock.tool.upsert.mockResolvedValue({} as never)

    const request = createRequest({})
    const response = await POST(request)
    const json = await response.json()

    // 注: 現在の実装では認証がスキップされる（セキュリティ問題として後で修正）
    expect(response.status).toBe(200)
    expect(json.success).toBe(true)
  })

  it('データ収集とDB保存が正常に動作する', async () => {
    delete process.env.CRON_SECRET

    const collectedData = [
      {
        toolId: 'cursor',
        date: new Date(),
        githubStars: 10000,
        githubForks: 500,
        errors: [],
      },
      {
        toolId: 'aider',
        date: new Date(),
        githubStars: 5000,
        githubForks: 300,
        pypiDownloads: 10000,
        errors: [],
      },
    ]

    mockedCollectAllMetrics.mockResolvedValue(collectedData)
    prismaMock.tool.upsert.mockResolvedValue({} as never)
    prismaMock.dailyMetric.upsert.mockResolvedValue({
      id: 1,
      toolId: 'cursor',
      date: new Date(),
      createdAt: new Date(),
      githubStars: 10000,
      githubForks: 500,
      vscodeInstalls: null,
      npmDownloads: null,
      pypiDownloads: null,
    } as never)

    const request = createRequest({})
    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)
    expect(json.collected).toBe(2)
    expect(json.errors).toBe(0)
  })

  it('部分的なエラー発生時も処理を継続する', async () => {
    delete process.env.CRON_SECRET

    const collectedData = [
      {
        toolId: 'cursor',
        date: new Date(),
        githubStars: 10000,
        errors: ['GitHub: Rate limited'],
      },
      {
        toolId: 'aider',
        date: new Date(),
        githubStars: 5000,
        errors: [],
      },
    ]

    mockedCollectAllMetrics.mockResolvedValue(collectedData)
    prismaMock.tool.upsert.mockResolvedValue({} as never)
    prismaMock.dailyMetric.upsert.mockResolvedValue({
      id: 1,
      toolId: 'cursor',
      date: new Date(),
      createdAt: new Date(),
      githubStars: 10000,
      githubForks: null,
      vscodeInstalls: null,
      npmDownloads: null,
      pypiDownloads: null,
    } as never)

    const request = createRequest({})
    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)
    expect(json.collected).toBe(2)
    // detailsにエラー情報が含まれる
    const cursorResult = json.details.find((d: { toolId: string }) => d.toolId === 'cursor')
    expect(cursorResult.errors).toContain('GitHub: Rate limited')
  })

  it('DB保存エラー時もtoolIdごとにエラーを記録', async () => {
    delete process.env.CRON_SECRET

    mockedCollectAllMetrics.mockResolvedValue([
      {
        toolId: 'cursor',
        date: new Date(),
        githubStars: 10000,
        errors: [],
      },
    ])

    prismaMock.tool.upsert.mockResolvedValue({} as never)
    prismaMock.dailyMetric.upsert.mockRejectedValue(new Error('Unique constraint violation'))

    const request = createRequest({})
    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)
    expect(json.errors).toBe(1)
    expect(json.details[0].success).toBe(false)
    expect(json.details[0].errors).toContain('DB Error: Unique constraint violation')
  })

  it('GETリクエストはPOSTと同じ処理を実行する', async () => {
    delete process.env.CRON_SECRET

    mockedCollectAllMetrics.mockResolvedValue([])
    prismaMock.tool.upsert.mockResolvedValue({} as never)

    const request = new NextRequest(new URL('/api/cron/collect', 'http://localhost:3000'), {
      method: 'GET',
    })
    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)
  })

  it('collectAllMetricsがエラーを投げた場合は500エラー', async () => {
    delete process.env.CRON_SECRET

    prismaMock.tool.upsert.mockResolvedValue({} as never)
    mockedCollectAllMetrics.mockRejectedValue(new Error('Network error'))

    const request = createRequest({})
    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(500)
    expect(json.success).toBe(false)
    expect(json.error).toBe('Network error')
  })
})
