import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MetricCard } from '@/components/charts/metric-card'

const mockToolWithMetrics = {
  id: 'cursor',
  name: 'Cursor',
  category: 'editor-integrated',
  categoryLabel: 'Editor Integrated',
  description: 'AI-first code editor built on VS Code',
  website: 'https://cursor.sh',
  latestMetrics: {
    date: '2025-01-15T00:00:00.000Z',
    githubStars: 10000,
    githubForks: 500,
    vscodeInstalls: null,
    npmDownloads: null,
    pypiDownloads: null,
  },
}

const mockToolWithoutMetrics = {
  id: 'test-tool',
  name: 'Test Tool',
  category: 'cli',
  categoryLabel: 'CLI',
  description: 'Test description',
  website: null,
  latestMetrics: null,
}

describe('MetricCard', () => {
  it('ツール名と説明を表示する', () => {
    render(<MetricCard tool={mockToolWithMetrics} />)

    expect(screen.getByText('Cursor')).toBeInTheDocument()
    expect(screen.getByText('AI-first code editor built on VS Code')).toBeInTheDocument()
  })

  it('カテゴリバッジを表示する', () => {
    render(<MetricCard tool={mockToolWithMetrics} />)

    expect(screen.getByText('Editor Integrated')).toBeInTheDocument()
  })

  it('websiteがある場合はリンクとして表示', () => {
    render(<MetricCard tool={mockToolWithMetrics} />)

    const link = screen.getByRole('link', { name: 'Cursor' })
    expect(link).toHaveAttribute('href', 'https://cursor.sh')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('websiteがない場合はプレーンテキストとして表示', () => {
    render(<MetricCard tool={mockToolWithoutMetrics} />)

    expect(screen.getByText('Test Tool')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Test Tool' })).not.toBeInTheDocument()
  })

  it('メトリクスを正しくフォーマットして表示する', () => {
    render(<MetricCard tool={mockToolWithMetrics} />)

    // 10000は10.0Kとフォーマットされる
    expect(screen.getByText('10.0K')).toBeInTheDocument()
    // 500はそのまま表示
    expect(screen.getByText('500')).toBeInTheDocument()
  })

  it('100万以上の数値はMでフォーマットされる', () => {
    const toolWithLargeNumbers = {
      ...mockToolWithMetrics,
      latestMetrics: {
        ...mockToolWithMetrics.latestMetrics!,
        githubStars: 1500000,
      },
    }

    render(<MetricCard tool={toolWithLargeNumbers} />)

    expect(screen.getByText('1.5M')).toBeInTheDocument()
  })

  it('nullのメトリクスは表示されない', () => {
    render(<MetricCard tool={mockToolWithMetrics} />)

    // GitHub Stars, Forksは表示される
    expect(screen.getByText('GitHub Stars')).toBeInTheDocument()
    expect(screen.getByText('GitHub Forks')).toBeInTheDocument()

    // nullのメトリクスは表示されない
    expect(screen.queryByText('VS Code Installs')).not.toBeInTheDocument()
    expect(screen.queryByText(/npm Downloads/)).not.toBeInTheDocument()
    expect(screen.queryByText(/PyPI Downloads/)).not.toBeInTheDocument()
  })

  it('メトリクスがない場合はメッセージを表示', () => {
    render(<MetricCard tool={mockToolWithoutMetrics} />)

    expect(screen.getByText('No metrics available yet')).toBeInTheDocument()
  })

  it('最終更新日を表示する', () => {
    render(<MetricCard tool={mockToolWithMetrics} />)

    expect(screen.getByText(/Last updated:/)).toBeInTheDocument()
  })
})
