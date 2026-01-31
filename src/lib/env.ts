import { z } from 'zod'

/**
 * 環境変数のスキーマ定義
 */
const envSchema = z.object({
  // データベース接続（必須）
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  // GitHub API トークン（オプション - レート制限緩和用）
  GITHUB_TOKEN: z.string().optional(),

  // Cron認証用シークレット（本番環境では必須）
  CRON_SECRET: z.string().optional(),

  // Node環境
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
})

export type Env = z.infer<typeof envSchema>

/**
 * 環境変数を検証して返す
 * 検証エラー時はエラーをスローする
 */
export function validateEnv(): Env {
  const result = envSchema.safeParse(process.env)

  if (!result.success) {
    const errorMessages = result.error.issues
      .map((err) => `  - ${String(err.path.join('.'))}: ${err.message}`)
      .join('\n')

    throw new Error(`環境変数の検証に失敗しました:\n${errorMessages}`)
  }

  return result.data
}

/**
 * 環境変数を取得（シングルトン）
 * 初回呼び出し時に検証を行う
 */
let cachedEnv: Env | null = null

export function getEnv(): Env {
  if (!cachedEnv) {
    cachedEnv = validateEnv()
  }
  return cachedEnv
}

/**
 * CRON_SECRETが設定されているかチェック
 */
export function isCronSecretConfigured(): boolean {
  return Boolean(process.env.CRON_SECRET)
}

/**
 * 本番環境かどうかチェック
 */
export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production'
}
