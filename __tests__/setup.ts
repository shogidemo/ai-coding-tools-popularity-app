import '@testing-library/jest-dom/vitest'
import { beforeAll, afterEach, afterAll, vi } from 'vitest'
import { mockDeep } from 'vitest-mock-extended'
import type { PrismaClient } from '@prisma/client'

// Prismaクライアントのモックを作成
export const prismaMock = mockDeep<PrismaClient>()

// Prismaモジュールのモック（vi.mockはホイストされる）
vi.mock('@/lib/prisma', () => ({
  prisma: prismaMock,
}))

// MSWサーバーのインポートはモック設定後
import { server } from './mocks/server'

// MSWサーバーの起動・終了
// onUnhandledRequest: 'warn' - コンポーネントテストでglobal.fetchをモックするため
beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
