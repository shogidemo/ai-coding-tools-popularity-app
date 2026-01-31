import { describe, it, expect, vi, beforeEach } from 'vitest'
import { collectMetricsForTool, collectAllMetrics } from '@/services/data-collectors'
import type { ToolDefinition } from '@/lib/tool-definitions'

describe('collectMetricsForTool', () => {
  it('GitHubデータソースがある場合はGitHub統計を収集', async () => {
    const tool: ToolDefinition = {
      id: 'test-tool',
      name: 'Test Tool',
      category: 'cli',
      description: 'Test',
      website: 'https://test.com',
      dataSources: {
        github: {
          owner: 'test',
          repo: 'test',
        },
      },
    }

    const result = await collectMetricsForTool(tool)

    expect(result.toolId).toBe('test-tool')
    expect(result.githubStars).toBe(10000)
    expect(result.githubForks).toBe(500)
    expect(result.errors).toHaveLength(0)
  })

  it('npmデータソースがある場合はnpmダウンロード数を収集', async () => {
    const tool: ToolDefinition = {
      id: 'test-tool',
      name: 'Test Tool',
      category: 'cli',
      description: 'Test',
      website: 'https://test.com',
      dataSources: {
        npm: {
          packageName: 'test-package',
        },
      },
    }

    const result = await collectMetricsForTool(tool)

    expect(result.toolId).toBe('test-tool')
    expect(result.npmDownloads).toBe(50000)
    expect(result.errors).toHaveLength(0)
  })

  it('VS Codeデータソースがある場合はVS Code統計を収集', async () => {
    const tool: ToolDefinition = {
      id: 'test-tool',
      name: 'Test Tool',
      category: 'editor-integrated',
      description: 'Test',
      website: 'https://test.com',
      dataSources: {
        vscodeMarketplace: {
          publisher: 'Test',
          extensionName: 'test',
        },
      },
    }

    const result = await collectMetricsForTool(tool)

    expect(result.toolId).toBe('test-tool')
    expect(result.vscodeInstalls).toBe(1000000)
    expect(result.errors).toHaveLength(0)
  })

  it('PyPIデータソースがある場合はPyPIダウンロード数を収集', async () => {
    const tool: ToolDefinition = {
      id: 'test-tool',
      name: 'Test Tool',
      category: 'cli',
      description: 'Test',
      website: 'https://test.com',
      dataSources: {
        pypi: {
          packageName: 'test-package',
        },
      },
    }

    const result = await collectMetricsForTool(tool)

    expect(result.toolId).toBe('test-tool')
    expect(result.pypiDownloads).toBe(25000)
    expect(result.errors).toHaveLength(0)
  })

  it('複数のデータソースがある場合はすべて収集', async () => {
    const tool: ToolDefinition = {
      id: 'test-tool',
      name: 'Test Tool',
      category: 'cli',
      description: 'Test',
      website: 'https://test.com',
      dataSources: {
        github: {
          owner: 'test',
          repo: 'test',
        },
        npm: {
          packageName: 'test-package',
        },
      },
    }

    const result = await collectMetricsForTool(tool)

    expect(result.toolId).toBe('test-tool')
    expect(result.githubStars).toBe(10000)
    expect(result.npmDownloads).toBe(50000)
    expect(result.errors).toHaveLength(0)
  })

  it('データソースがない場合は空の結果を返す', async () => {
    const tool: ToolDefinition = {
      id: 'test-tool',
      name: 'Test Tool',
      category: 'cli',
      description: 'Test',
      website: 'https://test.com',
      dataSources: {},
    }

    const result = await collectMetricsForTool(tool)

    expect(result.toolId).toBe('test-tool')
    expect(result.githubStars).toBeUndefined()
    expect(result.npmDownloads).toBeUndefined()
    expect(result.errors).toHaveLength(0)
  })

  it('データソースエラー時はエラー配列に記録', async () => {
    const tool: ToolDefinition = {
      id: 'test-tool',
      name: 'Test Tool',
      category: 'cli',
      description: 'Test',
      website: 'https://test.com',
      dataSources: {
        github: {
          owner: 'notfound',
          repo: 'notfound',
        },
      },
    }

    const result = await collectMetricsForTool(tool)

    expect(result.toolId).toBe('test-tool')
    expect(result.githubStars).toBeUndefined()
    expect(result.errors.length).toBeGreaterThan(0)
    expect(result.errors[0]).toContain('GitHub:')
  })

  it('部分的なエラーでも他のデータソースは収集を続行', async () => {
    const tool: ToolDefinition = {
      id: 'test-tool',
      name: 'Test Tool',
      category: 'cli',
      description: 'Test',
      website: 'https://test.com',
      dataSources: {
        github: {
          owner: 'notfound',
          repo: 'notfound',
        },
        npm: {
          packageName: 'test-package',
        },
      },
    }

    const result = await collectMetricsForTool(tool)

    expect(result.toolId).toBe('test-tool')
    expect(result.githubStars).toBeUndefined()
    expect(result.npmDownloads).toBe(50000) // npmは成功
    expect(result.errors.length).toBe(1) // GitHubのエラーのみ
  })
})

describe('collectAllMetrics', () => {
  it('すべてのツールのメトリクスを収集', async () => {
    const results = await collectAllMetrics()

    // TOOL_DEFINITIONSの全ツール分の結果が返る
    expect(results.length).toBeGreaterThan(0)
    // 各結果にtoolIdとdateがある
    results.forEach((result) => {
      expect(result.toolId).toBeDefined()
      expect(result.date).toBeInstanceOf(Date)
    })
  })
})
