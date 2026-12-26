import type { IncomingMessage, ServerResponse } from 'node:http'
import {
  clearSessionCookie, createSession, deleteSessionFromRequest,
  getAuthenticatedUser, hashPassword, setSessionCookie, verifyPassword,
} from './auth'
import { getPrisma, isDatabaseConfigured } from './db'
import { inspectUrlLive } from './inspect-link'

interface IncomingCheck {
  id: string
  mode: string
  score: number
  level: string
  scamType: string
  preview: string
  analysedAt: string
  analysis?: unknown
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const preParsed = (req as IncomingMessage & { body?: unknown }).body
  if (preParsed && typeof preParsed === 'object') return preParsed as Record<string, unknown>

  const chunks: Buffer[] = []
  let total = 0
  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer)
    total += buf.length
    if (total > 512_000) throw new Error('Request payload too large.')
    chunks.push(buf)
  }
  const raw = Buffer.concat(chunks).toString('utf-8').trim()
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {}
}

function isSecureRequest(req: IncomingMessage): boolean {
  const proto = req.headers['x-forwarded-proto']
  return proto === 'https' || process.env.NODE_ENV === 'production'
}

function formatDbCheck(row: {
  id: string
  mode: string
  score: number
  level: string
  scamType: string
  preview: string
  analysisJson: string | null
  analysedAt: Date
}) {
  let analysis: unknown
  if (row.analysisJson) {
    try { analysis = JSON.parse(row.analysisJson) } catch { analysis = undefined }
  }
  return {
    id: row.id,
    mode: row.mode,
    score: row.score,
    level: row.level,
    scamType: row.scamType,
    preview: row.preview,
    analysedAt: row.analysedAt.toISOString(),
    ...(analysis ? { analysis } : {}),
  }
}

function isAllowedOrigin(origin: string): boolean {
  const extra = (process.env.CORS_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean)
  if (extra.includes(origin)) return true
  return origin === 'https://sabisafe.vercel.app' ||
    /^https:\/\/sabisafe-[a-z0-9-]+\.vercel\.app$/i.test(origin) ||
    /^https:\/\/[a-z0-9-]+\.fra\.prisma\.build$/i.test(origin) ||
    /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(origin)
}

function applyCors(req: IncomingMessage, res: ServerResponse): boolean {
  const origin = req.headers.origin
  if (!origin || !isAllowedOrigin(origin)) return false
  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Vary', 'Origin')
  const host = req.headers['x-forwarded-host'] || req.headers.host || ''
  try {
    return new URL(origin).host !== String(host)
  } catch {
    return false
  }
}

export async function handleApiRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const method = (req.method || 'GET').toUpperCase()
  const url = new URL(req.url || '/', 'http://localhost')
  const pathname = url.pathname.replace(/\/+$/, '')
  const crossSite = applyCors(req, res)

  if (method === 'OPTIONS') {
    res.statusCode = 204
    res.end()
    return
  }

  try {
    // 0. Health check for Prisma Console / container probes
    if (pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, databaseConfigured: isDatabaseConfigured() })
    }

    // 1. Live link inspection — works even without DATABASE_URL
    if (pathname === '/api/inspect-link') {
      if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed.' })
      const body = await readJsonBody(req)
      if (typeof body.url !== 'string' || !body.url.trim()) {
        return sendJson(res, 400, { error: 'A link is required.' })
      }
      const result = await inspectUrlLive(body.url)
      return sendJson(res, 200, result)
    }

    // 2. Auth: current session
    if (pathname === '/api/auth/me') {
      if (method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed.' })
      if (!isDatabaseConfigured()) return sendJson(res, 200, { configured: false, user: null })
      const user = await getAuthenticatedUser(req)
      return sendJson(res, 200, { configured: true, user })
    }

    // 3. Auth: sign up
    if (pathname === '/api/auth/signup') {
      if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed.' })
      const prisma = getPrisma()
      if (!prisma) return sendJson(res, 503, { error: 'Database is not configured yet. Add DATABASE_URL to enable accounts.' })

      const body = await readJsonBody(req)
      const name = typeof body.name === 'string' ? body.name.trim() : ''
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
      const password = typeof body.password === 'string' ? body.password : ''

      if (!name || !email.includes('@') || password.length < 8) {
        return sendJson(res, 400, { error: 'Enter your name, a valid email, and a password of at least 8 characters.' })
      }

      const existing = await prisma.user.findUnique({ where: { email } })
      if (existing) {
        return sendJson(res, 409, { error: 'An account with this email already exists. Try logging in instead.' })
      }

      const user = await prisma.user.create({
        data: { name, email, passwordHash: hashPassword(password) },
        select: { id: true, name: true, email: true },
      })
      const token = await createSession(user.id)
      setSessionCookie(res, token, isSecureRequest(req), crossSite)
      return sendJson(res, 201, { user })
    }

    // 4. Auth: login
    if (pathname === '/api/auth/login') {
      if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed.' })
      const prisma = getPrisma()
      if (!prisma) return sendJson(res, 503, { error: 'Database is not configured yet. Add DATABASE_URL to enable accounts.' })

      const body = await readJsonBody(req)
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
      const password = typeof body.password === 'string' ? body.password : ''

      const user = await prisma.user.findUnique({ where: { email } })
      if (!user || !verifyPassword(password, user.passwordHash)) {
        return sendJson(res, 401, { error: 'Invalid email or password.' })
      }

      const token = await createSession(user.id)
      setSessionCookie(res, token, isSecureRequest(req), crossSite)
      return sendJson(res, 200, { user: { id: user.id, name: user.name, email: user.email } })
    }

    // 5. Auth: logout
    if (pathname === '/api/auth/logout') {
      if (method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed.' })
      await deleteSessionFromRequest(req)
      clearSessionCookie(res, isSecureRequest(req), crossSite)
      return sendJson(res, 200, { ok: true })
    }

    // 6. History CRUD (requires authenticated session + Prisma DB)
    if (pathname === '/api/history') {
      const prisma = getPrisma()
      if (!prisma) return sendJson(res, 503, { error: 'Database is not configured.' })
      const user = await getAuthenticatedUser(req)
      if (!user) return sendJson(res, 401, { error: 'Sign in required.' })

      if (method === 'GET') {
        const rows = await prisma.safetyCheck.findMany({
          where: { userId: user.id },
          orderBy: { analysedAt: 'desc' },
          take: 50,
        })
        return sendJson(res, 200, { items: rows.map(formatDbCheck) })
      }

      if (method === 'POST') {
        const body = await readJsonBody(req)
        const rawItems = Array.isArray(body.items) ? (body.items as IncomingCheck[]) : body.item ? [body.item as IncomingCheck] : []
        for (const item of rawItems) {
          if (!item || typeof item.id !== 'string' || typeof item.mode !== 'string') continue
          await prisma.safetyCheck.upsert({
            where: { id: item.id },
            update: {
              mode: item.mode,
              score: Math.round(Number(item.score) || 0),
              level: String(item.level || 'Low risk'),
              scamType: String(item.scamType || 'Unknown'),
              preview: String(item.preview || '').slice(0, 240),
              analysisJson: item.analysis ? JSON.stringify(item.analysis) : null,
              analysedAt: new Date(item.analysedAt || Date.now()),
            },
            create: {
              id: item.id,
              userId: user.id,
              mode: item.mode,
              score: Math.round(Number(item.score) || 0),
              level: String(item.level || 'Low risk'),
              scamType: String(item.scamType || 'Unknown'),
              preview: String(item.preview || '').slice(0, 240),
              analysisJson: item.analysis ? JSON.stringify(item.analysis) : null,
              analysedAt: new Date(item.analysedAt || Date.now()),
            },
          })
        }

        const rows = await prisma.safetyCheck.findMany({
          where: { userId: user.id },
          orderBy: { analysedAt: 'desc' },
          take: 50,
        })
        return sendJson(res, 200, { items: rows.map(formatDbCheck) })
      }

      if (method === 'DELETE') {
        const id = url.searchParams.get('id')
        if (id) {
          await prisma.safetyCheck.deleteMany({ where: { id, userId: user.id } })
        } else {
          await prisma.safetyCheck.deleteMany({ where: { userId: user.id } })
        }
        return sendJson(res, 200, { ok: true })
      }

      return sendJson(res, 405, { error: 'Method not allowed.' })
    }

    return sendJson(res, 404, { error: 'Not found.' })
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : 'Internal server error.'
    return sendJson(res, 500, { error: message })
  }
}
