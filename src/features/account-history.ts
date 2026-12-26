import type { SavedCheck } from './history'

export async function loadAccountHistory(): Promise<SavedCheck[]> {
  const response = await fetch('/api/history', { credentials: 'include' })
  if (!response.ok) throw new Error('Could not load account history.')
  const data = (await response.json()) as { items?: SavedCheck[] }
  return data.items ?? []
}

export async function syncAccountHistory(_userId: string, local: SavedCheck[]): Promise<SavedCheck[]> {
  if (!local.length) return loadAccountHistory()
  const response = await fetch('/api/history', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: local }),
  })
  if (!response.ok) throw new Error('Could not sync account history.')
  const data = (await response.json()) as { items?: SavedCheck[] }
  return data.items ?? []
}

export async function saveAccountCheck(_userId: string, item: SavedCheck): Promise<void> {
  const response = await fetch('/api/history', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ item }),
  })
  if (!response.ok) throw new Error('Could not save check to account.')
}

export async function deleteAccountCheck(_userId: string, id: string): Promise<void> {
  const response = await fetch(`/api/history?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  if (!response.ok) throw new Error('Could not delete check from account.')
}

export async function clearAccountHistory(_userId: string): Promise<void> {
  const response = await fetch('/api/history', {
    method: 'DELETE',
    credentials: 'include',
  })
  if (!response.ok) throw new Error('Could not clear account history.')
}
