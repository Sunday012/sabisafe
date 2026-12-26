import { useState } from 'react'
import {
  ArrowRight, ArrowUpRight, Check, CheckCircle2, Globe, Languages,
  LockKeyhole, ShieldCheck, Sparkles, Terminal, Zap,
} from 'lucide-react'
import { LearnSection } from '../LearnSection'
import type { GuardKind } from '../features/history'
import { BrandMark } from './BrandMark'
import { GUARDS, QUICK_PRESETS } from './guards'

const EVIDENCE_PILLARS = [
  {
    index: '01',
    title: 'Transparent risk scoring & confidence',
    body: 'Every check scores the exact signals found — spoofed domains, urgency pressure, OTP harvesting, or fake receipt wording — instead of an opaque black-box label.',
  },
  {
    index: '02',
    title: 'Plain English & Nigerian Pidgin',
    body: 'Flip any verdict between clear English and natural Pidgin in one tap, with spoken read-aloud support for family members who prefer listening.',
  },
  {
    index: '03',
    title: 'On-device OCR & Whisper audio AI',
    body: 'Screenshots are read locally with Tesseract OCR and voice notes are transcribed locally with Whisper WASM — sensitive evidence stays on your device.',
  },
]

const PRIVACY_PILLARS = [
  {
    index: '01',
    title: 'Local-first analysis',
    body: 'Message scoring, screenshot OCR, and call transcription run directly inside your browser so private chats and receipts never leave your device unnecessarily.',
  },
  {
    index: '02',
    title: 'Live link inspection',
    body: 'When you ask Link Guard to inspect a URL, our server safely follows redirects, checks HTTPS, and flags lookalike bank domains without exposing your browser.',
  },
  {
    index: '03',
    title: 'Optional Postgres sync',
    body: 'History starts off by default. Sign in only if you want your saved checks synced cleanly across your phone and laptop — delete or pause anytime.',
  },
]

const CHECKLIST_ITEMS = [
  'No account required',
  'English & Nigerian Pidgin',
  'Works offline as a PWA',
  '5 real scam guards',
  'Live destination inspection',
  'Exportable evidence reports',
]

export function DesktopLanding({
  onStart,
  onQuickCheck,
}: {
  onStart: (guard?: GuardKind) => void
  onQuickCheck: (text: string, mode?: 'message' | 'payment') => void
}) {
  const [quickInput, setQuickInput] = useState('')
  const [previewLang, setPreviewLang] = useState<'english' | 'pidgin'>('english')

  const handleQuickSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!quickInput.trim()) {
      onStart('message')
      return
    }
    onQuickCheck(quickInput.trim())
  }

  return (
    <main className="bg-[#F7F8F4] text-[#102A21]">
      {/* 1. Atmospheric Centered Hero + Rising Interactive Tablet Frame */}
      <section className="sabisafe-hero-backdrop relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
        {/* Subtle architectural curved light lines in background */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 760"
          fill="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            d="M980 760V340C980 207.452 1087.45 100 1220 100C1352.55 100 1460 207.452 1460 340V760"
            stroke="white"
            strokeWidth="2.5"
            strokeOpacity="0.65"
          />
          <path
            d="M1110 760V420C1110 315.066 1195.07 230 1300 230C1404.93 230 1490 315.066 1490 420V760"
            stroke="white"
            strokeWidth="1.5"
            strokeOpacity="0.45"
          />
          <path
            d="M-60 760V410C-60 282.975 42.9745 180 170 180C297.025 180 400 282.975 400 410V760"
            stroke="white"
            strokeWidth="1.5"
            strokeOpacity="0.4"
          />
        </svg>

        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          {/* Centered Editorial Hero Copy */}
          <div className="sabisafe-reveal mx-auto flex max-w-3xl flex-col items-center text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D8E2DA] bg-white/85 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#3D5649] shadow-[0_2px_10px_rgba(16,42,33,0.04)] backdrop-blur">
              For Nigerian SMS, WhatsApp, Links, Calls &amp; Alerts
            </span>

            <h1 className="mt-6 text-[clamp(2.85rem,7.2vw,5.65rem)] font-semibold leading-[0.95] tracking-[-0.055em] text-[#102A21]">
              Check am before
              <br />
              you trust it
            </h1>

            <p className="mt-6 max-w-xl text-[17.5px] leading-[1.65] text-[#3D5649] sm:text-[1.24rem] sm:leading-[1.6]">
              Messages, screenshots, links, calls and payment proof in one calm workspace — explained clearly in English or Pidgin.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onStart('message')}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[#102A21] px-7 text-[15.5px] font-medium text-white shadow-[0_12px_28px_-12px_rgba(16,42,33,0.6)] transition hover:bg-[#0F766E]"
              >
                Open safety workspace
              </button>
              <a
                href="#guards"
                className="inline-flex min-h-[52px] items-center gap-2 rounded-full border border-[#D6E0D8] bg-white/95 px-7 text-[15.5px] font-medium text-[#102A21] no-underline transition hover:bg-[#EEF3EE]"
              >
                Explore the 5 guards
              </a>
            </div>
          </div>

          {/* Rising Tablet Bezel — Live Interactive SabiSafe Workspace Preview */}
          <div className="sabisafe-reveal relative mx-auto mt-14 max-w-[1060px] sm:mt-16" style={{ animationDelay: '120ms' }}>
            <div className="rounded-[28px] bg-[#102A21] p-2 ring-1 ring-black/10 shadow-[0_40px_120px_-30px_rgba(16,42,33,0.52)] sm:rounded-[34px] sm:p-3">
              {/* Subtle webcam dot */}
              <div className="mb-1.5 flex justify-center sm:mb-2" aria-hidden="true">
                <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
              </div>

              {/* Tablet Screen */}
              <div className="overflow-hidden rounded-[20px] bg-[#F4F6F3] sm:rounded-[24px]">
                <div className="flex min-h-[430px]">
                  {/* Mini Dark Forest Sidebar inside Tablet */}
                  <aside className="hidden w-[216px] shrink-0 flex-col justify-between border-r border-white/10 bg-[#14352C] p-4 text-white md:flex">
                    <div className="space-y-4">
                      <BrandMark inverted compact />

                      <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.06] p-2.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#D6AD58] font-mono text-[11px] font-bold text-[#102A21]">
                          NG
                        </span>
                        <div className="min-w-0">
                          <strong className="block truncate text-[12.5px] font-semibold text-white">Scam Shield</strong>
                          <small className="block font-mono text-[10px] text-white/55">5 GUARDS READY</small>
                        </div>
                      </div>

                      <div>
                        <span className="mb-1.5 block px-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/45">
                          Guards
                        </span>
                        <div className="space-y-1">
                          {GUARDS.map((guard, index) => (
                            <button
                              key={guard.id}
                              type="button"
                              onClick={() => onStart(guard.id)}
                              className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[12.5px] transition ${
                                index === 0
                                  ? 'bg-[#E7F1ED] font-semibold text-[#102A21] shadow-sm'
                                  : 'font-medium text-white/75 hover:bg-white/10 hover:text-white'
                              }`}
                            >
                              <guard.icon size={14} className={index === 0 ? 'text-[#0F766E]' : 'text-white/60'} />
                              <span className="truncate">{guard.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-[11px] text-white/70">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#7EE2CE]">
                        <LockKeyhole size={11} /> Local-first privacy
                      </span>
                    </div>
                  </aside>

                  {/* Tablet Main Canvas */}
                  <div className="flex min-w-0 flex-1 flex-col">
                    {/* Tablet Topbar */}
                    <div className="flex items-center justify-between gap-3 border-b border-[#E3E7E3] bg-white px-5 py-3.5">
                      <div>
                        <span className="block text-[11px] font-medium text-[#7C8F84]">Safety workspace / Instant check</span>
                        <strong className="text-[16px] font-semibold tracking-[-0.02em] text-[#102A21]">
                          Paste anything suspicious
                        </strong>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="hidden rounded-full border border-[#E3E7E3] bg-[#F4F6F3] px-3 py-1 font-mono text-[11px] text-[#52685D] sm:inline-flex">
                          Offline ready
                        </span>
                        <button
                          type="button"
                          onClick={() => onStart('message')}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E] px-3.5 py-1.5 text-[12.5px] font-medium text-white transition hover:bg-[#0B5E58]"
                        >
                          Full workspace <ArrowUpRight size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Interactive Quick Check Form + 4 KPI Tiles */}
                    <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                      <form
                        onSubmit={handleQuickSubmit}
                        className="rounded-2xl border border-[#E3E7E3] bg-white p-4 shadow-[0_1px_2px_rgba(16,42,33,0.04)]"
                      >
                        <textarea
                          value={quickInput}
                          onChange={(event) => setQuickInput(event.target.value)}
                          rows={3}
                          placeholder="Paste an SMS, WhatsApp text, suspicious link, or payment alert right here…"
                          aria-label="Quick paste suspicious message or link"
                          className="w-full resize-none rounded-xl border border-[#E3E7E3] bg-[#F7F8F4] p-3.5 text-[14px] leading-relaxed text-[#102A21] outline-none transition placeholder:text-[#7C8F84] focus:border-[#0F766E] focus:bg-white focus:ring-4 focus:ring-[#E7F1ED]"
                        />

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="mr-1 text-[11.5px] font-medium text-[#7C8F84]">Try sample:</span>
                            {QUICK_PRESETS.map((preset) => (
                              <button
                                key={preset.label}
                                type="button"
                                onClick={() => onQuickCheck(preset.text, preset.mode)}
                                className="inline-flex items-center gap-1 rounded-full border border-[#DCE4DC] bg-[#F7F8F4] px-3 py-1 text-[12px] font-medium text-[#102A21] transition hover:border-[#0F766E] hover:bg-[#E7F1ED] hover:text-[#0F766E]"
                              >
                                <Sparkles size={11} className="text-[#D6AD58]" />
                                {preset.label}
                              </button>
                            ))}
                          </div>

                          <button
                            type="submit"
                            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#102A21] px-5 text-[13px] font-medium text-white transition hover:bg-[#0F766E]"
                          >
                            {quickInput.trim() ? 'Run evidence check' : 'Launch 5 guards'}
                            <ArrowRight size={14} />
                          </button>
                        </div>
                      </form>

                      {/* 4 Pastel-Badged Metric Cards (Scribe Log dashboard grammar) */}
                      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        <div className="rounded-2xl border border-[#E3E7E3] bg-white p-3.5">
                          <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#E7F1ED] text-[#0F766E]">
                            <ShieldCheck size={16} />
                          </span>
                          <div className="mt-2.5 font-semibold tabular-nums text-[22px] leading-none tracking-[-0.03em] text-[#102A21]">
                            5
                          </div>
                          <span className="mt-1 block text-[12px] text-[#52685D]">Active scam guards</span>
                        </div>

                        <div className="rounded-2xl border border-[#E3E7E3] bg-white p-3.5">
                          <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#F5ECD8] text-[#9A6B16]">
                            <Zap size={16} />
                          </span>
                          <div className="mt-2.5 font-semibold tabular-nums text-[22px] leading-none tracking-[-0.03em] text-[#102A21]">
                            &lt;1s
                          </div>
                          <span className="mt-1 block text-[12px] text-[#52685D]">Instant local verdict</span>
                        </div>

                        <div className="rounded-2xl border border-[#E3E7E3] bg-white p-3.5">
                          <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#E4EBF5] text-[#2B4C7E]">
                            <Languages size={16} />
                          </span>
                          <div className="mt-2.5 font-semibold tabular-nums text-[22px] leading-none tracking-[-0.03em] text-[#102A21]">
                            2
                          </div>
                          <span className="mt-1 block text-[12px] text-[#52685D]">English &amp; Pidgin</span>
                        </div>

                        <div className="rounded-2xl border border-[#E3E7E3] bg-white p-3.5">
                          <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#EEE6F0] text-[#6B3E7A]">
                            <Globe size={16} />
                          </span>
                          <div className="mt-2.5 font-semibold tabular-nums text-[22px] leading-none tracking-[-0.03em] text-[#102A21]">
                            Live
                          </div>
                          <span className="mt-1 block text-[12px] text-[#52685D]">URL redirect check</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Live Status Pill over Tablet Bottom Edge */}
            <div className="-mt-5 flex justify-center">
              <div className="inline-flex items-center gap-3 rounded-full bg-[#102A21]/92 py-1.5 pl-4 pr-2 text-[13px] text-white shadow-lg backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-[#5EEAD4]" />
                <span className="text-white/85">Local-first · No account needed</span>
                <button
                  type="button"
                  onClick={() => onStart('message')}
                  className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold text-white transition hover:bg-white/25"
                >
                  Open <ArrowRight size={12} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Section 1 (#guards) — Warm Alabaster Asymmetric 01-05 List */}
      <section id="guards" className="bg-[#F7F8F4] py-20 lg:py-28">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 md:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-16">
          <div className="md:sticky md:top-28 md:self-start">
            <span className="inline-flex items-center rounded-full border border-[#DBE6DC] bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#3D5649]">
              Five protection guards
            </span>
            <h2 className="mt-5 text-[34px] font-semibold leading-[1.03] tracking-[-0.045em] text-[#102A21] sm:text-[46px]">
              Less guessing.
              <br />
              <span className="text-[#59776A]">More certainty.</span>
            </h2>
            <p className="mt-5 max-w-sm text-[16px] leading-[1.65] text-[#52685D]">
              Whether a scam arrives as a panicked bank SMS, a doctored OPay screenshot, a shady BVN link, or a voice note — pick the exact guard built for it.
            </p>
            <button
              type="button"
              onClick={() => onStart('message')}
              className="mt-7 inline-flex items-center gap-2 text-[14.5px] font-semibold text-[#0F766E] transition hover:text-[#102A21]"
            >
              Open all 5 guards <ArrowRight size={16} />
            </button>
          </div>

          <div className="divide-y divide-[#E0E9E0] border-y border-[#DBE6DC]">
            {GUARDS.map((guard, index) => (
              <button
                key={guard.id}
                type="button"
                onClick={() => onStart(guard.id)}
                className="group flex w-full items-center gap-4 py-6 text-left transition hover:bg-white/60 sm:gap-6 sm:px-3"
              >
                <span className="w-7 shrink-0 font-mono text-[13px] font-medium tabular-nums text-[#7C8F84]">
                  0{index + 1}
                </span>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#CFDCD2] bg-white text-[#102A21] transition group-hover:border-[#0F766E] group-hover:bg-[#0F766E] group-hover:text-white">
                  <guard.icon size={18} strokeWidth={1.8} />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[19px] font-semibold tracking-[-0.025em] text-[#102A21]">{guard.label}</h3>
                  <p className="mt-0.5 text-[14.5px] leading-relaxed text-[#52685D]">{guard.hint}</p>
                </div>
                <ArrowUpRight
                  size={18}
                  className="shrink-0 text-[#7C8F84] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0F766E]"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Section 2 (#evidence) — Crisp White with Architectural Dashed Rails + Editorial Collage */}
      <section id="evidence" className="border-y border-[#E3E7E3] bg-white">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="border-x-0 border-dashed border-[#DFE4DC] py-20 md:border-x md:px-10 lg:py-28">
            <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
              <div className="space-y-10 lg:col-span-6">
                <div>
                  <span className="inline-flex items-center rounded-full border border-[#E3E7E3] bg-[#F7F8F4] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#3D5649]">
                    Evidence-first verdicts
                  </span>
                  <h2 className="mt-5 text-[34px] font-semibold leading-[1.03] tracking-[-0.045em] text-[#102A21] sm:text-[46px]">
                    Every red flag.
                    <br />
                    <span className="text-[#59776A]">Clearly explained.</span>
                  </h2>
                </div>

                <div className="divide-y divide-[#E7EBE4] border-t border-[#E7EBE4]">
                  {EVIDENCE_PILLARS.map((item) => (
                    <div key={item.index} className="py-6">
                      <span className="font-mono text-[11.5px] font-semibold tabular-nums text-[#0F766E]">{item.index}</span>
                      <h3 className="mt-2 text-[20px] font-semibold tracking-[-0.025em] text-[#102A21]">{item.title}</h3>
                      <p className="mt-2 text-[15px] leading-[1.68] text-[#52685D]">{item.body}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Architectural Editorial Collage */}
              <div className="relative pt-6 pb-8 lg:sticky lg:top-28 lg:col-span-6">
                {/* Warm gold offset block */}
                <div
                  aria-hidden="true"
                  className="absolute -left-2 top-0 h-28 w-28 rounded-2xl bg-[#D6AD58] sm:left-2"
                />
                {/* Deep forest dot-grid block */}
                <div
                  aria-hidden="true"
                  className="sabisafe-dot-grid absolute -right-2 bottom-0 h-44 w-56 rounded-2xl bg-[#102A21] sm:right-0"
                />

                {/* Overlapping Cream Evidence Window */}
                <div className="relative z-10 mx-auto max-w-[460px] overflow-hidden rounded-2xl border border-[#E3E6DC] bg-[#F6F5EF] shadow-[0_30px_80px_-30px_rgba(16,42,33,0.45)]">
                  <div className="flex items-center justify-between border-b border-[#E3E6DC] bg-white/80 px-4 py-3">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#E07A5F]/60" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#D6AD58]/70" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#0F766E]/60" />
                    </div>
                    <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#59776A]">
                      Evidence report · live
                    </span>
                    <div className="inline-flex rounded-full border border-[#DCE4DC] bg-white p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setPreviewLang('english')}
                        className={`rounded-full px-2.5 py-0.5 font-medium transition ${
                          previewLang === 'english' ? 'bg-[#102A21] text-white' : 'text-[#52685D]'
                        }`}
                      >
                        ENG
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewLang('pidgin')}
                        className={`rounded-full px-2.5 py-0.5 font-medium transition ${
                          previewLang === 'pidgin' ? 'bg-[#102A21] text-white' : 'text-[#52685D]'
                        }`}
                      >
                        PIDGIN
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4 p-5">
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#F5C7C7] bg-[#FFF8F8] px-4 py-3">
                      <div>
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#B92B2B]">
                          High risk · Bank impersonation
                        </span>
                        <strong className="mt-0.5 block text-[15px] font-semibold text-[#102A21]">
                          Urgency + BVN link mismatch
                        </strong>
                      </div>
                      <span className="rounded-xl bg-[#B92B2B] px-3 py-1.5 font-mono text-[16px] font-bold tabular-nums text-white">
                        92
                      </span>
                    </div>

                    <div className="rounded-xl border border-[#E3E6DC] bg-white p-4 text-[13.5px] leading-6 text-[#3D5649]">
                      &ldquo;Dear customer, your bank account will be{' '}
                      <mark className="rounded bg-[#FDECEC] px-1 text-[#991B1B]">suspended today</mark>. Click this link
                      immediately to{' '}
                      <mark className="rounded bg-[#FDECEC] px-1 text-[#991B1B]">update your BVN</mark>:{' '}
                      <mark className="rounded bg-[#FEF3DC] px-1 font-mono text-[12px] text-[#9A5B06]">
                        gtbank-secure-update.xyz
                      </mark>
                      &rdquo;
                    </div>

                    <div className="rounded-xl bg-[#102A21] p-4 text-white">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D6AD58]">
                        <Terminal size={11} /> Safest next step
                      </span>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/90">
                        {previewLang === 'english'
                          ? 'Do not tap the link or enter your BVN. GTBank never asks for BVN updates via an .xyz domain. Open your official bank app directly to verify.'
                          : 'No click dat link at all, and no drop your BVN. Real bank no dey use .xyz website collect BVN. Open your normal bank app check your account.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Section 3 (#privacy) — Full-Bleed Obsidian Dark Break with 1px Hairline Bento */}
      <section id="privacy" className="bg-[#081510] py-20 text-white lg:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/15 bg-[#10251C] text-[#D6AD58]">
              <LockKeyhole size={20} />
            </span>
            <h2 className="mt-6 text-[34px] font-semibold leading-[1.03] tracking-[-0.045em] text-white sm:text-[50px]">
              Private by default.
              <br />
              <span className="text-white/60">Verified by evidence.</span>
            </h2>
            <p className="mt-5 max-w-xl text-[16px] leading-[1.68] text-white/65">
              Built for people who handle sensitive messages, bank alerts, and family chats every day — without sacrificing speed or clarity.
            </p>
          </div>

          {/* 3-Column 1px-Gap Hairline Grid */}
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-white/15 bg-white/15 sm:grid-cols-3">
            {PRIVACY_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="flex flex-col justify-between bg-[#10251C] p-7 transition hover:bg-[#143026] sm:p-8"
              >
                <span className="font-mono text-[12px] font-medium tabular-nums text-[#D6AD58]">{pillar.index}</span>
                <div className="mt-10">
                  <h3 className="text-[20px] font-semibold tracking-[-0.025em] text-white">{pillar.title}</h3>
                  <p className="mt-2.5 text-[14.5px] leading-[1.68] text-white/70">{pillar.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Safety Centre */}
      <div className="bg-[#F7F8F4]">
        <LearnSection onOpenTool={(tool) => onStart(tool as GuardKind)} onCheck={() => onStart('message')} />
      </div>

      {/* 6. Closing High-Contrast Bento (Sage-Cream #EEF2EA) */}
      <section className="border-t border-[#DFE6DF] bg-[#EEF2EA] py-20 lg:py-24">
        <div className="mx-auto grid max-w-6xl gap-4 px-5 sm:px-8 md:grid-cols-2">
          {/* Left Deep Forest Checklist Card */}
          <div className="flex flex-col justify-between rounded-[24px] bg-[#14352C] p-7 text-white sm:p-9">
            <div>
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-[#D6AD58]">
                <ShieldCheck size={22} />
              </span>
              <h2 className="mt-6 text-[30px] font-semibold leading-[1.06] tracking-[-0.04em] text-white sm:text-[36px]">
                Built for Nigeria.
                <br />
                <span className="text-white/65">Ready offline.</span>
              </h2>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/70">
                Keep SabiSafe one tap away on your phone or browser whenever an unexpected alert, transfer screenshot, or urgent message lands.
              </p>
            </div>

            <ul className="mt-8 grid grid-cols-1 gap-3 border-t border-white/15 pt-6 min-[380px]:grid-cols-2">
              {CHECKLIST_ITEMS.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-[14px] text-white/90">
                  <Check size={15} className="shrink-0 text-[#D6AD58]" strokeWidth={2.5} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Off-White CTA Card with Gold-Circle Arrow Pill */}
          <div className="flex flex-col justify-between rounded-[24px] border border-[#DCE4DC] bg-white p-7 sm:p-9">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5ECD8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8A5D12]">
                <CheckCircle2 size={13} /> Free to use
              </span>
              <h2 className="mt-6 text-[30px] font-semibold leading-[1.06] tracking-[-0.04em] text-[#102A21] sm:text-[36px]">
                Verify your first message in five seconds.
              </h2>
              <p className="mt-3 max-w-md text-[15.5px] leading-relaxed text-[#52685D]">
                Jump straight into the 5-guard workspace without signing up, or create a free account to keep your history synced across devices.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 pt-4">
              <button
                type="button"
                onClick={() => onStart('message')}
                className="group inline-flex h-[54px] items-center gap-3 rounded-full bg-[#102A21] pl-6 pr-2 text-[15px] font-medium text-white transition hover:bg-[#173F35]"
              >
                <span>Open SabiSafe</span>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[#D6AD58] text-[#102A21] transition group-hover:translate-x-0.5">
                  <ArrowRight size={17} strokeWidth={2.3} />
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
