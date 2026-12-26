import type { LucideIcon } from 'lucide-react'
import { Image as ImageIcon, Link2, MessageSquareText, PhoneCall, WalletCards } from 'lucide-react'
import type { AnalysisResult } from '../engine'
import type { GuardKind } from '../features/history'
import type { LiveLinkInspection } from '../features/link-verification'
import type { TranscriptChunk } from '../features/transcription'

export interface GuardDefinition {
  id: GuardKind
  label: string
  shortLabel: string
  icon: LucideIcon
  title: string
  hint: string
}

export const GUARDS: GuardDefinition[] = [
  { id: 'message', label: 'Message Guard', shortLabel: 'Message', icon: MessageSquareText, title: 'Check a suspicious message', hint: 'Paste an SMS, WhatsApp message, email, or social message.' },
  { id: 'screenshot', label: 'Screenshot Guard', shortLabel: 'Screenshot', icon: ImageIcon, title: 'Read a suspicious screenshot', hint: 'Drop, paste, or choose an image. Text is extracted locally before analysis.' },
  { id: 'link', label: 'Link Guard', shortLabel: 'Link', icon: Link2, title: 'Inspect a suspicious link', hint: 'Check the destination, redirects, HTTPS connection, domain pattern, and claimed brand.' },
  { id: 'call', label: 'Call Guard', shortLabel: 'Call', icon: PhoneCall, title: 'Transcribe and analyse a call', hint: 'Transcribe audio locally with Whisper or paste a call transcript to flag risky tactics.' },
  { id: 'payment', label: 'Payment Guard', shortLabel: 'Payment', icon: WalletCards, title: 'Verify payment evidence', hint: 'Review a receipt or alert for amount mismatches, pending status, and release pressure.' },
]

export const QUICK_PRESETS = [
  {
    label: 'GTBank BVN SMS',
    mode: 'message' as const,
    text: 'Dear customer, your bank account will be suspended today. Click this link immediately to update your BVN: https://gtbank-secure-update.xyz',
  },
  {
    label: 'WhatsApp 6-digit code',
    mode: 'message' as const,
    text: 'Bro I sent you a 6-digit code by mistake, forward the code sharp sharp before e expire!',
  },
  {
    label: 'Fake ₦45k receipt',
    mode: 'payment' as const,
    text: 'Proof of payment: NGN 45,000. Status: processing. Please release the goods immediately before the credit alert reflects.',
  },
]

export interface PresentedResult {
  analysis: AnalysisResult
  mode: GuardKind
  transcriptChunks?: TranscriptChunk[]
  sourceName?: string
  linkInspection?: LiveLinkInspection
}

export type SyncState = 'idle' | 'syncing' | 'synced' | 'error'

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}
