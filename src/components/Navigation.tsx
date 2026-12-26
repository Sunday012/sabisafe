import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, History, Home,
  Languages, LockKeyhole, Menu, Plus, Search, ShieldCheck, Smartphone, UserRound, X,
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
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4E6E1] bg-[#F6F5F1]/92 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-6 px-5 sm:px-8">
        <a href="#top" className="no-underline">
          <BrandMark />
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => (onSelectGuard ? onSelectGuard('message') : onEnterApp())}
            className="text-[14px] font-medium text-[#475953] transition hover:text-[#0D261F]"
          >
            Messages
          </button>
          <button
            type="button"
            onClick={() => (onSelectGuard ? onSelectGuard('link') : onEnterApp())}
            className="text-[14px] font-medium text-[#475953] transition hover:text-[#0D261F]"
          >
            Links
          </button>
          <button
            type="button"
            onClick={() => (onSelectGuard ? onSelectGuard('payment') : onEnterApp())}
            className="text-[14px] font-medium text-[#475953] transition hover:text-[#0D261F]"
          >
            Payments
          </button>
          <a
            href="#learn"
            className="text-[14px] font-medium text-[#475953] no-underline transition hover:text-[#0D261F]"
          >
            Safety Centre
          </a>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {installPrompt && (
            <button
              type="button"
              onClick={() => void onInstall()}
              className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-[#CBE3DD] bg-[#E6F4F1] px-3.5 text-[13px] font-medium text-[#0D261F] transition hover:bg-[#D5ECE6]"
            >
              <Smartphone size={14} className="text-[#0F766E]" />
              Install
            </button>
          )}
          <button
            type="button"
            onClick={onProfile}
            className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-[#E4E6E1] bg-white px-3.5 text-[13px] font-medium text-[#0D261F] transition hover:border-[#0F766E]/40"
          >
            <UserRound size={15} className="text-[#0F766E]" />
            {signedIn ? 'Profile' : 'Sign in'}
          </button>
          <button
            type="button"
            onClick={onEnterApp}
            className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-[#0D261F] px-4 text-[13px] font-medium text-white transition hover:bg-[#173D32]"
          >
            {inDashboard ? 'Workspace' : 'Open Dashboard'}
            <ArrowUpRight size={15} />
          </button>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-[10px] border border-[#E4E6E1] bg-white text-[#0D261F] md:hidden"
          aria-label="Toggle menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#E4E6E1] bg-white px-5 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => { onEnterApp(); setOpen(false) }}
              className="flex items-center justify-between rounded-[12px] bg-[#0D261F] px-4 py-3 text-left text-[14px] font-medium text-white"
            >
              Open safety workspace <ArrowUpRight size={16} />
            </button>
            <a
              href="#learn"
              onClick={() => setOpen(false)}
              className="rounded-[12px] bg-[#F6F5F1] px-4 py-3 text-[14px] font-medium text-[#0D261F] no-underline"
            >
              Safety Centre
            </a>
            <button
              type="button"
              onClick={() => { onProfile(); setOpen(false) }}
              className="rounded-[12px] border border-[#E4E6E1] px-4 py-3 text-left text-[14px] font-medium text-[#0D261F]"
            >
              {signedIn ? 'Profile & preferences' : 'Sign in / preferences'}
            </button>
          </div>
        </div>
      )}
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
          active ? 'font-semibold text-[#0F766E]' : 'font-medium text-[#768781]'
        }`}
      >
        <item.icon size={20} strokeWidth={active ? 2.2 : 1.7} />
        <span>{item.label}</span>
      </button>
    )
  }

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E4E6E1] bg-white/95 px-2 pb-[max(10px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl"
      aria-label="App navigation"
    >
      <div className="mx-auto grid max-w-[480px] grid-cols-5 items-center">
        {leftItems.map(renderTab)}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onQuickAction}
            aria-label="New safety check"
            className="-mt-4 grid h-12 w-12 place-items-center rounded-[16px] bg-[#0F766E] text-white shadow-[0_8px_20px_rgba(15,118,110,0.32)] transition active:scale-95"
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
    <main className="flex min-h-[100dvh] flex-col justify-between bg-[#F6F5F1] px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-5">
      <div className="flex items-center justify-between">
        <BrandMark />
        {page < 3 && (
          <button
            type="button"
            onClick={() => onComplete(preferences)}
            className="rounded-[10px] px-3 py-1.5 text-[13px] font-medium text-[#475953] hover:bg-white hover:text-[#0D261F]"
          >
            Skip
          </button>
        )}
      </div>

      <div className="mx-auto my-6 w-full max-w-[440px]" aria-live="polite">
        <div className="rounded-[20px] border border-[#E4E6E1] bg-white p-6">
          <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#E6F4F1] px-2.5 py-1 font-mono text-[11px] font-medium tracking-[0.06em] text-[#0F766E]">
            <ShieldCheck size={13} />
            {current.kicker}
          </span>
          <h1 className="mt-4 text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#0D261F]">{current.title}</h1>
          <p className="mt-3 text-[15px] leading-[1.6] text-[#475953]">{current.text}</p>

          {current.bullets.length > 0 && (
            <ul className="mt-5 space-y-2.5 border-t border-[#E4E6E1] pt-5">
              {current.bullets.map((bullet) => (
                <li key={bullet} className="flex items-center gap-2.5 text-[14px] text-[#0D261F]">
                  <CheckCircle2 size={16} className="shrink-0 text-[#0F766E]" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          )}

          {page === 2 && (
            <div className="mt-5 space-y-5 border-t border-[#E4E6E1] pt-5">
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-[#0D261F]">
                  <Languages size={15} className="text-[#0F766E]" /> Explanation language
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(['english', 'pidgin'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setPreferences({ ...preferences, language: lang })}
                      className={`rounded-[10px] border px-4 py-2.5 text-[14px] font-medium transition ${
                        preferences.language === lang
                          ? 'border-[#0F766E] bg-[#E6F4F1] text-[#0D261F]'
                          : 'border-[#E4E6E1] bg-white text-[#475953]'
                      }`}
                    >
                      {lang === 'english' ? 'English' : 'Nigerian Pidgin'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[13px] font-semibold text-[#0D261F]">Primary focus</p>
                <div className="grid grid-cols-2 gap-2">
                  {CONCERNS.map((concern) => (
                    <button
                      key={concern.id}
                      type="button"
                      onClick={() => setPreferences({ ...preferences, concern: concern.id })}
                      className={`flex items-center gap-2 rounded-[10px] border px-3 py-2.5 text-left text-[13px] font-medium transition ${
                        preferences.concern === concern.id
                          ? 'border-[#0F766E] bg-[#E6F4F1] text-[#0D261F]'
                          : 'border-[#E4E6E1] bg-white text-[#475953]'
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
            <div className="mt-5 space-y-3 border-t border-[#E4E6E1] pt-5">
              <button
                type="button"
                onClick={() => setPreferences({ ...preferences, historyEnabled: !preferences.historyEnabled })}
                className={`flex w-full items-center justify-between rounded-[12px] border px-4 py-3.5 text-left transition ${
                  preferences.historyEnabled
                    ? 'border-[#0F766E] bg-[#E6F4F1]'
                    : 'border-[#E4E6E1] bg-[#F6F5F1]'
                }`}
              >
                <span className="flex items-center gap-2.5 text-[14px] font-medium text-[#0D261F]">
                  <History size={16} className="text-[#0F766E]" />
                  Save recent checks on this device
                </span>
                <span className={`rounded-[8px] px-2.5 py-0.5 font-mono text-[11px] font-semibold ${preferences.historyEnabled ? 'bg-[#0F766E] text-white' : 'bg-white text-[#475953]'}`}>
                  {preferences.historyEnabled ? 'ON' : 'OFF'}
                </span>
              </button>
              <p className="flex items-start gap-2 text-[12px] leading-5 text-[#475953]">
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
              className={`h-1.5 rounded-full transition-all ${step === page ? 'w-7 bg-[#0F766E]' : 'w-2 bg-[#D3D8D3]'}`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          {page > 0 && (
            <button
              type="button"
              aria-label="Previous step"
              onClick={() => setPage((value) => value - 1)}
              className="grid h-11 w-11 place-items-center rounded-[12px] border border-[#E4E6E1] bg-white text-[#0D261F]"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <button
            type="button"
            onClick={() => (page === 3 ? onComplete(preferences) : setPage((value) => value + 1))}
            className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-[#0D261F] px-6 text-[14px] font-medium text-white transition hover:bg-[#173D32]"
          >
            {page === 3 ? 'Get started' : 'Continue'}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </main>
  )
}
