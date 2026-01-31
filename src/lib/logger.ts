type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogContext {
  [key: string]: unknown
}

interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  context?: LogContext
}

/**
 * 構造化ロガー
 * 本番環境ではJSON形式、開発環境では読みやすい形式で出力
 */
class Logger {
  private isDevelopment = process.env.NODE_ENV !== 'production'

  private formatLog(entry: LogEntry): string {
    if (this.isDevelopment) {
      const contextStr = entry.context
        ? ` ${JSON.stringify(entry.context)}`
        : ''
      return `[${entry.level.toUpperCase()}] ${entry.message}${contextStr}`
    }
    return JSON.stringify(entry)
  }

  private log(level: LogLevel, message: string, context?: LogContext): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...(context && { context }),
    }

    const formatted = this.formatLog(entry)

    switch (level) {
      case 'debug':
        if (this.isDevelopment) console.debug(formatted)
        break
      case 'info':
        console.log(formatted)
        break
      case 'warn':
        console.warn(formatted)
        break
      case 'error':
        console.error(formatted)
        break
    }
  }

  debug(message: string, context?: LogContext): void {
    this.log('debug', message, context)
  }

  info(message: string, context?: LogContext): void {
    this.log('info', message, context)
  }

  warn(message: string, context?: LogContext): void {
    this.log('warn', message, context)
  }

  error(message: string, context?: LogContext): void {
    this.log('error', message, context)
  }
}

export const logger = new Logger()
