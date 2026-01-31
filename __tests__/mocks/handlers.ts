import { http, HttpResponse } from 'msw'

// GitHub API モック
export const githubHandlers = [
  http.get('https://api.github.com/repos/:owner/:repo', ({ params }) => {
    const { owner, repo } = params

    // 404 テストケース
    if (owner === 'notfound' || repo === 'notfound') {
      return HttpResponse.json({ message: 'Not Found' }, { status: 404 })
    }

    // 403 レート制限テストケース
    if (owner === 'ratelimited') {
      return HttpResponse.json(
        { message: 'API rate limit exceeded' },
        {
          status: 403,
          headers: {
            'X-RateLimit-Reset': String(Math.floor(Date.now() / 1000) + 3600),
          },
        }
      )
    }

    // 正常レスポンス
    return HttpResponse.json({
      stargazers_count: 10000,
      forks_count: 500,
      open_issues_count: 100,
      subscribers_count: 200,
    })
  }),

  http.get('https://api.github.com/rate_limit', () => {
    return HttpResponse.json({
      resources: {
        core: {
          remaining: 4999,
          reset: Math.floor(Date.now() / 1000) + 3600,
        },
      },
    })
  }),
]

// npm API モック
export const npmHandlers = [
  http.get('https://api.npmjs.org/downloads/point/:period/:packageName', ({ params }) => {
    const packageName = decodeURIComponent(params.packageName as string)

    // 404 テストケース
    if (packageName === 'notfound-package') {
      return HttpResponse.json({ error: 'package not found' }, { status: 404 })
    }

    // 正常レスポンス
    return HttpResponse.json({
      downloads: 50000,
      start: '2025-01-01',
      end: '2025-01-07',
      package: packageName,
    })
  }),
]

// VS Code Marketplace API モック
export const vscodeHandlers = [
  http.post(
    'https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery',
    async ({ request }) => {
      const body = await request.json() as { filters: Array<{ criteria: Array<{ filterType: number; value: string }> }> }
      const extensionId = body.filters?.[0]?.criteria?.[0]?.value || ''

      // 拡張機能未発見テストケース
      if (extensionId === 'notfound.extension') {
        return HttpResponse.json({
          results: [{ extensions: [] }],
        })
      }

      // 正常レスポンス
      return HttpResponse.json({
        results: [
          {
            extensions: [
              {
                extensionId: extensionId,
                statistics: [
                  { statisticName: 'install', value: 1000000 },
                  { statisticName: 'averagerating', value: 4.5 },
                  { statisticName: 'ratingcount', value: 5000 },
                ],
              },
            ],
          },
        ],
      })
    }
  ),
]

// PyPI Stats API モック
export const pypiHandlers = [
  http.get('https://pypistats.org/api/packages/:packageName/recent', ({ params }) => {
    const { packageName } = params

    // 404 テストケース
    if (packageName === 'notfound-package') {
      return HttpResponse.json({ message: 'Not Found' }, { status: 404 })
    }

    // 429 レート制限テストケース
    if (packageName === 'ratelimited-package') {
      return HttpResponse.json({ message: 'Too Many Requests' }, { status: 429 })
    }

    // 正常レスポンス
    return HttpResponse.json({
      data: {
        last_week: 25000,
      },
      package: packageName,
      type: 'recent_downloads',
    })
  }),

  http.get('https://pypistats.org/api/packages/:packageName/overall', ({ params }) => {
    const { packageName } = params

    // 404 テストケース
    if (packageName === 'notfound-package') {
      return HttpResponse.json({ message: 'Not Found' }, { status: 404 })
    }

    // 正常レスポンス
    return HttpResponse.json({
      data: [
        { category: 'without_mirrors', downloads: 100000 },
        { category: 'with_mirrors', downloads: 50000 },
      ],
      package: packageName,
      type: 'overall_downloads',
    })
  }),
]

// 全ハンドラーをエクスポート
export const handlers = [
  ...githubHandlers,
  ...npmHandlers,
  ...vscodeHandlers,
  ...pypiHandlers,
]
