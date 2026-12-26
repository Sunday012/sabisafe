import { PrismaClient } from '@prisma/client'

declare global {
  var __sabisafePrisma: PrismaClient | undefined
}

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim()
  return Boolean(url && !url.includes('YOUR_') && !url.includes('example'))
}

export function getPrisma(): PrismaClient | null {
  if (!isDatabaseConfigured()) return null
  if (!globalThis.__sabisafePrisma) {
    globalThis.__sabisafePrisma = new PrismaClient()
  }
  return globalThis.__sabisafePrisma
}
