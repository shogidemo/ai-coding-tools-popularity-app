/**
 * 数値を読みやすい形式にフォーマット
 * @param num - フォーマットする数値
 * @returns フォーマットされた文字列（例: "1.5M", "10.0K", "500"）
 */
export function formatNumber(num: number | null): string {
  if (num === null) return '-'
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  return num.toLocaleString()
}

/**
 * 日付をローカル形式の文字列に変換
 * @param date - 日付（DateまたはISO文字列）
 * @returns ローカライズされた日付文字列
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString()
}

/**
 * 日時をローカル形式の文字列に変換
 * @param date - 日付（DateまたはISO文字列）
 * @returns ローカライズされた日時文字列
 */
export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleString()
}
