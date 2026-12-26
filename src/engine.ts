import { runFraudAnalysis } from './security/pipeline'
import { MESSAGE_SIGNALS } from './security/signals'
import { inspectPaymentEvidence, PAYMENT_HIGHLIGHT_PATTERNS } from './security/payment-intelligence'
import { buildLiveLinkEvidence } from './security/live-link-evidence'
import { URL_REGEX } from './security/url-intelligence'
import type { LiveLinkInspection } from './features/link-verification'
import type { AnalysisResult, Evidence } from './security/types'

export type { AnalysisResult, Evidence, ExplanationLanguage } from './security/types'

export interface HighlightedPart {
  text: string
  flagged: boolean
  key: string
}

/** Public adapter retained for the UI and future API consumers. */
export function analyseText(text: string, claimedBrand = ''): AnalysisResult {
  return runFraudAnalysis({ text, claimedBrand })
}

export function analyseLink(url: string, claimedBrand = '', liveInspection?: LiveLinkInspection): AnalysisResult {
  const liveEvidence = buildLiveLinkEvidence(liveInspection, url, claimedBrand)
  return runFraudAnalysis({ text: url, claimedBrand, additionalEvidence: liveEvidence })
}

export function analysePayment(text: string, expectedAmount?: number): AnalysisResult {
  return runFraudAnalysis({ text, additionalEvidence: inspectPaymentEvidence(text, { expectedAmount }) })
}

export function highlightMessage(text: string, evidence: Evidence[]): HighlightedPart[] {
  const sources: string[] = MESSAGE_SIGNALS
    .filter((signal) => evidence.some((item) => item.id === signal.id))
    .map((signal) => signal.pattern.source)

  if (evidence.some((item) => item.source === 'url-intelligence' || item.source === 'live-link-inspection')) {
    sources.push(URL_REGEX.source)
  }

  if (evidence.some((item) => item.source === 'payment-intelligence')) {
    for (const pattern of PAYMENT_HIGHLIGHT_PATTERNS) {
      sources.push(pattern.source)
    }
  }

  if (!sources.length) return [{ text, flagged: false, key: 'plain-0' }]

  const regex = new RegExp(`(${sources.join('|')})`, 'gi')
  let offset = 0
  return text.split(regex).filter(Boolean).map((part) => {
    const flagged = sources.some((pattern) => new RegExp(`^(?:${pattern})$`, 'i').test(part))
    const item = { text: part, flagged, key: `${offset}-${part}` }
    offset += part.length
    return item
  })
}
