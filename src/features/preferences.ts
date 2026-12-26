import type { LucideIcon } from 'lucide-react'
import { Banknote, PhoneCall, ReceiptText, ShieldCheck, BriefcaseBusiness } from 'lucide-react'
import type { ExplanationLanguage } from '../engine'

export type SafetyConcern = 'general' | 'banking' | 'shopping' | 'calls' | 'jobs'

export interface AppPreferences {
  language: ExplanationLanguage
  concern: SafetyConcern
  historyEnabled: boolean
}

export const DEFAULT_PREFERENCES: AppPreferences = {
  language: 'english',
  concern: 'general',
  historyEnabled: false,
}

export const CONCERNS: Array<{ id: SafetyConcern; label: string; icon: LucideIcon }> = [
  { id: 'general', label: 'General safety', icon: ShieldCheck },
  { id: 'banking', label: 'Banking', icon: Banknote },
  { id: 'shopping', label: 'Online shopping', icon: ReceiptText },
  { id: 'calls', label: 'Suspicious calls', icon: PhoneCall },
  { id: 'jobs', label: 'Jobs & investment', icon: BriefcaseBusiness },
]

const PREFS_KEY = 'sabisafe-preferences-v1'

export function loadPreferences(): AppPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY)
    if (!raw) return DEFAULT_PREFERENCES
    const saved = JSON.parse(raw) as Partial<AppPreferences>
    return { ...DEFAULT_PREFERENCES, ...saved }
  } catch {
    return DEFAULT_PREFERENCES
  }
}

export function savePreferences(preferences: AppPreferences): void {
  window.localStorage.setItem(PREFS_KEY, JSON.stringify(preferences))
  window.localStorage.setItem('sabisafe-history-enabled', String(preferences.historyEnabled))
}
