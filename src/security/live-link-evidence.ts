import type { LiveLinkInspection } from '../features/link-verification'
import { inspectUrls } from './url-intelligence'
import type { Evidence } from './types'

function extractHostname(value?: string): string {
  if (!value) return ''
  try {
    const parsed = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
    return parsed.hostname.replace(/^www\./, '').toLowerCase()
  } catch {
    return ''
  }
}

/**
 * Translates online destination inspection results into structured evidence
 * so live threats, redirect targets, and HTTP downgrades feed directly into
 * the explainable risk score.
 */
export function buildLiveLinkEvidence(
  inspection: LiveLinkInspection | undefined,
  originalUrl: string,
  claimedBrand = '',
): Evidence[] {
  if (!inspection || inspection.status === 'unavailable' || inspection.status === 'error') {
    return []
  }

  const evidence: Evidence[] = []
  const originalHost = extractHostname(originalUrl)
  const finalHost = extractHostname(inspection.finalUrl)

  if (inspection.status === 'threat' && inspection.threatTypes.length > 0) {
    const labels = inspection.threatTypes.map((t) => t.replaceAll('_', ' ').toLowerCase()).join(', ')
    evidence.push({
      id: 'live-link-threat',
      title: 'Known threat match (live check)',
      points: 45,
      severity: 'critical',
      detail: `Live reputation check flagged this destination for: ${labels}.`,
      pidgin: `Online check flag this link as known danger (${labels}). No open am.`,
      source: 'live-link-inspection',
      excerpt: finalHost || originalHost || originalUrl,
    })
  }

  // Inspect the final redirect destination if it landed on a different host
  if (inspection.finalUrl && finalHost && finalHost !== originalHost) {
    const redirectCount = inspection.redirectCount ?? 1
    evidence.push({
      id: 'live-link-redirect',
      title: 'Link redirects to another domain',
      points: redirectCount >= 2 ? 16 : 10,
      severity: redirectCount >= 2 ? 'high' : 'medium',
      detail: `The link redirected ${redirectCount} time${redirectCount === 1 ? '' : 's'} from ${originalHost || 'the original link'} to ${finalHost}.`,
      pidgin: `The link carry you go another website (${finalHost}) after ${redirectCount} redirect.`,
      source: 'live-link-inspection',
      excerpt: finalHost,
    })

    const finalInspections = inspectUrls(inspection.finalUrl, claimedBrand)
    for (const urlResult of finalInspections) {
      for (const item of urlResult.evidence) {
        evidence.push({
          ...item,
          id: `live-dest-${item.id}`,
          title: `${item.title} (final destination)`,
          source: 'live-link-inspection',
        })
      }
    }
  } else if (inspection.reachable && inspection.usesHttps === false && /^https:/i.test(originalUrl)) {
    evidence.push({
      id: 'live-link-https-downgrade',
      title: 'Connection downgraded to HTTP',
      points: 18,
      severity: 'high',
      detail: 'The link ended on an unencrypted HTTP destination.',
      pidgin: 'The website drop to HTTP wey no get proper security.',
      source: 'live-link-inspection',
      excerpt: inspection.finalUrl,
    })
  }

  if (inspection.status === 'unreachable') {
    evidence.push({
      id: 'live-link-unreachable',
      title: 'Destination could not be reached',
      points: 10,
      severity: 'medium',
      detail: 'The live check could not reach this address. Disposable scam sites often go offline quickly or block inspectors.',
      pidgin: 'We no fit reach the website online. Scam sites dey disappear fast or block checks.',
      source: 'live-link-inspection',
      excerpt: originalHost || originalUrl,
    })
  }

  return evidence
}
