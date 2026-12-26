import { useEffect, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, History, Home,
  Languages, LockKeyhole, Plus, Search, ShieldCheck, Smartphone,
} from 'lucide-react'
import { CONCERNS } from '../features/preferences'
import type { AppPreferences } from '../features/preferences'
import type { GuardKind } from '../features/history'
import { BrandMark } from './BrandMark'
import type { BeforeInstallPromptEvent } from './guards'

export type MobileView = 'home' | 'check' | 'history' | 'learn'

export function Header({
  inDashboard,
  onEnterApp,
  onSelectGuard,
  onProfile,
  signedIn,
  installPrompt,
  onInstall,
}: {
  inDashboard: boolean
  onEnterApp: () => void
  onSelectGuard?: (guard: GuardKind) => void
  onProfile: () => void
  signedIn: boolean
  installPrompt: BeforeInstallPromptEvent | null
  onInstall: () => Promise<void>
}) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 sm:px-5">
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between gap-4 transition-all duration-500 ${
          scrolled
            ? 'mt-3 h-14 rounded-2xl border border-[#DCE4DC] bg-white/95 px-4 shadow-[0_12px_32px_rgba(8,21,16,0.14)] ring-1 ring-black/[0.04] backdrop-blur-xl sm:px-5'
            : 'mt-0 h-16 border border-transparent bg-transparent px-2 sm:h-[76px] sm:px-3'
        }`}
      >
        <a href="#top" className="no-underline">
          <BrandMark compact />
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          <a
            href="#guards"
            className="text-[14px] font-medium text-[#3D5649] no-underline transition hover:text-[#102A21]"
          >
            The guards
          </a>
          <a
            href="#evidence"
            className="text-[14px] font-medium text-[#3D5649] no-underline transition hover:text-[#102A21]"
          >
            Evidence
          </a>
          <a
            href="#privacy"
            className="text-[14px] font-medium text-[#3D5649] no-underline transition hover:text-[#102A21]"
          >
            Privacy
          </a>
          <a
            href="#learn"
            className="text-[14px] font-medium text-[#3D5649] no-underline transition hover:text-[#102A21]"
          >
            Safety Centre
          </a>
        </nav>

        <div className="flex items-center gap-2">
          {installPrompt && (
            <button
              type="button"
              onClick={() => void onInstall()}
              className="hidden h-9 items-center gap-1.5 rounded-full border border-[#CAD8CE] bg-white/75 px-3.5 text-[13px] font-medium text-[#102A21] backdrop-blur transition hover:bg-white lg:inline-flex"
            >
              <Smartphone size={14} className="text-[#0F766E]" />
              Install
            </button>
          )}
          <button
            type="button"
            onClick={onProfile}
            className="hidden h-9 items-center rounded-full border border-[#CAD8CE] bg-white/75 px-4 text-[13.5px] font-medium text-[#102A21] backdrop-blur transition hover:bg-white sm:inline-flex"
          >
            {signedIn ? 'Profile' : 'Sign in'}
          </button>
          <button
            type="button"
            onClick={() => (onSelectGuard ? onSelectGuard('message') : onEnterApp())}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13.5px] font-medium transition ${
              scrolled
                ? 'bg-[#0F766E] text-white hover:bg-[#0B5E58]'
                : 'bg-[#E9EDE6] text-[#102A21] hover:bg-[#102A21] hover:text-white'
            }`}
          >
            {inDashboard ? 'Workspace' : 'Get started'}
          </button>
        </div>
      </div>
    </header>
  )
}

export function MobileNavigation({
  view,
  onChange,
  onQuickAction,
}: {
  view: MobileView
  onChange: (view: MobileView) => void
  onQuickAction: () => void
}) {
  const leftItems: Array<{ id: MobileView; label: string; icon: LucideIcon }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'check', label: 'Guards', icon: Search },
  ]
  const rightItems: Array<{ id: MobileView; label: string; icon: LucideIcon }> = [
    { id: 'history', label: 'History', icon: History },
    { id: 'learn', label: 'Guides', icon: BookOpen },
  ]

  const renderTab = (item: { id: MobileView; label: string; icon: LucideIcon }) => {
    const active = view === item.id
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onChange(item.id)}
        className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10.5px] transition active:scale-95 ${
          active ? 'font-semibold text-[#0F766E]' : 'font-medium text-[#7C8F84]'
        }`}
      >
        <item.icon size={20} strokeWidth={active ? 2.2 : 1.7} />
        <span>{item.label}</span>
      </button>
    )
  }

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E3E7E3] bg-white/95 px-2 pb-[max(10px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl"
      aria-label="App navigation"
    >
      <div className="mx-auto grid max-w-[480px] grid-cols-5 items-center">
        {leftItems.map(renderTab)}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onQuickAction}
            aria-label="New safety check"
            className="-mt-4 grid h-12 w-12 place-items-center rounded-full bg-[#102A21] text-[#D6AD58] shadow-[0_10px_24px_rgba(16,42,33,0.34)] transition active:scale-95"
          >
            <Plus size={22} strokeWidth={2.4} />
          </button>
        </div>
        {rightItems.map(renderTab)}
      </div>
    </nav>
  )
}

export function MobileOnboarding({
  initialPage,
  initialPreferences,
  onComplete,
}: {
  initialPage: number
  initialPreferences: AppPreferences
  onComplete: (preferences: AppPreferences) => void
}) {
  const [page, setPage] = useState(initialPage)
  const [preferences, setPreferences] = useState(initialPreferences)

  const steps = [
    {
      kicker: '01 / WELCOME',
      title: 'Check before you trust.',
      text: 'Inspect suspicious messages, screenshots, links, recorded calls, and payment proof in one calm workspace.',
      bullets: ['Built for Nigerian scam tactics', 'Explains in English and Pidgin', 'Local-first privacy by default'],
    },
    {
      kicker: '02 / EVIDENCE FIRST',
      title: 'See every red flag clearly.',
      text: 'SabiSafe shows the exact phrases, lookalike domains, and tactic combinations behind every verdict.',
      bullets: ['Transparent risk score & confidence', 'Inline phrase and URL highlights', 'Downloadable incident summary'],
    },
    {
      kicker: '03 / PREFERENCES',
      title: 'Choose your guidance.',
      text: 'Pick your preferred explanation language and the scam patterns you care about most.',
      bullets: [],
    },
    {
      kicker: '04 / PRIVACY',
      title: 'Your checks stay yours.',
      text: 'History is turned off by default. Enable it only if you want checks saved on this device.',
      bullets: [],
    },
  ]

  const current = steps[page] ?? steps[0]!

  return (
    <main className="sabisafe-hero-backdrop flex min-h-[100dvh] flex-col justify-between px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-5">
      <div className="flex items-center justify-between">
        <BrandMark compact />
        {page < 3 && (
          <button
            type="button"
            onClick={() => onComplete(preferences)}
            className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[#3D5649] hover:bg-white/70 hover:text-[#102A21]"
          >
            Skip
          </button>
        )}
      </div>

      <div className="mx-auto my-6 w-full max-w-[440px]" aria-live="polite">
        <div className="rounded-[26px] border border-[#DCE4DC] bg-white/95 p-6 shadow-[0_24px_60px_-24px_rgba(16,42,33,0.18)] backdrop-blur">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F1ED] px-3 py-1 font-mono text-[10.5px] font-semibold tracking-[0.08em] text-[#0F766E]">
            <ShieldCheck size={13} />
            {current.kicker}
          </span>
          <h1 className="mt-4 text-[30px] font-semibold leading-[1.08] tracking-[-0.04em] text-[#102A21]">{current.title}</h1>
          <p className="mt-3 text-[15px] leading-[1.6] text-[#3D5649]">{current.text}</p>

          {current.bullets.length > 0 && (
            <ul className="mt-5 space-y-2.5 border-t border-[#E3E7E3] pt-5">
              {current.bullets.map((bullet) => (
                <li key={bullet} className="flex items-center gap-2.5 text-[14px] text-[#102A21]">
                  <CheckCircle2 size={16} className="shrink-0 text-[#0F766E]" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          )}

          {page === 2 && (
            <div className="mt-5 space-y-5 border-t border-[#E3E7E3] pt-5">
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-[#102A21]">
                  <Languages size={15} className="text-[#0F766E]" /> Explanation language
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(['english', 'pidgin'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setPreferences({ ...preferences, language: lang })}
                      className={`rounded-full border px-4 py-2.5 text-[14px] font-medium transition ${
                        preferences.language === lang
                          ? 'border-[#102A21] bg-[#102A21] text-white'
                          : 'border-[#DCE4DC] bg-white text-[#3D5649]'
                      }`}
                    >
                      {lang === 'english' ? 'English' : 'Nigerian Pidgin'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[13px] font-semibold text-[#102A21]">Primary focus</p>
                <div className="grid grid-cols-2 gap-2">
                  {CONCERNS.map((concern) => (
                    <button
                      key={concern.id}
                      type="button"
                      onClick={() => setPreferences({ ...preferences, concern: concern.id })}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-[13px] font-medium transition ${
                        preferences.concern === concern.id
                          ? 'border-[#0F766E] bg-[#E7F1ED] text-[#102A21]'
                          : 'border-[#E3E7E3] bg-white text-[#3D5649]'
                      }`}
                    >
                      <concern.icon size={15} className="shrink-0 text-[#0F766E]" />
                      <span className="truncate">{concern.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {page === 3 && (
            <div className="mt-5 space-y-3 border-t border-[#E3E7E3] pt-5">
              <button
                type="button"
                onClick={() => setPreferences({ ...preferences, historyEnabled: !preferences.historyEnabled })}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition ${
                  preferences.historyEnabled
                    ? 'border-[#0F766E] bg-[#E7F1ED]'
                    : 'border-[#E3E7E3] bg-[#F4F6F3]'
                }`}
              >
                <span className="flex items-center gap-2.5 text-[14px] font-medium text-[#102A21]">
                  <History size={16} className="text-[#0F766E]" />
                  Save recent checks on this device
                </span>
                <span className={`rounded-full px-3 py-0.5 font-mono text-[11px] font-semibold ${preferences.historyEnabled ? 'bg-[#0F766E] text-white' : 'bg-white text-[#3D5649]'}`}>
                  {preferences.historyEnabled ? 'ON' : 'OFF'}
                </span>
              </button>
              <p className="flex items-start gap-2 text-[12px] leading-5 text-[#52685D]">
                <LockKeyhole size={14} className="mt-0.5 shrink-0 text-[#0F766E]" />
                Checks stay in your browser unless you sign in to sync. Clear or pause history anytime.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[440px] items-center justify-between gap-4">
        <div className="flex items-center gap-1.5" aria-label={`Step ${page + 1} of 4`}>
          {[0, 1, 2, 3].map((step) => (
            <span
              key={step}
              className={`h-1.5 rounded-full transition-all ${step === page ? 'w-7 bg-[#102A21]' : 'w-2 bg-[#CAD8CE]'}`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          {page > 0 && (
            <button
              type="button"
              aria-label="Previous step"
              onClick={() => setPage((value) => value - 1)}
              className="grid h-11 w-11 place-items-center rounded-full border border-[#DCE4DC] bg-white text-[#102A21]"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <button
            type="button"
            onClick={() => (page === 3 ? onComplete(preferences) : setPage((value) => value + 1))}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#102A21] px-6 text-[14px] font-medium text-white transition hover:bg-[#0F766E]"
          >
            {page === 3 ? 'Get started' : 'Continue'}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </main>
  )
}
