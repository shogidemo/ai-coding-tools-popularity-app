import { test, expect } from '@playwright/test'

test.describe('API E2E Tests', () => {
  test('GET /api/metrics が正常なレスポンスを返す', async ({ request }) => {
    const response = await request.get('/api/metrics')
    expect(response.ok()).toBeTruthy()

    const json = await response.json()
    expect(json.success).toBe(true)
    expect(Array.isArray(json.data)).toBe(true)
  })

  test('GET /api/timeseries が正常なレスポンスを返す', async ({ request }) => {
    const response = await request.get('/api/timeseries')
    expect(response.ok()).toBeTruthy()

    const json = await response.json()
    expect(json.success).toBe(true)
  })
})
