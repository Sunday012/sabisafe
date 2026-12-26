import crypto from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { getPrisma } from './db'

const SESSION_COOKIE = 'sabisafe_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30 // 30 days

export interface PublicUser {
  id: string
  name: string
  email: string
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':')
  if (!salt || !keyHex) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const expected = Buffer.from(keyHex, 'hex')
  if (derived.length !== expected.length) return false
  return crypto.timingSafeEqual(derived, expected)
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function parseCookies(header: string | undefined): Record<string, string> {
  if (!header) return {}
  return Object.fromEntries(
    header
      .split(';')
      .map((part) => {
        const idx = part.indexOf('=')
        if (idx === -1) return null
        return [part.slice(0, idx).trim(), decodeURIComponent(part.slice(idx + 1).trim())]
      })
      .filter((entry): entry is [string, string] => entry !== null),
  )
}

export function setSessionCookie(res: ServerResponse, token: string, secure: boolean, crossSite = false): void {
  const sameSite = crossSite && secure ? 'SameSite=None' : 'SameSite=Lax'
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    sameSite,
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ]
  if (secure) parts.push('Secure')
  res.setHeader('Set-Cookie', parts.join('; '))
}

export function clearSessionCookie(res: ServerResponse, secure: boolean, crossSite = false): void {
  const sameSite = crossSite && secure ? 'SameSite=None' : 'SameSite=Lax'
  const parts = [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', sameSite, 'Max-Age=0']
  if (secure) parts.push('Secure')
  res.setHeader('Set-Cookie', parts.join('; '))
}

export async function createSession(userId: string): Promise<string> {
  const prisma = getPrisma()
  if (!prisma) throw new Error('Database is not configured.')
  const rawToken = crypto.randomBytes(32).toString('hex')
  await prisma.session.create({
    data: {
      userId,
      tokenHash: hashToken(rawToken),
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    },
  })
  return rawToken
}

export async function deleteSessionFromRequest(req: IncomingMessage): Promise<void> {
  const prisma = getPrisma()
  if (!prisma) return
  const token = parseCookies(req.headers.cookie)[SESSION_COOKIE]
  if (!token) return
  await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } })
}

export async function getAuthenticatedUser(req: IncomingMessage): Promise<PublicUser | null> {
  const prisma = getPrisma()
  if (!prisma) return null
  const token = parseCookies(req.headers.cookie)[SESSION_COOKIE]
  if (!token) return null

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { select: { id: true, name: true, email: true } } },
  })
  if (!session) return null
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => undefined)
    return null
  }
  return session.user
}
