import { Page, Locator } from '@playwright/test'

export class DashboardPage {
  readonly page: Page
  readonly heading: Locator
  readonly categoryFilter: Locator
  readonly toolCards: Locator
  readonly comparisonCharts: Locator
  readonly loadingIndicator: Locator

  constructor(page: Page) {
    this.page = page
    this.heading = page.getByRole('heading', { name: 'AI Coding Tools Popularity Dashboard' })
    this.categoryFilter = page.locator('button').filter({ hasText: /All Tools|Editor Integrated|CLI/ })
    this.toolCards = page.locator('[class*="rounded-lg"]').filter({ hasText: /GitHub Stars|VS Code Installs/ })
    this.comparisonCharts = page.getByRole('heading', { name: 'Comparison Charts' }).locator('..')
    this.loadingIndicator = page.locator('.animate-pulse')
  }

  async goto() {
    await this.page.goto('/')
  }

  async waitForDataLoaded() {
    // ローディングインジケーターが消えるか、データが表示されるのを待つ
    // どちらかが先に満たされれば成功
    await Promise.race([
      this.loadingIndicator.waitFor({ state: 'hidden', timeout: 30000 }),
      this.page.getByRole('heading', { name: 'Comparison Charts' }).waitFor({ state: 'visible', timeout: 30000 }),
    ])
  }

  async filterByCategory(category: 'All Tools' | 'Editor Integrated' | 'CLI') {
    await this.page.getByRole('button', { name: category }).click()
  }
}
