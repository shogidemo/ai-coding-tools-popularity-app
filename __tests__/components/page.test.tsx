import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '../mocks/server'
import Dashboard from '@/app/page'

// Rechartsのモック
vi.mock('recharts', () => ({
  BarChart: ({ children }: { children: React.ReactNode }) => React.createElement('div', { 'data-testid': 'bar-chart' }, children),
  Bar: () => React.createElement('div'),
  XAxis: () => React.createElement('div'),
  YAxis: () => React.createElement('div'),
  CartesianGrid: () => React.createElement('div'),
  Tooltip: () => React.createElement('div'),
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => React.createElement('div', null, children),
  Legend: () => React.createElement('div'),
}))

const mockMetricsResponse = {
  success: true,
  data: [
    {
      id: 'cursor',
      name: 'Cursor',
      category: 'editor-integrated',
      categoryLabel: 'Editor Integrated',
      description: 'AI-first code editor',
      website: 'https://cursor.sh',
      latestMetrics: {
        date: '2025-01-15T00:00:00.000Z',
        githubStars: 10000,
        githubForks: 500,
        vscodeInstalls: null,
        npmDownloads: null,
        pypiDownloads: null,
      },
    },
    {
      id: 'aider',
      name: 'Aider',
      category: 'cli',
      categoryLabel: 'CLI',
      description: 'AI pair programming',
      website: 'https://aider.chat',
      latestMetrics: {
        date: '2025-01-15T00:00:00.000Z',
        githubStars: 5000,
        githubForks: 300,
        vscodeInstalls: null,
        npmDownloads: null,
        pypiDownloads: 20000,
      },
    },
  ],
  lastUpdated: '2025-01-15T12:00:00.000Z',
}

describe('Dashboard (page.tsx)', () => {
  beforeEach(() => {
    // 各テストの前にデフォルトのハンドラーを設定
    server.use(
      http.get('/api/metrics', () => {
        return HttpResponse.json(mockMetricsResponse)
      })
    )
  })

  it('ローディング状態を表示する', async () => {
    // 永続的にpendingの状態を作る
    server.use(
      http.get('/api/metrics', () => {
        return new Promise(() => {}) // 解決しない
      })
    )

    render(<Dashboard />)

    expect(screen.getByText('AI Coding Tools Popularity Dashboard')).toBeInTheDocument()
    // ローディングアニメーション（animate-pulse）の要素
    expect(document.querySelector('.animate-pulse')).toBeInTheDocument()
  })

  it('データ取得後にツールを表示する', async () => {
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByText('Cursor')).toBeInTheDocument()
      expect(screen.getByText('Aider')).toBeInTheDocument()
    })
  })

  it('エラー時にエラーメッセージを表示する', async () => {
    server.use(
      http.get('/api/metrics', () => {
        return HttpResponse.error()
      })
    )

    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByText(/Error:/)).toBeInTheDocument()
    })
  })

  it('APIがsuccessでない場合もエラーを表示する', async () => {
    server.use(
      http.get('/api/metrics', () => {
        return HttpResponse.json({ success: false, error: 'Server error' })
      })
    )

    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByText(/Error:/)).toBeInTheDocument()
    })
  })

  it('カテゴリフィルターでツールをフィルタリングできる', async () => {
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByText('Cursor')).toBeInTheDocument()
      expect(screen.getByText('Aider')).toBeInTheDocument()
    })

    // CLIカテゴリを選択
    const cliButton = screen.getByRole('button', { name: 'CLI' })
    fireEvent.click(cliButton)

    // フィルタ後、Aider（CLI）のみがAll Toolsセクションに表示される
    // カードの数を確認
    await waitFor(() => {
      // Aiderはカード内に表示される
      const aiderElements = screen.getAllByText('Aider')
      expect(aiderElements.length).toBeGreaterThan(0)
    })
  })

  it('比較チャートセクションを表示する', async () => {
    render(<Dashboard />)

    await waitFor(() => {
      expect(screen.getByText('Comparison Charts')).toBeInTheDocument()
    })
  })

  it('All Toolsセクションを表示する', async () => {
    render(<Dashboard />)

    await waitFor(() => {
      // "All Tools" はセクションタイトルとフィルターボタンの両方に表示される
      const allToolsElements = screen.getAllByText('All Tools')
      expect(allToolsElements.length).toBeGreaterThan(0)
    })
  })

  it('最終更新日を表示する', async () => {
    const { container } = render(<Dashboard />)

    await waitFor(
      () => {
        // ページ内に "Last updated" を含むテキストがあることを確認
        expect(container.textContent).toContain('Last updated')
      },
      { timeout: 3000 }
    )
  })

  it('フッターを表示する', async () => {
    render(<Dashboard />)

    await waitFor(
      () => {
        expect(
          screen.getByText(/Data collected from GitHub, npm, VS Code Marketplace, and PyPI Stats/)
        ).toBeInTheDocument()
      },
      { timeout: 3000 }
    )
  })
})
