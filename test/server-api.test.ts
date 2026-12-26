import { expect, test } from 'vitest'
import { hashPassword, verifyPassword } from '../server/auth'
import { inspectUrlLive } from '../server/inspect-link'

test('hashes and verifies passwords with per-user salt', () => {
  const hashA = hashPassword('super-secret-pass')
  const hashB = hashPassword('super-secret-pass')
  expect(hashA).not.toBe(hashB)
  expect(verifyPassword('super-secret-pass', hashA)).toBe(true)
  expect(verifyPassword('wrong-password', hashA)).toBe(false)
})

test('blocks private, localhost, CGNAT, and IPv4-mapped IPv6 targets in live link inspection', async () => {
  const blocked = [
    'http://127.0.0.1/admin',
    'http://localhost:3000',
    'http://100.64.0.1/internal',
    'http://[::ffff:127.0.0.1]/secret',
    'https://gtbank.com@evil.xyz',
    'file:///etc/passwd',
  ]

  for (const target of blocked) {
    const result = await inspectUrlLive(target)
    expect(result.reachable).toBe(false)
    expect(result.status).toBe('error')
  }
})
