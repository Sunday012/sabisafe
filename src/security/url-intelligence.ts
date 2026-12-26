import type { Evidence, Severity, UrlInspection } from './types'

export const URL_REGEX = /(?:https?:\/\/|www\.)[^\s]+/gi
const BARE_DOMAIN_REGEX = /^[\w.-]+\.[a-z]{2,}(?:\/[^\s]*)?$/i
const SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'rb.gy', 'is.gd', 'tiny.cc',
  'shorturl.at', 'rebrand.ly', 'ow.ly', 'buff.ly', 't.ly', 's.id',
])
const HIGH_ABUSE_TLDS = /\.(?:xyz|top|click|live|buzz|rest|work|loan|shop|site|online|club|icu|vip|tk|ml|ga|cf|gq|cfd|sbs)$/i
const DECEPTIVE_HOST_WORDS = /(?:login|verify|secure|update|confirm|bvn|nin|kyc|wallet|support|account|claim|bonus|promo)/i

export const BRAND_ALIASES: Record<string, string[]> = {
  gtbank: ['gtbank.com', 'gtcoplc.com'],
  guarantytrustbank: ['gtbank.com', 'gtcoplc.com'],
  gtco: ['gtbank.com', 'gtcoplc.com'],
  accessbank: ['accessbankplc.com'],
  zenithbank: ['zenithbank.com'],
  zenith: ['zenithbank.com'],
  firstbank: ['firstbanknigeria.com'],
  uba: ['uba.com', 'ubagroup.com'],
  fcmb: ['fcmb.com'],
  stanbic: ['stanbicibtcbank.com'],
  stanbicibtc: ['stanbicibtcbank.com'],
  fidelitybank: ['fidelitybank.ng'],
  sterlingbank: ['sterling.ng'],
  unionbank: ['unionbankng.com'],
  wemabank: ['wemabank.com', 'alat.ng'],
  alat: ['alat.ng', 'wemabank.com'],
  polarisbank: ['polarisbanklimited.com'],
  ecobank: ['ecobank.com'],
  keystonebank: ['keystonebankng.com'],
  providusbank: ['providusbank.com'],
  kuda: ['kuda.com'],
  opay: ['opayweb.com', 'opaycheckout.com'],
  palmpay: ['palmpay.com'],
  moniepoint: ['moniepoint.com'],
  flutterwave: ['flutterwave.com'],
  paystack: ['paystack.com'],
  piggyvest: ['piggyvest.com'],
  cowrywise: ['cowrywise.com'],
  carbon: ['getcarbon.co'],
  fairmoney: ['fairmoney.io'],
  mtn: ['mtn.ng', 'mtn.com'],
  airtel: ['airtel.com.ng'],
  glo: ['gloworld.com'],
  jumia: ['jumia.com.ng'],
  konga: ['konga.com'],
  netflix: ['netflix.com'],
  whatsapp: ['whatsapp.com', 'wa.me'],
  nimc: ['nimc.gov.ng'],
  cbn: ['cbn.gov.ng'],
  efcc: ['efcc.gov.ng'],
  firs: ['firs.gov.ng'],
  jamb: ['jamb.gov.ng'],
}

export const TRUSTED_DOMAINS = [...new Set(Object.values(BRAND_ALIASES).flat())]

/** Brand keywords distinctive enough to detect lookalike domains without a claimed brand. */
const SPOOF_WATCH_BRANDS: Array<{ keyword: string; label: string; domains: string[] }> = [
  { keyword: 'gtbank', label: 'GTBank', domains: BRAND_ALIASES.gtbank! },
  { keyword: 'accessbank', label: 'Access Bank', domains: BRAND_ALIASES.accessbank! },
  { keyword: 'zenithbank', label: 'Zenith Bank', domains: BRAND_ALIASES.zenithbank! },
  { keyword: 'firstbank', label: 'FirstBank', domains: BRAND_ALIASES.firstbank! },
  { keyword: 'stanbic', label: 'Stanbic IBTC', domains: BRAND_ALIASES.stanbic! },
  { keyword: 'fidelitybank', label: 'Fidelity Bank', domains: BRAND_ALIASES.fidelitybank! },
  { keyword: 'wemabank', label: 'Wema Bank', domains: BRAND_ALIASES.wemabank! },
  { keyword: 'opay', label: 'OPay', domains: BRAND_ALIASES.opay! },
  { keyword: 'palmpay', label: 'PalmPay', domains: BRAND_ALIASES.palmpay! },
  { keyword: 'kuda', label: 'Kuda', domains: BRAND_ALIASES.kuda! },
  { keyword: 'moniepoint', label: 'Moniepoint', domains: BRAND_ALIASES.moniepoint! },
  { keyword: 'paystack', label: 'Paystack', domains: BRAND_ALIASES.paystack! },
  { keyword: 'flutterwave', label: 'Flutterwave', domains: BRAND_ALIASES.flutterwave! },
  { keyword: 'piggyvest', label: 'PiggyVest', domains: BRAND_ALIASES.piggyvest! },
  { keyword: 'jumia', label: 'Jumia', domains: BRAND_ALIASES.jumia! },
  { keyword: 'netflix', label: 'Netflix', domains: BRAND_ALIASES.netflix! },
  { keyword: 'whatsapp', label: 'WhatsApp', domains: BRAND_ALIASES.whatsapp! },
  { keyword: 'nimc', label: 'NIMC', domains: BRAND_ALIASES.nimc! },
  { keyword: 'efcc', label: 'EFCC', domains: BRAND_ALIASES.efcc! },
]

function parseUrl(value: string): URL | null {
  try { return new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`) } catch { return null }
}

const canonicalBrand = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]/g, '')
export const belongsTo = (domain: string, expectedDomains: string[]): boolean =>
  expectedDomains.some((expected) => domain === expected || domain.endsWith(`.${expected}`))

export const findUrls = (text: string): string[] =>
  text.match(URL_REGEX) || (BARE_DOMAIN_REGEX.test(text.trim()) ? [text.trim()] : [])

const finding = (
  id: string,
  title: string,
  points: number,
  detail: string,
  pidgin: string,
  severity: Severity = 'high',
  excerpt?: string,
): Evidence => ({ id, title, points, detail, pidgin, severity, source: 'url-intelligence', excerpt })

/** Return deterministic URL facts and evidence without making a network request. */
export function inspectUrls(text: string, claimedBrand = ''): UrlInspection[] {
  const expectedDomains = BRAND_ALIASES[canonicalBrand(claimedBrand)] || []
  return findUrls(text).map((rawValue) => {
    const value = rawValue.replace(/[),.!?;:]+$/, '')
    const parsed = parseUrl(value)
    if (!parsed) {
      return {
        value,
        risky: true,
        evidence: [finding(`url-malformed-${value}`, 'Malformed link', 26, 'The link is not a valid web address.', 'This link no be correct website address.', 'high', value)],
      }
    }

    const domain = parsed.hostname.replace(/^www\./, '').toLowerCase()
    const evidence: Evidence[] = []
    const trusted = belongsTo(domain, TRUSTED_DOMAINS)

    if (parsed.username || parsed.password) {
      evidence.push(finding(`url-at-trick-${domain}`, 'Deceptive @ link trick', 30, 'The link hides its real destination behind an "@" sign to look like a trusted site.', 'The link use "@" trick hide the real website wey e dey carry you go.', 'critical', value))
    }
    if (SHORTENERS.has(domain)) {
      evidence.push(finding(`url-shortened-${domain}`, 'Hidden link destination', 24, 'The shortened URL hides its final destination.', 'Short link hide the real website wey e wan carry you go.', 'high', value))
    }
    if (domain.includes('xn--')) {
      evidence.push(finding(`url-punycode-${domain}`, 'Lookalike domain', 30, 'The domain uses encoded lookalike characters.', 'The website use lookalike letters to deceive person.', 'critical', domain))
    }
    if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(domain)) {
      evidence.push(finding(`url-ip-${domain}`, 'Unrecognisable destination', 27, 'The link uses an IP address instead of a recognisable domain.', 'The link use number instead of website name.', 'high', domain))
    }
    if (HIGH_ABUSE_TLDS.test(domain)) {
      evidence.push(finding(`url-tld-${domain}`, 'Suspicious link ending', 24, 'The domain ending is frequently abused in disposable scam sites.', 'This website ending get warning signs and scammers dey use am well-well.', 'high', domain))
    }

    let flaggedBrandMismatch = false
    if (expectedDomains.length && !belongsTo(domain, expectedDomains)) {
      flaggedBrandMismatch = true
      evidence.push(finding(`url-brand-${domain}`, 'Brand and domain mismatch', 30, `The domain does not belong to ${claimedBrand}.`, `This website no belong to ${claimedBrand}.`, 'critical', domain))
    }

    if (!flaggedBrandMismatch && !trusted) {
      const spoofed = SPOOF_WATCH_BRANDS.find((brand) => domain.includes(brand.keyword) && !belongsTo(domain, brand.domains))
      if (spoofed) {
        evidence.push(finding(`url-spoof-${domain}`, 'Lookalike brand domain', 28, `The address uses "${spoofed.label}" in the link, but "${domain}" is not an official ${spoofed.label} domain.`, `The link put "${spoofed.label}" name inside, but "${domain}" no be real ${spoofed.label} website.`, 'critical', domain))
      } else if (DECEPTIVE_HOST_WORDS.test(domain) && (domain.split('.').length >= 3 || domain.includes('-'))) {
        evidence.push(finding(`url-deceptive-${domain}`, 'Suspicious domain pattern', 18, `The domain "${domain}" combines security or account keywords often seen on phishing pages.`, `The website "${domain}" join security words wey phishing sites dey use deceive people.`, 'high', domain))
      }
    }

    if (parsed.protocol !== 'https:') {
      evidence.push(finding(`url-http-${domain}`, 'Unencrypted connection', 16, 'The connection is not protected with HTTPS.', 'The website connection no get proper protection.', 'medium', value))
    }

    return { value, domain, trusted, risky: evidence.length > 0, evidence }
  })
}
