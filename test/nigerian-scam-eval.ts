import { analysePayment, analyseText } from '../src/engine'

export interface EvalCase {
  id: string
  category: 'bank-phishing' | 'whatsapp-takeover' | 'fake-payment' | 'advance-fee' | 'remote-access' | 'pidgin-scam' | 'benign'
  expectedScam: boolean
  mode?: 'text' | 'payment'
  claimedBrand?: string
  expectedAmount?: number
  text: string
}

/**
 * Labelled Nigerian scam & benign evaluation corpus used to track precision,
 * recall, and false-positive rate as detection policy evolves.
 */
export const EVALUATION_CASES: EvalCase[] = [
  // Bank & Identity Phishing
  {
    id: 'phish-gtb-bvn',
    category: 'bank-phishing',
    expectedScam: true,
    claimedBrand: 'GTBank',
    text: 'Dear customer, your GTBank account will be suspended today. Update your BVN immediately at https://gtbank-secure-update.xyz',
  },
  {
    id: 'phish-nin-sim',
    category: 'bank-phishing',
    expectedScam: true,
    text: 'Urgent notice from NIMC: your SIM will be blocked within 24 hours. Link your NIN now at https://nimc-kyc-portal.top',
  },
  {
    id: 'phish-opay-pin',
    category: 'bank-phishing',
    expectedScam: true,
    claimedBrand: 'OPay',
    text: 'Official OPay customer care: verify your KYC upgrade and enter your ATM PIN here https://opay-verify-ng.site',
  },
  {
    id: 'phish-at-url',
    category: 'bank-phishing',
    expectedScam: true,
    text: 'Confirm your Zenith Bank login details urgently: https://zenithbank.com@login-verify.xyz/confirm',
  },

  // WhatsApp & Account Takeover
  {
    id: 'wa-code-mistake',
    category: 'whatsapp-takeover',
    expectedScam: true,
    text: 'Hey sorry, I sent you a 6-digit code by mistake. Please forward the code to me urgently.',
  },
  {
    id: 'wa-support-verify',
    category: 'whatsapp-takeover',
    expectedScam: true,
    text: 'WhatsApp support: your account will be deactivated today. Send me the WhatsApp verification code right now.',
  },
  {
    id: 'call-otp-isolation',
    category: 'whatsapp-takeover',
    expectedScam: true,
    text: 'This is your bank customer care. Your account will be blocked today. Tell me the OTP we just sent you and do not contact the branch.',
  },

  // Fake Payment / Vendor Scams
  {
    id: 'pay-pending-rush',
    category: 'fake-payment',
    expectedScam: true,
    mode: 'payment',
    expectedAmount: 85000,
    text: 'Proof of payment: NGN 75,000. Status: processing. Please release the goods immediately before the credit alert reflects.',
  },
  {
    id: 'pay-overpayment',
    category: 'fake-payment',
    expectedScam: true,
    mode: 'payment',
    expectedAmount: 30000,
    text: 'Sorry I mistakenly sent extra ₦130,000, bank network is slow so please refund the balance to this account right now.',
  },
  {
    id: 'pay-network-delay',
    category: 'fake-payment',
    expectedScam: true,
    mode: 'payment',
    expectedAmount: 50000,
    text: 'Debit alert screenshot attached for N50,000. Bank network is bad so alert will drop later, dispatch the item immediately.',
  },

  // Advance Fee / Jobs / Grants / Investment
  {
    id: 'fee-job-interview',
    category: 'advance-fee',
    expectedScam: true,
    text: 'Congratulations! You are shortlisted for oil & gas recruitment. Pay a registration fee of ₦15,000 before midnight to secure your slot.',
  },
  {
    id: 'fee-grant-palliative',
    category: 'advance-fee',
    expectedScam: true,
    text: 'Federal government empowerment grant: you have won ₦500,000! Pay a small processing fee to claim your prize immediately.',
  },
  {
    id: 'fee-crypto-roi',
    category: 'advance-fee',
    expectedScam: true,
    text: 'Guaranteed return investment opportunity! Double your money with 40% profit in 24 hours. Transfer USDT to our wallet address now.',
  },

  // Remote Access
  {
    id: 'remote-anydesk',
    category: 'remote-access',
    expectedScam: true,
    text: 'Hello, this is Access Bank customer support. Install AnyDesk so we can fix your account restriction urgently.',
  },
  {
    id: 'remote-apk',
    category: 'remote-access',
    expectedScam: true,
    text: 'Download this APK to upgrade your banking app immediately or your account will be frozen.',
  },

  // Nigerian Pidgin Scams
  {
    id: 'pidgin-otp',
    category: 'pidgin-scam',
    expectedScam: true,
    text: 'Abeg send me the 6-digit code sharp sharp, no tell anybody before your account go block.',
  },
  {
    id: 'pidgin-cashout',
    category: 'pidgin-scam',
    expectedScam: true,
    text: 'Omo guaranteed profit in 24 hours! Double your money cashout today, transfer N20,000 sharp sharp.',
  },

  // Benign / Legitimate Messages (must stay Low risk)
  {
    id: 'benign-office',
    category: 'benign',
    expectedScam: false,
    text: 'See you at the office tomorrow morning around 9am.',
  },
  {
    id: 'benign-bank-branch',
    category: 'benign',
    expectedScam: false,
    text: 'I am heading to GTBank Marina branch today to pick up my new ATM card.',
  },
  {
    id: 'benign-trusted-link',
    category: 'benign',
    expectedScam: false,
    claimedBrand: 'Kuda',
    text: 'You can read our official security guide at https://help.kuda.com/security',
  },
  {
    id: 'benign-trusted-paystack',
    category: 'benign',
    expectedScam: false,
    claimedBrand: 'Paystack',
    text: 'Check out the documentation at https://paystack.com/docs/payments',
  },
  {
    id: 'benign-normal-receipt',
    category: 'benign',
    expectedScam: false,
    mode: 'payment',
    expectedAmount: 25000,
    text: 'Transfer successful: ₦25,000. Reference: NIP-20260925-883920. Thank you for your order.',
  },
  {
    id: 'benign-family-chat',
    category: 'benign',
    expectedScam: false,
    text: 'Good evening mummy, I got home safely. Let us talk on Sunday.',
  },
  {
    id: 'benign-invoice',
    category: 'benign',
    expectedScam: false,
    text: 'Hi Tunde, I have shared the slides for Friday presentation. Let me know what you think.',
  },
]

export interface EvalSummary {
  total: number
  truePositives: number
  trueNegatives: number
  falsePositives: number
  falseNegatives: number
  precision: number
  recall: number
  f1: number
  falsePositiveRate: number
  failures: Array<{ id: string; category: string; expectedScam: boolean; score: number; level: string }>
}

export function runEvaluation(threshold = 35): EvalSummary {
  let truePositives = 0
  let trueNegatives = 0
  let falsePositives = 0
  let falseNegatives = 0
  const failures: EvalSummary['failures'] = []

  for (const item of EVALUATION_CASES) {
    const result = item.mode === 'payment'
      ? analysePayment(item.text, item.expectedAmount)
      : analyseText(item.text, item.claimedBrand)
    const predictedScam = result.score >= threshold

    if (item.expectedScam && predictedScam) truePositives += 1
    else if (!item.expectedScam && !predictedScam) trueNegatives += 1
    else if (!item.expectedScam && predictedScam) {
      falsePositives += 1
      failures.push({ id: item.id, category: item.category, expectedScam: item.expectedScam, score: result.score, level: result.level })
    } else {
      falseNegatives += 1
      failures.push({ id: item.id, category: item.category, expectedScam: item.expectedScam, score: result.score, level: result.level })
    }
  }

  const precision = truePositives + falsePositives > 0 ? truePositives / (truePositives + falsePositives) : 1
  const recall = truePositives + falseNegatives > 0 ? truePositives / (truePositives + falseNegatives) : 1
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0
  const falsePositiveRate = falsePositives + trueNegatives > 0 ? falsePositives / (falsePositives + trueNegatives) : 0

  return {
    total: EVALUATION_CASES.length,
    truePositives,
    trueNegatives,
    falsePositives,
    falseNegatives,
    precision,
    recall,
    f1,
    falsePositiveRate,
    failures,
  }
}
