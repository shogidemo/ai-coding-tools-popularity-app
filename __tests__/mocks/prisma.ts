import { mockReset, DeepMockProxy } from 'vitest-mock-extended'
import type { PrismaClient } from '@prisma/client'
// setup.tsで作成されたモックを再エクスポート
import { prismaMock } from '../setup'

// モックのリセット
export function resetPrismaMock() {
  mockReset(prismaMock)
}

export { prismaMock }
export type PrismaMock = DeepMockProxy<PrismaClient>
