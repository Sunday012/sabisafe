import type { Evidence, Severity } from './types'

export interface MessageSignal {
  id: string
  category: string
  points: number
  severity: Severity
  pattern: RegExp
  detail: string
  pidgin: string
}

/**
 * Declarative message-signal catalogue covering common English and Nigerian
 * Pidgin social-engineering tactics. Detectors emit evidence; policy scores it.
 */
export const MESSAGE_SIGNALS: MessageSignal[] = [
  {
    id: 'urgency',
    category: 'False urgency',
    points: 17,
    severity: 'medium',
    pattern: /\b(?:urgent(?:ly)?|immediately|act fast|hurry|expire[sd]?|deadline|last chance|before midnight|sharp[- ]?sharp|right now|within\s+\d+\s*(?:min(?:ute)?s?|hours?|hrs?|days?)|no delay|before it(?:'s| is) too late|(?:suspend(?:ed)?|block(?:ed)?|close[sd]?|verify|update|act|pay)[^.!?\n]{0,28}\btoday)\b/i,
    detail: 'The message pressures you to act before you can verify it.',
    pidgin: 'The message dey rush you make you no get time verify am.',
  },
  {
    id: 'threat',
    category: 'Threat or pressure',
    points: 18,
    severity: 'high',
    pattern: /\b(?:suspend(?:ed)?|block(?:ed)?|restrict(?:ed)?|close[sd]?|deactivat(?:e|ed)|arrest(?:ed)?|lose access|freeze|frozen|terminat(?:e|ed)|blacklisted|legal action|go block|go close)\b/i,
    detail: 'It uses a threat to trigger fear and a quick response.',
    pidgin: 'Dem dey threaten you so fear go make you act sharp-sharp.',
  },
  {
    id: 'secrets',
    category: 'Sensitive information request',
    points: 25,
    severity: 'critical',
    pattern: /\b(?:otp|pin|mpin|password|passcode|bvn|cvv|card details?|card number|login(?: details)?|verification code|security code|token code|atm pin)\b/i,
    detail: 'It mentions private banking or identity information that should never be shared.',
    pidgin: 'E mention private bank details wey you no suppose share with anybody.',
  },
  {
    id: 'otp-hijack',
    category: 'Account takeover code lure',
    points: 34,
    severity: 'critical',
    pattern: /\b(?:6[- ]?digit code|six[- ]?digit code|whatsapp (?:code|verification)|sent (?:you )?(?:a )?code by mistake|forward the code|send (?:me )?the code|read (?:me )?the code|tell me the (?:otp|code))\b/i,
    detail: 'Scammers ask for a one-time code sent to your phone so they can hijack your WhatsApp or bank account.',
    pidgin: 'Scammers dey ask for code wey enter your phone so dem fit hijack your WhatsApp or bank account.',
  },
  {
    id: 'sim-nin',
    category: 'Identity or SIM-swap lure',
    points: 20,
    severity: 'high',
    pattern: /\b(?:update your bvn|bvn (?:update|validation|upgrade|verification)|link your nin|nin (?:verification|update|linkage)|sim (?:swap|will be blocked|barring)|kyc (?:update|upgrade|verification)|re-?validate your account)\b/i,
    detail: 'It uses BVN, NIN, KYC, or SIM-blocking claims to push you into handing over identity details.',
    pidgin: 'Dem dey use BVN, NIN, KYC, or SIM block story trick you give out your private details.',
  },
  {
    id: 'money',
    category: 'Payment request',
    points: 20,
    severity: 'high',
    pattern: /\b(?:transfer|send (?:me )?(?:money|cash|funds|₦|ngn)|pay(?:ment)? (?:into|to|now|immediately)|pay (?:a |the )?(?:[\w-]+\s+)?fee|crypto|bitcoin|usdt|gift ?card|wallet address|wire funds)\b/i,
    detail: 'It asks for money or a hard-to-reverse form of payment.',
    pidgin: 'Dem want make you send money for way wey fit hard to reverse.',
  },
  {
    id: 'advance-fee',
    category: 'Upfront fee lure',
    points: 22,
    severity: 'high',
    pattern: /\b(?:registration fee|interview fee|training fee|clearance fee|customs fee|processing fee|activation fee|unlock fee|delivery fee before|pay[^.!?\n]{0,20}to claim|small fee to release|upfront fee)\b/i,
    detail: 'Legitimate jobs, prizes, loans, and grants do not require an upfront fee to unlock them.',
    pidgin: 'Real job, loan, grant, or prize no dey ask make you pay fee first before you collect am.',
  },
  {
    id: 'reward',
    category: 'Unrealistic promise',
    points: 22,
    severity: 'high',
    pattern: /\b(?:you (?:have )?won|lucky winner|giveaway|double your|guaranteed (?:return|profit)|investment opportunity|free cash|claim (?:your )?(?:prize|reward|bonus|grant|palliative)|cashout|daily roi|profit in \d+\s*(?:hours?|days?))\b/i,
    detail: 'The reward or return sounds unusually generous.',
    pidgin: 'The reward too sweet to be true.',
  },
  {
    id: 'impersonation',
    category: 'Impersonation pattern',
    points: 14,
    severity: 'medium',
    pattern: /\b(?:dear (?:customer|user|valued|beneficiary)|your bank|customer (?:care|support|service)|support team|federal government|efcc|cbn|nimc|ndic|whatsapp support|(?:this is|calling from|official)\s+(?:gtbank|access bank|zenith|first ?bank|uba|fcmb|opay|palmpay|kuda|moniepoint|mtn|airtel|glo)|(?:friend|mum|dad|bro|sis)[^.!?\n]{0,25}new number|new number[^.!?\n]{0,25}(?:help|money|urgent)|ceo|managing director)\b/i,
    detail: 'The sender uses a generic identity or claims authority without proof.',
    pidgin: 'The sender claim big name but no show proof say na really them.',
  },
  {
    id: 'secrecy',
    category: 'Isolation tactic',
    points: 20,
    severity: 'high',
    pattern: /\b(?:don['’]?t tell|no tell anybody|keep (?:this |am )?secret|between (?:us|you and me)|confidential|do not contact|don['’]?t call the (?:bank|branch))\b/i,
    detail: 'It discourages you from checking with someone you trust.',
    pidgin: 'Dem no want make you ask another person whether e real.',
  },
  {
    id: 'remote',
    category: 'Remote-access request',
    points: 26,
    severity: 'critical',
    pattern: /\b(?:anydesk|teamviewer|rustdesk|quicksupport|install (?:this|the) (?:app|apk)|download (?:this|the) apk|screen shar(?:e|ing)|remote access)\b/i,
    detail: 'Remote-access software or unverified APKs can give a scammer full control of your device.',
    pidgin: 'That app fit give scammer full control of your phone or computer.',
  },
]

function excerptAroundMatch(text: string, match: RegExpExecArray | null, radius = 34): string | undefined {
  if (!match) return undefined
  const start = Math.max(0, match.index - radius)
  const end = Math.min(text.length, match.index + match[0].length + radius)
  return `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${end < text.length ? '…' : ''}`
}

export function detectMessageSignals(text: string): Evidence[] {
  return MESSAGE_SIGNALS.flatMap((signal) => {
    const match = signal.pattern.exec(text)
    if (!match) return []
    return [{
      id: signal.id,
      title: signal.category,
      points: signal.points,
      severity: signal.severity,
      detail: signal.detail,
      pidgin: signal.pidgin,
      source: 'message-language',
      excerpt: excerptAroundMatch(text, match),
    }]
  })
}
