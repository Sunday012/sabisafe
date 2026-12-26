import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPrisma } from './db'
import { handleApiRequest } from './router'

// Load local .env files when running outside a managed host (Node 22+)
for (const envFile of ['.env', '.env.local']) {
  const fullPath = path.resolve(process.cwd(), envFile)
  if (fs.existsSync(fullPath) && typeof process.loadEnvFile === 'function') {
    try { process.loadEnvFile(fullPath) } catch { /* ignore */ }
  }
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.resolve(__dirname, '../dist')
const PORT = Number(process.env.PORT || 3000)
const HOST = process.env.HOST || '0.0.0.0'

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
}

const BOOTSTRAP_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL UNIQUE,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS "Session" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tokenHash" TEXT NOT NULL UNIQUE,
    "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS "Session_userId_idx" ON "Session"("userId")`,
  `CREATE TABLE IF NOT EXISTS "SafetyCheck" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "mode" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "level" TEXT NOT NULL,
    "scamType" TEXT NOT NULL,
    "preview" TEXT NOT NULL,
    "analysisJson" TEXT,
    "analysedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS "SafetyCheck_userId_analysedAt_idx" ON "SafetyCheck"("userId", "analysedAt" DESC)`,
]

async function ensureDatabaseSchema(): Promise<void> {
  if (process.env.SKIP_DB_PUSH === 'true') return
  const prisma = getPrisma()
  if (!prisma) return
  try {
    for (const statement of BOOTSTRAP_STATEMENTS) {
      await prisma.$executeRawUnsafe(statement)
    }
    console.log('Database schema verified.')
  } catch (cause) {
    console.error('Database schema bootstrap failed:', cause instanceof Error ? cause.message : cause)
  }
}

function serveStaticFile(res: http.ServerResponse, filePath: string, immutable: boolean): void {
  const ext = path.extname(filePath).toLowerCase()
  res.statusCode = 200
  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream')
  if (immutable) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  } else if (ext === '.html' || filePath.endsWith('sw.js')) {
    res.setHeader('Cache-Control', 'no-cache')
  } else {
    res.setHeader('Cache-Control', 'public, max-age=3600')
  }
  fs.createReadStream(filePath).pipe(res)
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost')

  if (url.pathname.startsWith('/api/')) {
    void handleApiRequest(req, res)
    return
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405
    res.end('Method Not Allowed')
    return
  }

  const safeRelative = path.normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.(\/|\\|$))+/, '')
  const candidate = path.join(DIST_DIR, safeRelative === '/' ? 'index.html' : safeRelative)

  if (candidate.startsWith(DIST_DIR) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    serveStaticFile(res, candidate, url.pathname.startsWith('/assets/'))
    return
  }

  const fallback = path.join(DIST_DIR, 'index.html')
  if (fs.existsSync(fallback)) {
    serveStaticFile(res, fallback, false)
    return
  }

  res.statusCode = 404
  res.end('Not found. Run "npm run build" first.')
})

void ensureDatabaseSchema().finally(() => {
  server.listen(PORT, HOST, () => {
    console.log(`SabiSafe server running on http://${HOST}:${PORT}`)
  })
})
