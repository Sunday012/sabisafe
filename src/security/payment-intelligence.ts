import type { Evidence } from './types'

interface PaymentContext {
  expectedAmount?: number
}

export const PAYMENT_HIGHLIGHT_PATTERNS: RegExp[] = [
  /\b(?:pending|processing|reversal|reversed|scheduled transfer|awaiting confirmation)\b/i,
  /\b(?:release (?:the )?(?:item|goods)|send (?:the )?(?:item|goods)|dispatch[^.!?\n]{0,25}(?:now|immediately)|before[^.!?\n]{0,25}(?:alert|reflect))\b/i,
  /\b(?:network (?:is )?(?:bad|slow|delay)|bank network|alert will drop later|credit will reflect later)\b/i,
  /\b(?:sent extra|mistakenly sent|overpaid|refund the (?:balance|difference|extra)|send back the (?:balance|difference|extra))\b/i,
]

const finding = (
  id: string,
  title: string,
  points: number,
  detail: string,
  pidgin: string,
  severity: Evidence['severity'] = 'high',
  excerpt?: string,
): Evidence => ({ id, title, points, detail, pidgin, severity, source: 'payment-intelligence', excerpt })

export function extractNairaAmounts(text: string): number[] {
  const amounts: number[] = []

  // Standard ₦50,000 / NGN 50,000 / N50,000 / NGN 45k
  for (const match of text.matchAll(/(?:₦|ngn\s*|(?<![a-z])n(?=\d))([\d,]+(?:\.\d{1,2})?)(k)?\b/gi)) {
    const raw = Number(match[1]?.replace(/,/g, ''))
    if (!Number.isFinite(raw)) continue
    amounts.push(match[2] ? raw * 1000 : raw)
  }

  // Trailing currency: "45,000 naira" / "45k naira"
  for (const match of text.matchAll(/\b([\d,]+(?:\.\d{1,2})?)(k)?\s*naira\b/gi)) {
    const raw = Number(match[1]?.replace(/,/g, ''))
    if (!Number.isFinite(raw)) continue
    amounts.push(match[2] ? raw * 1000 : raw)
  }

  return amounts
}

function matchExcerpt(text: string, pattern: RegExp): string | undefined {
  const match = pattern.exec(text)
  if (!match) return undefined
  const start = Math.max(0, match.index - 24)
  const end = Math.min(text.length, match.index + match[0].length + 24)
  return `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${end < text.length ? '…' : ''}`
}

export function inspectPaymentEvidence(text: string, context: PaymentContext = {}): Evidence[] {
  const evidence: Evidence[] = []

  const pendingPattern = /pending|processing|reversal|reversed|scheduled transfer|awaiting confirmation/i
  if (pendingPattern.test(text)) {
    evidence.push(finding('payment-pending', 'Payment is not final', 24, 'The receipt or message says the payment is pending, reversible, or still processing.', 'The payment never complete yet, or dem still fit reverse am.', 'critical', matchExcerpt(text, pendingPattern)))
  }

  const releasePattern = /release (?:the )?(?:item|goods)|send (?:the )?(?:item|goods)|dispatch.*(?:now|immediately)|before.*(?:alert|reflect)/i
  if (releasePattern.test(text)) {
    evidence.push(finding('payment-release-pressure', 'Pressure to release goods', 25, 'The sender wants goods or value released before the payment is independently confirmed.', 'Dem dey rush you release goods before money show for your own account.', 'critical', matchExcerpt(text, releasePattern)))
  }

  const networkExcusePattern = /network (?:is )?(?:bad|slow|delay)|bank network|alert will drop later|credit will reflect later|take (?:some time|a while) to reflect/i
  if (networkExcusePattern.test(text)) {
    evidence.push(finding('payment-network-excuse', 'Delay excuse for missing credit', 22, 'Fake-alert scammers often blame bank network delays so you release goods without checking your balance.', 'Scammers dey blame bank network delay make you release goods before money enter your account.', 'high', matchExcerpt(text, networkExcusePattern)))
  }

  const overpaymentPattern = /sent extra|mistakenly sent|overpaid|refund the (?:balance|difference|extra)|send back the (?:balance|difference|extra)/i
  if (overpaymentPattern.test(text)) {
    evidence.push(finding('payment-overpayment', 'Overpayment refund tactic', 26, 'Claiming to have overpaid and asking for a quick refund is a classic fake-alert scam.', 'Person wey talk say dem mistakenly send extra money and ask make you refund sharp-sharp fit be fake alert scam.', 'critical', matchExcerpt(text, overpaymentPattern)))
  }

  if (/screenshot|receipt|proof of payment|debit alert/i.test(text) && !/reference|transaction id|session id|ref[:\s#]/i.test(text)) {
    evidence.push(finding('payment-no-reference', 'Missing transaction reference', 15, 'The payment proof mentions a transfer but does not show a transaction or session reference.', 'The payment proof no show transaction or session reference.', 'medium'))
  }

  if (context.expectedAmount && context.expectedAmount > 0) {
    const amounts = extractNairaAmounts(text)
    if (!amounts.length) {
      evidence.push(finding('payment-amount-missing', 'No Naira amount found in proof', 14, `Expected ₦${context.expectedAmount.toLocaleString('en-NG')}, but no clear Naira amount was detected in the pasted proof.`, `You expect ₦${context.expectedAmount.toLocaleString('en-NG')}, but we no see clear amount inside the proof.`, 'medium'))
    } else {
      const matchesExpected = amounts.some((amount) => Math.abs(amount - context.expectedAmount!) < 0.01)
      if (!matchesExpected) {
        evidence.push(finding('payment-amount-mismatch', 'Amount does not match', 28, `The receipt amounts do not match the expected ₦${context.expectedAmount.toLocaleString('en-NG')}.`, `The amount for receipt no match ₦${context.expectedAmount.toLocaleString('en-NG')} wey you expect.`, 'critical'))
      }
    }
  }

  return evidence
}
