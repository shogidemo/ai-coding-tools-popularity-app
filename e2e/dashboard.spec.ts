import { test, expect } from '@playwright/test'
import { DashboardPage } from './pages/dashboard.page'

test.describe('Dashboard E2E Tests', () => {
  let dashboard: DashboardPage

  test.beforeEach(async ({ page }) => {
    dashboard = new DashboardPage(page)
    await dashboard.goto()
  })

  test('ダッシュボードが正常に表示される', async () => {
    await expect(dashboard.heading).toBeVisible()
  })

  test('ダッシュボードのタイトルが正しい', async ({ page }) => {
    await expect(page).toHaveTitle(/AI Coding Tools/)
  })

  test('比較チャートセクションが表示される', async ({ page }) => {
    await dashboard.waitForDataLoaded()
    await expect(page.getByRole('heading', { name: 'Comparison Charts' })).toBeVisible()
  })

  test('All Toolsセクションが表示される', async ({ page }) => {
    await dashboard.waitForDataLoaded()
    await expect(page.getByRole('heading', { name: 'All Tools' })).toBeVisible()
  })
})
