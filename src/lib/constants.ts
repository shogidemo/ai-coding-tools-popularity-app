/**
 * API設定
 */
export const API_CONFIG = {
  /** リクエスト時のUser-Agent */
  USER_AGENT: 'ai-coding-tools-popularity',

  /** デフォルトのキャッシュ時間（秒） */
  DEFAULT_CACHE_TTL: 3600,

  /** API間のリクエスト待機時間（ミリ秒） */
  REQUEST_DELAY_MS: 500,
} as const

/**
 * 外部APIのベースURL
 */
export const API_URLS = {
  GITHUB: 'https://api.github.com',
  NPM: 'https://api.npmjs.org',
  VSCODE_MARKETPLACE: 'https://marketplace.visualstudio.com/_apis/public/gallery',
  PYPI_STATS: 'https://pypistats.org/api',
} as const

/**
 * メトリクスのタイプとラベル
 */
export const METRIC_LABELS = {
  githubStars: 'GitHub Stars',
  githubForks: 'GitHub Forks',
  vscodeInstalls: 'VS Code Installs',
  npmDownloads: 'npm Downloads (7d)',
  pypiDownloads: 'PyPI Downloads (7d)',
} as const

/**
 * グラフの色設定
 */
export const METRIC_COLORS = {
  githubStars: '#f59e0b',
  vscodeInstalls: '#3b82f6',
  npmDownloads: '#ef4444',
  pypiDownloads: '#10b981',
} as const

export type MetricType = keyof typeof METRIC_LABELS
