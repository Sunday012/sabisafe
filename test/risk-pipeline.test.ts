import { expect, test } from 'vitest'
import { analyseLink, analysePayment, highlightMessage } from '../src/engine'
import { runFraudAnalysis } from '../src/security/pipeline'
import { extractNairaAmounts } from '../src/security/payment-intelligence'
import type { LiveLinkInspection } from '../src/features/link-verification'

const fixedNow = () => new Date('2026-09-25T12:00:00.000Z')

test('corroborates language and URL evidence without claiming certainty', () => {
  const result = runFraudAnalysis({
    text: 'Dear customer, your bank account will be suspended today. Click immediately to update your BVN: https://gtbank-secure-update.xyz',
    claimedBrand: 'GTBank',
    now: fixedNow,
  })
  expect(result.score).toBe(92)
  expect(result.level).toBe('High risk')
  expect(result.scamType).toBe('Bank impersonation / phishing')
  expect(result.evidence.some((item) => item.id === 'secrets')).toBe(true)
  expect(result.evidence.some((item) => item.title === 'Brand and domain mismatch')).toBe(true)
  expect(result.trace.interactions.some((item) => item.id === 'credential-phishing')).toBe(true)
  expect(result.trace.policyVersion).toBe('2026.12')
})

test('does not treat a trusted subdomain as a brand mismatch', () => {
  const result = runFraudAnalysis({ text: 'Read more at https://help.kuda.com/security', claimedBrand: 'Kuda', now: fixedNow })
  expect(result.level).toBe('Low risk')
  expect(result.urls[0]?.trusted).toBe(true)
  expect(result.evidence.some((item) => item.title === 'Brand and domain mismatch')).toBe(false)
})

test('detects lookalike brand domains even when claimedBrand is omitted', () => {
  const result = runFraudAnalysis({ text: 'https://opay-verify-account.com/login', now: fixedNow })
  expect(result.score).toBeGreaterThanOrEqual(35)
  expect(result.evidence.some((item) => item.title === 'Lookalike brand domain')).toBe(true)
  expect(result.scamType).toBe('Bank impersonation / phishing')
})

test('flags deceptive @-credential URL trick as critical', () => {
  const result = runFraudAnalysis({ text: 'https://gtbank.com@evil-login.xyz/bvn', now: fixedNow })
  expect(result.level).toBe('High risk')
  expect(result.evidence.some((item) => item.id.startsWith('url-at-trick-'))).toBe(true)
})

test('feeds live Web Risk threat and redirect destination into link score', () => {
  const liveInspection: LiveLinkInspection = {
    status: 'threat',
    reachable: true,
    finalUrl: 'https://gtbank-bvn-update.xyz/login',
    httpStatus: 200,
    redirectCount: 2,
    usesHttps: true,
    threatTypes: ['SOCIAL_ENGINEERING'],
    reputationChecked: true,
    checkedAt: '2026-12-25T10:00:00.000Z',
  }

  const result = analyseLink('https://bit.ly/3fake-promo', 'GTBank', liveInspection)
  expect(result.level).toBe('High risk')
  expect(result.score).toBe(92)
  expect(result.scamType).toBe('Confirmed phishing or malware link')
  expect(result.evidence.some((item) => item.id === 'live-link-threat')).toBe(true)
  expect(result.evidence.some((item) => item.id === 'live-link-redirect')).toBe(true)
  expect(result.evidence.some((item) => item.id.startsWith('live-dest-url-brand-'))).toBe(true)
  expect(result.trace.detectorsRun).toContain('live-link-inspection')
})

test('detects WhatsApp 6-digit code hijacking in English and Pidgin', () => {
  const result = runFraudAnalysis({
    text: 'Bro I sent you a 6-digit code by mistake, forward the code sharp sharp before e expire!',
    now: fixedNow,
  })
  expect(result.level).toBe('High risk')
  expect(result.scamType).toBe('Account takeover / OTP scam')
  expect(result.evidence.some((item) => item.id === 'otp-hijack')).toBe(true)
  expect(result.trace.interactions.some((item) => item.id === 'hijack-pressure')).toBe(true)
})

test('detects advance-fee job and grant scams', () => {
  const result = runFraudAnalysis({
    text: 'Congratulations! You have been shortlisted by Federal Government empowerment grant. Pay a registration fee of N5,000 today to claim your prize.',
    now: fixedNow,
  })
  expect(result.level).toBe('High risk')
  expect(result.evidence.some((item) => item.id === 'advance-fee')).toBe(true)
})

test('raises risk when ambiguous tactics form a coercive pattern', () => {
  const result = runFraudAnalysis({ text: 'Act immediately or access will be suspended. Send the OTP now.', now: fixedNow })
  expect(result.level).toBe('High risk')
  expect(result.trace.interactionPoints).toBeGreaterThan(0)
  expect(result.trace.detectorsRun).toEqual(['message-language', 'url-intelligence'])
})

test('keeps benign text above zero to express residual uncertainty', () => {
  const result = runFraudAnalysis({ text: 'See you at the office tomorrow.', now: fixedNow })
  expect(result.score).toBe(8)
  expect(result.level).toBe('Low risk')
  expect(result.evidence).toHaveLength(0)
})

test('does not false-positive on everyday conversation mentioning today or a bank branch', () => {
  const result = runFraudAnalysis({ text: 'Let us meet near GTBank Marina branch today after lunch.', now: fixedNow })
  expect(result.score).toBe(8)
  expect(result.level).toBe('Low risk')
  expect(result.evidence).toHaveLength(0)
})

test('corroborates pending payment, release pressure, and amount mismatch', () => {
  const result = analysePayment(
    'Proof of payment: NGN 45,000. Status: processing. Release the goods immediately before the alert reflects.',
    50000,
  )

  expect(result.level).toBe('High risk')
  expect(result.scamType).toBe('Suspicious payment proof')
  expect(result.evidence.map((item) => item.id)).toEqual(expect.arrayContaining([
    'payment-pending',
    'payment-release-pressure',
    'payment-amount-mismatch',
  ]))
  expect(result.trace.interactions.some((item) => item.id === 'payment-trap')).toBe(true)
  expect(result.trace.detectorsRun).toContain('payment-intelligence')
})

test('extracts varied Nigerian Naira amount formats and flags overpayment refund traps', () => {
  expect(extractNairaAmounts('Paid N45,000 and 15k naira plus ₦2,500.50')).toEqual([45000, 2500.5, 15000])
  const result = analysePayment('I mistakenly sent extra N150,000, bank network is slow so please refund the balance immediately.', 50000)
  expect(result.level).toBe('High risk')
  expect(result.evidence.map((item) => item.id)).toEqual(expect.arrayContaining([
    'payment-overpayment',
    'payment-network-excuse',
    'payment-amount-mismatch',
  ]))
})

test('highlights flagged phrases, URLs, and payment terms in reviewed text', () => {
  const result = analysePayment('Status: processing. Release the goods before alert reflects. Visit https://fake-bank.xyz', 50000)
  const parts = highlightMessage(result.text, result.evidence)
  const flaggedText = parts.filter((part) => part.flagged).map((part) => part.text.toLowerCase())
  expect(flaggedText).toEqual(expect.arrayContaining(['processing', 'https://fake-bank.xyz']))
})
