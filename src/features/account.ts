import { useEffect, useState } from 'react'

export interface AccountUser {
  id: string
  name: string
  email: string
}

export interface AccountState {
  configured: boolean
  loading: boolean
  user: AccountUser | null
  signIn: (email: string, password: string) => Promise<string | null>
  signUp: (name: string, email: string, password: string) => Promise<string | null>
  signOut: () => Promise<void>
}

export function useAccount(): AccountState {
  const [configured, setConfigured] = useState(false)
  const [user, setUser] = useState<AccountUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    void fetch('/api/auth/me', { credentials: 'include' })
      .then(async (response) => {
        if (!response.ok) return { configured: false, user: null }
        return (await response.json()) as { configured?: boolean; user?: AccountUser | null }
      })
      .then((data) => {
        if (!active) return
        setConfigured(Boolean(data.configured))
        setUser(data.user ?? null)
      })
      .catch(() => {
        if (!active) return
        setConfigured(false)
        setUser(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [])

  const signIn = async (email: string, password: string): Promise<string | null> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const payload = (await response.json()) as { user?: AccountUser; error?: string }
      if (!response.ok) return payload.error || 'Could not sign in.'
      setUser(payload.user ?? null)
      return null
    } catch {
      return 'Could not reach the SabiSafe server.'
    }
  }

  const signUp = async (name: string, email: string, password: string): Promise<string | null> => {
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const payload = (await response.json()) as { user?: AccountUser; error?: string }
      if (!response.ok) return payload.error || 'Could not create your account.'
      setUser(payload.user ?? null)
      return null
    } catch {
      return 'Could not reach the SabiSafe server.'
    }
  }

  const signOut = async (): Promise<void> => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
    } finally {
      setUser(null)
    }
  }

  return { configured, loading, user, signIn, signUp, signOut }
}
