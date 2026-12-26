import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, ChevronRight,
  History, Home, Languages, LockKeyhole, Plus,
  Settings2, ShieldCheck, Smartphone, Sparkles, UserRound,
} from 'lucide-react'
import { analysePayment, analyseText } from './engine'
import { ArticleView, LearnSection } from './LearnSection'
import { clearHistory, deleteCheck, loadHistory, saveCheck } from './features/history'
import type { GuardKind, SavedCheck } from './features/history'
import { useAccount } from './features/account'
import type { AccountState } from './features/account'
import { clearAccountHistory, deleteAccountCheck, saveAccountCheck, syncAccountHistory } from './features/account-history'
import { loadPreferences, savePreferences } from './features/preferences'
import type { AppPreferences } from './features/preferences'
import { AccountSheet } from './components/AccountSheet'
import { BrandMark } from './components/BrandMark'
import { GuardList, GuardWorkspace } from './components/GuardWorkspace'
import { GUARDS } from './components/guards'
import type { BeforeInstallPromptEvent, PresentedResult, SyncState } from './components/guards'
import { HistorySection } from './components/HistorySection'
import { Header, MobileNavigation, MobileOnboarding } from './components/Navigation'
import type { MobileView } from './components/Navigation'
import { ResultView } from './components/ResultView'

function useInstallPrompt(): [BeforeInstallPromptEvent | null, () => Promise<void>] {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    const capturePrompt = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as BeforeInstallPromptEvent)
    }
    const installed = () => setInstallPrompt(null)
    window.addEventListener('beforeinstallprompt', capturePrompt)
    window.addEventListener('appinstalled', installed)
    return () => {
      window.removeEventListener('beforeinstallprompt', capturePrompt)
      window.removeEventListener('appinstalled', installed)
    }
  }, [])

  const install = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  return [installPrompt, install]
}

function useMobileLayout(): boolean {
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches)
  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)')
    const update = (event: MediaQueryListEvent) => setMobile(event.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return mobile
}

function savedCheckToResult(item: SavedCheck): PresentedResult {
  if (item.analysis) {
    return { analysis: item.analysis, mode: item.mode, sourceName: 'Saved check' }
  }
  const analysis = item.mode === 'payment' ? analysePayment(item.preview) : analyseText(item.preview)
  return { analysis, mode: item.mode, sourceName: 'Re-analysed from history' }
}

const GUARD_SURFACES: Record<GuardKind, string> = {
  message: 'bg-[#EDF6F3]',
  screenshot: 'bg-[#F4F2EC]',
  link: 'bg-[#ECF4F7]',
  call: 'bg-[#F7F1EB]',
  payment: 'bg-[#EBF5EE]',
}

const QUICK_PRESETS = [
  {
    label: 'GTBank BVN SMS',
    mode: 'message' as const,
    text: 'Dear customer, your bank account will be suspended today. Click this link immediately to update your BVN: https://gtbank-secure-update.xyz',
  },
  {
    label: 'WhatsApp 6-digit code',
    mode: 'message' as const,
    text: 'Bro I sent you a 6-digit code by mistake, forward the code sharp sharp before e expire!',
  },
  {
    label: 'Fake ₦45k receipt',
    mode: 'payment' as const,
    text: 'Proof of payment: NGN 45,000. Status: processing. Please release the goods immediately before the credit alert reflects.',
  },
]

function DesktopLanding({
  onStart,
  onQuickCheck,
}: {
  onStart: (guard?: GuardKind) => void
  onQuickCheck: (text: string, mode?: 'message' | 'payment') => void
}) {
  const [quickInput, setQuickInput] = useState('')

  const handleQuickSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!quickInput.trim()) {
      onStart('message')
      return
    }
    onQuickCheck(quickInput.trim())
  }

  return (
    <main className="bg-[#F6F5F1]">
      {/* Editorial Hero with Live Quick-Scan Console */}
      <section className="mx-auto max-w-[1240px] px-5 pb-16 pt-12 sm:px-8 lg:pb-20 lg:pt-16">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 lg:pt-3">
            <span className="inline-flex items-center gap-2 rounded-[8px] border border-[#CBE3DD] bg-[#E6F4F1] px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#0F766E]">
              <ShieldCheck size={13} /> Built for Nigerian scam patterns
            </span>
            <h1 className="mt-5 max-w-[600px] text-[42px] font-semibold leading-[1.06] tracking-[-0.03em] text-[#0D261F] sm:text-[54px]">
              Check am before you click, pay, or reply.
            </h1>
            <p className="mt-5 max-w-[540px] text-[17px] leading-[1.65] text-[#475953]">
              Verify suspicious SMS, WhatsApp messages, screenshots, links, call recordings, and fake credit alerts. SabiSafe shows the exact evidence and safest next step in English or Pidgin.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStart('message')}
                className="inline-flex h-[50px] items-center gap-2 rounded-[12px] bg-[#0F766E] px-6 text-[15px] font-medium text-white transition hover:bg-[#0B5E58]"
              >
                Open your safety dashboard <ArrowRight size={17} />
              </button>
              <a
                href="#learn"
                className="inline-flex h-[50px] items-center gap-2 rounded-[12px] border border-[#D8DCD5] bg-white px-5 text-[15px] font-medium text-[#0D261F] no-underline transition hover:border-[#0F766E]"
              >
                Explore scam guides
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E4E6E1] pt-5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#475953]">
              <span className="inline-flex items-center gap-1.5"><LockKeyhole size={13} className="text-[#0F766E]" /> Local-first processing</span>
              <span>No account required</span>
              <span>English &amp; Pidgin</span>
            </div>
          </div>

          {/* Right Live Interactive Quick-Scan Console (original to SabiSafe) */}
          <div className="lg:col-span-5">
            <div className="rounded-[20px] border border-[#E4E6E1] bg-white p-6">
              <div className="flex items-center justify-between gap-2 border-b border-[#EFECE4] pb-4">
                <div>
                  <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#0F766E]">Instant check</span>
                  <h2 className="mt-0.5 text-[18px] font-semibold text-[#0D261F]">Paste anything suspicious</h2>
                </div>
                <span className="rounded-[8px] bg-[#F6F5F1] px-2.5 py-1 font-mono text-[11px] text-[#475953]">Offline ready</span>
              </div>

              <form onSubmit={handleQuickSubmit} className="mt-4 space-y-3.5">
                <textarea
                  value={quickInput}
                  onChange={(event) => setQuickInput(event.target.value)}
                  rows={4}
                  placeholder="Paste an SMS, WhatsApp text, payment alert, or suspicious URL…"
                  aria-label="Quick paste suspicious message or link"
                  className="w-full resize-none rounded-[12px] border border-[#E4E6E1] bg-[#FAF9F6] p-3.5 text-[14px] leading-relaxed text-[#0D261F] outline-none transition placeholder:text-[#768781] focus:border-[#0F766E] focus:bg-white focus:ring-4 focus:ring-[#E6F4F1]"
                />

                <div>
                  <span className="mb-2 block text-[11px] font-medium text-[#768781]">Or try a real Nigerian scam sample:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => onQuickCheck(preset.text, preset.mode)}
                        className="inline-flex items-center gap-1 rounded-[8px] border border-[#E4E6E1] bg-[#F6F5F1] px-2.5 py-1 text-[12px] font-medium text-[#0D261F] transition hover:border-[#0F766E] hover:bg-[#E6F4F1] hover:text-[#0F766E]"
                      >
                        <Sparkles size={11} className="text-[#0F766E]" /> {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex h-[46px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#0D261F] text-[14px] font-medium text-white transition hover:bg-[#173D32]"
                >
                  {quickInput.trim() ? 'Run evidence analysis' : 'Launch full 5-guard workspace'}
                  <ArrowUpRight size={16} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Five Guards Directory — Numbered Editorial Cards */}
      <section className="border-y border-[#E4E6E1] bg-white py-16" aria-label="Available protection tools">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#0F766E]">Five protection tools</span>
              <h2 className="mt-1.5 text-[30px] font-semibold tracking-[-0.02em] text-[#0D261F] sm:text-[36px]">
                One workspace for every scam channel
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onStart('message')}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#0F766E] hover:underline"
            >
              Open all 5 guards <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {GUARDS.map((guard, index) => (
              <button
                key={guard.id}
                type="button"
                onClick={() => onStart(guard.id)}
                className={`group flex min-h-[210px] flex-col justify-between rounded-[18px] border border-[#E4E6E1] p-6 text-left transition hover:border-[#0F766E] ${GUARD_SURFACES[guard.id]} ${
                  index < 3 ? 'lg:col-span-2' : 'lg:col-span-3'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-[12px] border border-[#E4E6E1] bg-white text-[#0F766E]">
                    <guard.icon size={20} strokeWidth={1.8} />
                  </span>
                  <span className="font-mono text-[11px] font-medium text-[#768781]">0{index + 1}</span>
                </div>
                <div className="mt-5">
                  <h3 className="text-[18px] font-semibold text-[#0D261F]">{guard.label}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[#475953]">{guard.hint}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-[#0F766E]">
                  Open {guard.shortLabel} <ArrowUpRight size={14} className="transition group-hover:translate-x-0.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <LearnSection onOpenTool={(tool) => onStart(tool as GuardKind)} onCheck={() => onStart('message')} />
    </main>
  )
}

type DesktopSection = 'guard' | 'history' | 'learn'

function DesktopDashboard({
  account,
  preferences,
  onUpdatePreferences,
  initialGuard,
  initialText,
  presented,
  onSelectGuard,
  onResult,
  onClearResult,
  historyEnabled,
  onToggleHistory,
  history,
  accountBacked,
  onOpenHistoryItem,
  onDeleteHistoryItem,
  onClearHistory,
  onOpenAccount,
  onGoHome,
}: {
  account: AccountState
  preferences: AppPreferences
  onUpdatePreferences: (next: AppPreferences) => void
  initialGuard: GuardKind
  initialText: string
  presented: PresentedResult | null
  onSelectGuard: (guard: GuardKind) => void
  onResult: (result: PresentedResult) => void
  onClearResult: () => void
  historyEnabled: boolean
  onToggleHistory: () => void
  history: SavedCheck[]
  accountBacked: boolean
  onOpenHistoryItem: (item: SavedCheck) => void
  onDeleteHistoryItem: (id: string) => void
  onClearHistory: () => void
  onOpenAccount: (view?: 'account' | 'preferences') => void
  onGoHome: () => void
}) {
  const [section, setSection] = useState<DesktopSection>('guard')
  const displayName = account.user?.name || account.user?.email?.split('@')[0] || ''
  const initials = (displayName || 'SS').slice(0, 2).toUpperCase()
  const currentGuardMeta = GUARDS.find((g) => g.id === initialGuard) ?? GUARDS[0]!

  const switchGuard = (guard: GuardKind) => {
    setSection('guard')
    onSelectGuard(guard)
  }

  const openSaved = (item: SavedCheck) => {
    setSection('guard')
    onOpenHistoryItem(item)
  }

  return (
    <div className="flex min-h-screen bg-[#F6F5F1]">
      {/* Warm Light-Stone Left Rail (distinct from ProxyMedicine's dark-navy sidebar) */}
      <aside className="sticky top-0 flex h-screen w-[256px] shrink-0 flex-col justify-between border-r border-[#E4E6E1] bg-[#EFECE4]/70 px-4 py-5">
        <div className="space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between px-1">
            <button type="button" onClick={onGoHome} className="text-left">
              <BrandMark />
            </button>
          </div>

          <nav className="space-y-5" aria-label="Workspace navigation">
            <div>
              <span className="mb-2 block px-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#768781]">
                Protection Guards
              </span>
              <div className="space-y-1">
                {GUARDS.map((guard) => {
                  const active = section === 'guard' && initialGuard === guard.id
                  return (
                    <button
                      key={guard.id}
                      type="button"
                      onClick={() => switchGuard(guard.id)}
                      className={`flex w-full items-center gap-2.5 rounded-[11px] px-3 py-2.5 text-left text-[13.5px] transition ${
                        active
                          ? 'border border-[#E4E6E1] bg-white font-semibold text-[#0D261F] shadow-sm'
                          : 'font-medium text-[#475953] hover:bg-white/60 hover:text-[#0D261F]'
                      }`}
                    >
                      <guard.icon size={16} className={active ? 'text-[#0F766E]' : 'text-[#768781]'} />
                      <span className="flex-1">{guard.label}</span>
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <span className="mb-2 block px-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#768781]">
                Workspace
              </span>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setSection('history')}
                  className={`flex w-full items-center justify-between rounded-[11px] px-3 py-2.5 text-[13.5px] transition ${
                    section === 'history'
                      ? 'border border-[#E4E6E1] bg-white font-semibold text-[#0D261F] shadow-sm'
                      : 'font-medium text-[#475953] hover:bg-white/60 hover:text-[#0D261F]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <History size={16} className={section === 'history' ? 'text-[#0F766E]' : 'text-[#768781]'} />
                    <span>Recent Checks</span>
                  </span>
                  <span className="rounded-[6px] bg-[#E6F4F1] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0F766E]">
                    {history.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSection('learn')}
                  className={`flex w-full items-center justify-between rounded-[11px] px-3 py-2.5 text-[13.5px] transition ${
                    section === 'learn'
                      ? 'border border-[#E4E6E1] bg-white font-semibold text-[#0D261F] shadow-sm'
                      : 'font-medium text-[#475953] hover:bg-white/60 hover:text-[#0D261F]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <BookOpen size={16} className={section === 'learn' ? 'text-[#0F766E]' : 'text-[#768781]'} />
                    <span>Safety Centre</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#768781]">8</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenAccount('preferences')}
                  className="flex w-full items-center gap-2.5 rounded-[11px] px-3 py-2.5 text-[13.5px] font-medium text-[#475953] transition hover:bg-white/60 hover:text-[#0D261F]"
                >
                  <Settings2 size={16} className="text-[#768781]" />
                  <span>Preferences</span>
                </button>
              </div>
            </div>
          </nav>
        </div>

        <div className="space-y-2 border-t border-[#E4E6E1] pt-4">
          <button
            type="button"
            onClick={() => onOpenAccount('account')}
            className="flex w-full items-center gap-2.5 rounded-[12px] border border-[#E4E6E1] bg-white p-2.5 text-left transition hover:border-[#0F766E]/40"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-[#0D261F] font-mono text-[11px] font-semibold text-[#7EE2CE]">
              {initials}
            </span>
            <span className="min-w-0 flex-1">
              <strong className="block truncate text-[13px] font-semibold text-[#0D261F]">
                {displayName || 'Guest mode'}
              </strong>
              <small className="block truncate text-[11px] text-[#768781]">
                {account.user ? account.user.email : 'Local-first privacy'}
              </small>
            </span>
            <ChevronRight size={14} className="shrink-0 text-[#768781]" />
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-[12.5px] font-medium text-[#475953] transition hover:bg-white/60 hover:text-[#0D261F]"
          >
            <Home size={14} /> Back to Home
          </button>
        </div>
      </aside>

      {/* Focused Main Workspace */}
      <main className="min-w-0 flex-1">
        {/* Clean Workspace Top Bar */}
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between gap-4 border-b border-[#E4E6E1] bg-[#F6F5F1]/90 px-6 backdrop-blur-md lg:px-10">
          <div>
            <h1 className="text-[18px] font-semibold text-[#0D261F]">
              {section === 'guard'
                ? currentGuardMeta.label
                : section === 'history'
                  ? 'Recent Safety Checks'
                  : 'Safety Centre'}
            </h1>
            <p className="text-[12px] text-[#768781]">
              {section === 'guard'
                ? currentGuardMeta.hint
                : section === 'history'
                  ? 'Review or clear your completed evidence reports'
                  : 'Guides on the scams most likely to target you in Nigeria'}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex rounded-[10px] border border-[#E4E6E1] bg-white p-0.5 text-[12px]">
              <button
                type="button"
                onClick={() => onUpdatePreferences({ ...preferences, language: 'english' })}
                className={`rounded-[8px] px-3 py-1.5 font-medium transition ${
                  preferences.language === 'english' ? 'bg-[#0D261F] text-white' : 'text-[#475953] hover:text-[#0D261F]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => onUpdatePreferences({ ...preferences, language: 'pidgin' })}
                className={`rounded-[8px] px-3 py-1.5 font-medium transition ${
                  preferences.language === 'pidgin' ? 'bg-[#0D261F] text-white' : 'text-[#475953] hover:text-[#0D261F]'
                }`}
              >
                Pidgin
              </button>
            </div>

            <button
              type="button"
              onClick={() => { setSection('guard'); onClearResult() }}
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#0F766E] px-4 text-[13px] font-medium text-white transition hover:bg-[#0B5E58]"
            >
              <Plus size={15} /> New Check
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-[960px] px-6 py-8 lg:px-10">
          {section === 'guard' && (
            !presented ? (
              <GuardWorkspace key={`${initialGuard}-${initialText}`} initialMode={initialGuard} initialText={initialText} onResult={onResult} />
            ) : (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={onClearResult}
                  className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E4E6E1] bg-white px-3.5 py-2 text-[13px] font-medium text-[#0D261F] hover:border-[#0F766E]"
                >
                  <ArrowLeft size={15} className="text-[#0F766E]" /> Back to input
                </button>
                <ResultView
                  key={presented.analysis.analysedAt}
                  presented={presented}
                  defaultLanguage={preferences.language}
                  onReset={onClearResult}
                />
              </div>
            )
          )}

          {section === 'history' && (
            <HistorySection
              enabled={historyEnabled}
              onToggleEnabled={onToggleHistory}
              history={history}
              accountBacked={accountBacked}
              onOpenItem={openSaved}
              onDeleteItem={onDeleteHistoryItem}
              onClear={onClearHistory}
            />
          )}

          {section === 'learn' && (
            <LearnSection
              compact
              onOpenTool={(tool) => switchGuard(tool as GuardKind)}
              onCheck={() => switchGuard('message')}
            />
          )}
        </div>
      </main>
    </div>
  )
}

function MobileDashboard({
  account,
  syncState,
  preferences,
  onUpdatePreferences,
  historyEnabled,
  onToggleHistory,
  history,
  presented,
  view,
  setView,
  activeGuard,
  setActiveGuard,
  onResult,
  onClearResult,
  onOpenHistoryItem,
  onDeleteHistoryItem,
  onClearHistory,
  onQuickCheck,
  installPrompt,
  onInstall,
}: {
  account: AccountState
  syncState: SyncState
  preferences: AppPreferences
  onUpdatePreferences: (next: AppPreferences) => void
  historyEnabled: boolean
  onToggleHistory: () => void
  history: SavedCheck[]
  presented: PresentedResult | null
  view: MobileView
  setView: (next: MobileView) => void
  activeGuard: GuardKind | null
  setActiveGuard: (guard: GuardKind | null) => void
  onResult: (result: PresentedResult) => void
  onClearResult: () => void
  onOpenHistoryItem: (item: SavedCheck) => void
  onDeleteHistoryItem: (id: string) => void
  onClearHistory: () => void
  onQuickCheck: (text: string, mode?: 'message' | 'payment') => void
  installPrompt: BeforeInstallPromptEvent | null
  onInstall: () => Promise<void>
}) {
  const [accountOpen, setAccountOpen] = useState(false)
  const [accountView, setAccountView] = useState<'account' | 'preferences'>('account')
  const [quickInput, setQuickInput] = useState('')
  const displayName = account.user?.name || account.user?.email?.split('@')[0] || ''
  const initials = (displayName || 'SS').slice(0, 2).toUpperCase()

  const openGuard = (guard: GuardKind) => {
    onClearResult()
    setActiveGuard(guard)
    setView('check')
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }

  const changeView = (next: MobileView) => {
    setView(next)
    if (next !== 'check') setActiveGuard(null)
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }

  const inPushedScreen = view === 'check' && Boolean(activeGuard)
  const activeGuardMeta = GUARDS.find((item) => item.id === activeGuard)
  const mobileShortNames: Record<GuardKind, string> = {
    message: 'Message',
    screenshot: 'Photo',
    link: 'Link',
    call: 'Call',
    payment: 'Payment',
  }

  return (
    <div className="min-h-[100dvh] bg-[#F6F5F1] pb-[calc(84px+env(safe-area-inset-bottom))]" id="top">
      {/* Native App Top Bar — switches between Root Bar and Push-Screen Navigation Header */}
      <header className="sticky top-0 z-30 border-b border-[#E4E6E1]/80 bg-[#F6F5F1]/92 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="mx-auto flex h-[56px] max-w-[560px] items-center justify-between px-4">
          {inPushedScreen ? (
            <>
              <button
                type="button"
                onClick={() => {
                  if (presented) onClearResult()
                  else { setActiveGuard(null); onClearResult() }
                }}
                className="-ml-1.5 inline-flex items-center gap-1 rounded-[10px] px-2 py-1.5 text-[14px] font-medium text-[#0F766E] active:bg-[#E6F4F1]"
              >
                <ArrowLeft size={18} />
                <span>{presented ? 'Input' : 'Guards'}</span>
              </button>
              <strong className="truncate text-[15.5px] font-semibold text-[#0D261F]">
                {presented ? 'Evidence Report' : activeGuardMeta?.label ?? 'Guard'}
              </strong>
              <button
                type="button"
                onClick={() => { onClearResult(); setActiveGuard(null) }}
                className="min-w-[56px] text-right text-[13px] font-medium text-[#475953]"
              >
                {presented ? 'Done' : ''}
              </button>
            </>
          ) : (
            <>
              {view === 'home' ? (
                <BrandMark />
              ) : (
                <strong className="text-[19px] font-semibold tracking-[-0.02em] text-[#0D261F]">
                  {view === 'check' ? 'Guards' : view === 'history' ? 'History' : 'Guides'}
                </strong>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onUpdatePreferences({ ...preferences, language: preferences.language === 'english' ? 'pidgin' : 'english' })}
                  className="inline-flex h-8 items-center gap-1 rounded-[9px] border border-[#CBE3DD] bg-[#E6F4F1] px-2.5 font-mono text-[10.5px] font-semibold text-[#0F766E] active:scale-95"
                  aria-label="Toggle English or Pidgin"
                >
                  <Languages size={12} />
                  {preferences.language === 'pidgin' ? 'PIDGIN' : 'ENG'}
                </button>
                <button
                  type="button"
                  aria-label={account.user ? 'Open profile' : 'Sign in or preferences'}
                  onClick={() => { setAccountView('account'); setAccountOpen(true) }}
                  className="grid h-8 w-8 place-items-center rounded-full bg-[#0D261F] font-mono text-[11px] font-semibold text-[#5EEAD4] active:scale-95"
                >
                  {account.user ? initials : <UserRound size={15} />}
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-[560px] px-4 pt-4">
        {view === 'home' && (
          <div className="space-y-5">
            {/* Native Fintech-Style Deep-Pine Quick-Scan Hero Card */}
            <section className="rounded-[22px] bg-[#0D261F] p-5 text-white">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#5EEAD4]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#5EEAD4]" />
                  {displayName ? `Hi, ${displayName}` : '5 Guards Ready'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] text-[#B9D1CA]">
                  <LockKeyhole size={10} /> Local-first
                </span>
              </div>

              <h1 className="mt-3 text-[23px] font-semibold leading-[1.18] tracking-[-0.02em] text-white">
                Something feel off?
              </h1>
              <p className="mt-1 text-[13px] leading-relaxed text-[#B9D1CA]">
                Paste a message, link, or alert for instant evidence.
              </p>

              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  if (quickInput.trim()) onQuickCheck(quickInput.trim())
                  else openGuard('message')
                }}
                className="mt-4 flex items-center gap-2 rounded-[14px] border border-white/15 bg-white/10 p-1.5 pl-3.5 focus-within:border-[#5EEAD4]/60"
              >
                <input
                  value={quickInput}
                  onChange={(event) => setQuickInput(event.target.value)}
                  placeholder="Paste SMS, WhatsApp, or URL…"
                  aria-label="Quick paste a suspicious message or link"
                  className="w-full min-w-0 border-0 bg-transparent text-[14px] text-white outline-none placeholder:text-[#8FB0A6]"
                />
                <button
                  type="submit"
                  aria-label="Run quick check"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-[#5EEAD4] text-[#0D261F] transition active:scale-95"
                >
                  <ArrowRight size={18} strokeWidth={2.2} />
                </button>
              </form>
            </section>

            {/* 5-Across Native App Quick-Action Shortcuts (above the fold!) */}
            <section aria-label="Quick protection tools">
              <div className="grid grid-cols-5 gap-2">
                {GUARDS.map((guard) => (
                  <button
                    key={guard.id}
                    type="button"
                    onClick={() => openGuard(guard.id)}
                    className="flex flex-col items-center gap-1.5 active:scale-95"
                  >
                    <span className="grid h-[54px] w-[54px] place-items-center rounded-[16px] border border-[#E4E6E1] bg-white text-[#0F766E] shadow-[0_1px_2px_rgba(13,38,31,0.04)]">
                      <guard.icon size={21} strokeWidth={1.85} />
                    </span>
                    <span className="text-[11px] font-medium text-[#0D261F]">{mobileShortNames[guard.id]}</span>
                  </button>
                ))}
              </div>
            </section>

            {installPrompt && (
              <button
                type="button"
                onClick={() => void onInstall()}
                className="flex w-full items-center gap-3 rounded-[16px] border border-[#CBE3DD] bg-[#E6F4F1] px-4 py-3 text-left active:scale-[0.99]"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[#0F766E] text-white">
                  <Smartphone size={17} />
                </span>
                <span className="flex-1">
                  <strong className="block text-[13.5px] font-semibold text-[#0D261F]">Install SabiSafe App</strong>
                  <small className="block text-[11.5px] text-[#475953]">Add to your home screen for offline checks</small>
                </span>
                <ChevronRight size={16} className="text-[#0F766E]" />
              </button>
            )}

            {/* 1-Tap Scam Samples */}
            <section>
              <span className="mb-2 block font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#768781]">
                Try a scam sample
              </span>
              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
                {QUICK_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onQuickCheck(preset.text, preset.mode)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E4E6E1] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#0D261F] active:bg-[#E6F4F1]"
                  >
                    <Sparkles size={12} className="text-[#0F766E]" />
                    {preset.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Native Inset Grouped Recent Activity List */}
            <section className="space-y-2">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#768781]">
                  Recent Activity
                </h2>
                <button
                  type="button"
                  onClick={() => changeView('history')}
                  className="text-[12.5px] font-semibold text-[#0F766E]"
                >
                  See all
                </button>
              </div>

              {historyEnabled && history.length > 0 ? (
                <div className="overflow-hidden rounded-[20px] border border-[#E4E6E1] bg-white divide-y divide-[#EFECE4]">
                  {history.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenHistoryItem(item)}
                      className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition active:bg-[#F6F5F1]"
                    >
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-[12px] font-mono text-[13px] font-semibold ${
                          item.level === 'High risk'
                            ? 'bg-[#FDECEC] text-[#B92B2B]'
                            : item.level === 'Medium risk'
                              ? 'bg-[#FEF3DC] text-[#9A5B06]'
                              : 'bg-[#E6F6EE] text-[#146C43]'
                        }`}
                      >
                        {item.score}
                      </span>
                      <span className="min-w-0 flex-1">
                        <strong className="block truncate text-[14px] font-semibold text-[#0D261F]">{item.scamType}</strong>
                        <small className="mt-0.5 block truncate text-[12px] text-[#768781]">
                          <span className="capitalize">{item.mode}</span> · {item.preview}
                        </small>
                      </span>
                      <ChevronRight size={16} className="shrink-0 text-[#9AA8A2]" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 rounded-[18px] border border-[#E4E6E1] bg-white p-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-[#F6F5F1] text-[#475953]">
                      <History size={18} />
                    </span>
                    <div>
                      <strong className="block text-[13.5px] font-semibold text-[#0D261F]">
                        {historyEnabled ? 'No checks yet' : 'History is paused'}
                      </strong>
                      <small className="block text-[12px] text-[#768781]">
                        {historyEnabled ? 'Completed checks will appear here' : 'Turn on to save checks locally'}
                      </small>
                    </div>
                  </div>
                  {!historyEnabled && (
                    <button
                      type="button"
                      onClick={onToggleHistory}
                      className="shrink-0 rounded-[9px] bg-[#E6F4F1] px-3 py-1.5 text-[12px] font-semibold text-[#0F766E]"
                    >
                      Enable
                    </button>
                  )}
                </div>
              )}
            </section>

            {/* Compact Native Safety Tip Strip */}
            <button
              type="button"
              onClick={() => changeView('learn')}
              className="flex w-full items-center gap-3 rounded-[18px] border border-[#E4E6E1] bg-white px-4 py-3.5 text-left active:bg-[#FAF9F6]"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[#E6F4F1] text-[#0F766E]">
                <ShieldCheck size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block text-[13px] font-semibold text-[#0D261F]">A screenshot is not a credit alert.</strong>
                <small className="block text-[11.5px] text-[#475953]">Always verify transfers inside your bank app · Read guides</small>
              </span>
              <ChevronRight size={15} className="shrink-0 text-[#768781]" />
            </button>
          </div>
        )}

        {view === 'check' && !activeGuard && <GuardList onSelect={openGuard} />}

        {view === 'check' && activeGuard && (
          <div className="space-y-4">
            {!presented ? (
              <GuardWorkspace key={activeGuard} initialMode={activeGuard} mobile onResult={onResult} />
            ) : (
              <ResultView
                key={presented.analysis.analysedAt}
                presented={presented}
                defaultLanguage={preferences.language}
                onReset={() => { onClearResult(); setActiveGuard(null) }}
              />
            )}
          </div>
        )}

        {view === 'history' && (
          <HistorySection
            enabled={historyEnabled}
            onToggleEnabled={onToggleHistory}
            history={history}
            accountBacked={Boolean(account.user)}
            onOpenItem={onOpenHistoryItem}
            onDeleteItem={onDeleteHistoryItem}
            onClear={onClearHistory}
          />
        )}

        {view === 'learn' && (
          <LearnSection
            compact
            onOpenTool={(tool) => openGuard(tool as GuardKind)}
            onCheck={() => openGuard('message')}
          />
        )}
      </main>

      <MobileNavigation
        view={view}
        onChange={changeView}
        onQuickAction={() => openGuard('message')}
      />

      {accountOpen && (
        <AccountSheet
          account={account}
          syncState={syncState}
          historyCount={history.length}
          preferences={preferences}
          initialView={accountView}
          onUpdatePreferences={onUpdatePreferences}
          onClose={() => setAccountOpen(false)}
        />
      )}
    </div>
  )
}

export default function App() {
  const isMobile = useMobileLayout()
  const [presented, setPresented] = useState<PresentedResult | null>(null)
  const [historyEnabled, setHistoryEnabled] = useState(() => window.localStorage.getItem('sabisafe-history-enabled') === 'true')
  const [history, setHistory] = useState<SavedCheck[]>(() => loadHistory())
  const [preferences, setPreferences] = useState<AppPreferences>(() => loadPreferences())
  const [onboardingComplete, setOnboardingComplete] = useState(() => window.localStorage.getItem('sabisafe-onboarding-v1') === 'complete')
  const [desktopStarted, setDesktopStarted] = useState(false)
  const [desktopGuard, setDesktopGuard] = useState<GuardKind>('message')
  const [prefillText, setPrefillText] = useState('')
  const [mobileView, setMobileView] = useState<MobileView>('home')
  const [mobileGuard, setMobileGuard] = useState<GuardKind | null>(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const [accountView, setAccountView] = useState<'account' | 'preferences'>('account')
  const [syncState, setSyncState] = useState<SyncState>('idle')
  const [installPrompt, install] = useInstallPrompt()
  const account = useAccount()
  const previousUser = useRef<string | null>(null)
  const userId = account.user?.id ?? null

  const [activeArticleSlug, setActiveArticleSlug] = useState<string | null>(() => {
    const match = window.location.hash.match(/^#\/learn\/(.+)$/)
    return match ? match[1]! : null
  })
  const landingScrollY = useRef<number>(0)

  useEffect(() => {
    const onHashChange = () => {
      const match = window.location.hash.match(/^#\/learn\/(.+)$/)
      const nextSlug = match ? match[1]! : null

      if (nextSlug && !activeArticleSlug) {
        landingScrollY.current = window.scrollY
      }

      setActiveArticleSlug(nextSlug)

      if (nextSlug) {
        window.scrollTo(0, 0)
      } else {
        const savedY = landingScrollY.current
        requestAnimationFrame(() => {
          if (window.location.hash === '#learn') {
            const targetEl = document.getElementById('learn')
            if (targetEl) {
              targetEl.scrollIntoView({ behavior: 'smooth' })
              return
            }
          }
          if (savedY > 0) {
            window.scrollTo({ top: savedY, behavior: 'instant' as ScrollBehavior })
          }
        })
      }
    }

    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [activeArticleSlug])

  const goBackToLanding = () => {
    window.location.hash = '#learn'
  }

  useEffect(() => {
    if (!userId) {
      if (previousUser.current) { clearHistory(); setHistory([]) }
      previousUser.current = null
      setSyncState('idle')
      return
    }
    previousUser.current = userId
    setHistoryEnabled(true)
    window.localStorage.setItem('sabisafe-history-enabled', 'true')
    setSyncState('syncing')
    void syncAccountHistory(userId, loadHistory())
      .then((items) => { setHistory(items); setSyncState('synced') })
      .catch(() => setSyncState('error'))
  }, [userId])

  const updatePreferences = (next: AppPreferences) => {
    setPreferences(next)
    setHistoryEnabled(next.historyEnabled)
    savePreferences(next)
  }

  const toggleHistory = () => {
    updatePreferences({ ...preferences, historyEnabled: !historyEnabled })
  }

  const receiveResult = (next: PresentedResult) => {
    setPresented(next)
    if (historyEnabled) {
      const local = saveCheck(next.mode, next.analysis)
      const saved = local[0]!
      setHistory((current) => (userId ? [saved, ...current.filter((item) => item.id !== saved.id)].slice(0, 50) : local))
      if (userId) {
        setSyncState('syncing')
        void saveAccountCheck(userId, saved).then(() => setSyncState('synced')).catch(() => setSyncState('error'))
      }
    }
  }

  const deleteHistoryItem = (id: string) => {
    deleteCheck(id)
    setHistory((current) => current.filter((item) => item.id !== id))
    if (userId) {
      setSyncState('syncing')
      void deleteAccountCheck(userId, id).then(() => setSyncState('synced')).catch(() => setSyncState('error'))
    }
  }

  const clearAllHistory = () => {
    clearHistory()
    setHistory([])
    if (userId) {
      setSyncState('syncing')
      void clearAccountHistory(userId).then(() => setSyncState('synced')).catch(() => setSyncState('error'))
    }
  }

  const completeOnboarding = (next: AppPreferences) => {
    updatePreferences(next)
    window.localStorage.setItem('sabisafe-onboarding-v1', 'complete')
    setOnboardingComplete(true)
    window.scrollTo({ top: 0 })
  }

  const openGuard = (guard: GuardKind = 'message') => {
    setPresented(null)
    setPrefillText('')
    if (isMobile) {
      setMobileGuard(guard)
      setMobileView('check')
    } else {
      setDesktopGuard(guard)
      setDesktopStarted(true)
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }

  const handleQuickCheck = (text: string, forcedMode?: 'message' | 'payment') => {
    const looksLikeUrl = !forcedMode && /^(?:https?:\/\/|www\.)\S+$|^[\w.-]+\.[a-z]{2,}(?:\/\S*)?$/i.test(text)
    if (looksLikeUrl) {
      setPrefillText(text)
      setPresented(null)
      if (isMobile) {
        setMobileGuard('link')
        setMobileView('check')
      } else {
        setDesktopGuard('link')
        setDesktopStarted(true)
      }
    } else if (forcedMode === 'payment') {
      const result: PresentedResult = { analysis: analysePayment(text, 50000), mode: 'payment', sourceName: 'Sample receipt' }
      receiveResult(result)
      if (isMobile) {
        setMobileGuard('payment')
        setMobileView('check')
      } else {
        setDesktopGuard('payment')
        setDesktopStarted(true)
      }
    } else {
      const result: PresentedResult = { analysis: analyseText(text), mode: 'message' }
      receiveResult(result)
      if (isMobile) {
        setMobileGuard('message')
        setMobileView('check')
      } else {
        setDesktopGuard('message')
        setDesktopStarted(true)
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }

  const openHistoryItem = (item: SavedCheck) => {
    const restored = savedCheckToResult(item)
    setPresented(restored)
    if (isMobile) {
      setMobileGuard(item.mode)
      setMobileView('check')
    } else {
      setDesktopGuard(item.mode)
      setDesktopStarted(true)
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }

  const openAccountModal = (view: 'account' | 'preferences' = 'account') => {
    setAccountView(view)
    setAccountOpen(true)
  }

  if (isMobile && !onboardingComplete) {
    return <MobileOnboarding initialPage={0} initialPreferences={preferences} onComplete={completeOnboarding} />
  }

  if (activeArticleSlug) {
    const leaveArticleForGuard = (guard: GuardKind) => {
      landingScrollY.current = 0
      window.location.hash = ''
      openGuard(guard)
    }

    if (isMobile) {
      return (
        <div id="top" className="min-h-[100dvh] bg-white">
          <header className="sticky top-0 z-30 border-b border-[#E4E6E1] bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
            <div className="mx-auto flex h-[56px] max-w-[560px] items-center justify-between px-4">
              <button
                type="button"
                onClick={goBackToLanding}
                className="-ml-1.5 inline-flex items-center gap-1 rounded-[10px] px-2 py-1.5 text-[14px] font-medium text-[#0F766E]"
              >
                <ArrowLeft size={18} />
                <span>Guides</span>
              </button>
              <strong className="text-[15px] font-semibold text-[#0D261F]">Safety Guide</strong>
              <span className="w-12" aria-hidden="true" />
            </div>
          </header>
          <ArticleView
            slug={activeArticleSlug}
            onBack={goBackToLanding}
            onOpenTool={(tool) => leaveArticleForGuard(tool as GuardKind)}
          />
        </div>
      )
    }

    return (
      <div id="top" className="min-h-screen bg-[#F6F5F1]">
        <Header
          inDashboard={desktopStarted}
          onEnterApp={() => leaveArticleForGuard('message')}
          onSelectGuard={leaveArticleForGuard}
          onProfile={() => openAccountModal('account')}
          signedIn={Boolean(account.user)}
          installPrompt={installPrompt}
          onInstall={install}
        />
        <ArticleView
          slug={activeArticleSlug}
          onBack={goBackToLanding}
          onOpenTool={(tool) => leaveArticleForGuard(tool as GuardKind)}
        />
        {accountOpen && (
          <AccountSheet
            account={account}
            syncState={syncState}
            historyCount={history.length}
            preferences={preferences}
            initialView={accountView}
            onUpdatePreferences={updatePreferences}
            onClose={() => setAccountOpen(false)}
          />
        )}
        <footer className="border-t border-[#E4E6E1] bg-white">
          <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-5 py-8 sm:px-8">
            <BrandMark />
            <p className="m-0 text-[13px] text-[#475953]">Safety guidance, not a guarantee. Verify unexpected requests through official channels.</p>
            <span className="font-mono text-[12px] text-[#768781]">© 2026 SabiSafe</span>
          </div>
        </footer>
      </div>
    )
  }

  if (isMobile) {
    return (
      <MobileDashboard
        account={account}
        syncState={syncState}
        preferences={preferences}
        onUpdatePreferences={updatePreferences}
        historyEnabled={historyEnabled}
        onToggleHistory={toggleHistory}
        history={history}
        presented={presented}
        view={mobileView}
        setView={setMobileView}
        activeGuard={mobileGuard}
        setActiveGuard={setMobileGuard}
        onResult={receiveResult}
        onClearResult={() => setPresented(null)}
        onOpenHistoryItem={openHistoryItem}
        onDeleteHistoryItem={deleteHistoryItem}
        onClearHistory={clearAllHistory}
        onQuickCheck={handleQuickCheck}
        installPrompt={installPrompt}
        onInstall={install}
      />
    )
  }

  if (desktopStarted) {
    return (
      <div id="top">
        <DesktopDashboard
          account={account}
          preferences={preferences}
          onUpdatePreferences={updatePreferences}
          initialGuard={desktopGuard}
          initialText={prefillText}
          presented={presented}
          onSelectGuard={openGuard}
          onResult={receiveResult}
          onClearResult={() => setPresented(null)}
          historyEnabled={historyEnabled}
          onToggleHistory={toggleHistory}
          history={history}
          accountBacked={Boolean(account.user)}
          onOpenHistoryItem={openHistoryItem}
          onDeleteHistoryItem={deleteHistoryItem}
          onClearHistory={clearAllHistory}
          onOpenAccount={openAccountModal}
          onGoHome={() => { setDesktopStarted(false); setPresented(null) }}
        />
        {accountOpen && (
          <AccountSheet
            account={account}
            syncState={syncState}
            historyCount={history.length}
            preferences={preferences}
            initialView={accountView}
            onUpdatePreferences={updatePreferences}
            onClose={() => setAccountOpen(false)}
          />
        )}
      </div>
    )
  }

  return (
    <div id="top" className="min-h-screen bg-[#F6F5F1]">
      <Header
        inDashboard={false}
        onEnterApp={() => openGuard('message')}
        onSelectGuard={openGuard}
        onProfile={() => openAccountModal('account')}
        signedIn={Boolean(account.user)}
        installPrompt={installPrompt}
        onInstall={install}
      />
      <DesktopLanding onStart={openGuard} onQuickCheck={handleQuickCheck} />
      {accountOpen && (
        <AccountSheet
          account={account}
          syncState={syncState}
          historyCount={history.length}
          preferences={preferences}
          initialView={accountView}
          onUpdatePreferences={updatePreferences}
          onClose={() => setAccountOpen(false)}
        />
      )}
      <footer className="border-t border-[#E4E6E1] bg-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-5 py-8 sm:px-8">
          <BrandMark />
          <p className="m-0 text-[13px] text-[#475953]">Safety guidance, not a guarantee. Verify unexpected requests through official channels.</p>
          <span className="font-mono text-[12px] text-[#768781]">© 2026 SabiSafe</span>
        </div>
      </footer>
    </div>
  )
}
