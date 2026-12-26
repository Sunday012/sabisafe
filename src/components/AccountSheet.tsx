import { useEffect, useState } from 'react'
import {
  ArrowLeft, ChevronRight, Cloud, CloudOff, History, LoaderCircle,
  LockKeyhole, LogIn, LogOut, Mail, Settings2, UserRound, X,
} from 'lucide-react'
import type { AccountState } from '../features/account'
import { CONCERNS } from '../features/preferences'
import type { AppPreferences } from '../features/preferences'
import type { SyncState } from './guards'

export function AccountSheet({
  account,
  syncState,
  historyCount,
  preferences,
  initialView = 'account',
  onUpdatePreferences,
  onClose,
}: {
  account: AccountState
  syncState: SyncState
  historyCount: number
  preferences: AppPreferences
  initialView?: 'account' | 'preferences'
  onUpdatePreferences: (next: AppPreferences) => void
  onClose: () => void
}) {
  const [view, setView] = useState<'account' | 'preferences'>(initialView)
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    if (!email.trim() || password.length < 8 || (mode === 'signup' && !name.trim())) {
      setMessage(mode === 'signup' ? 'Enter your name, email, and a password of at least 8 characters.' : 'Enter your email and password.')
      return
    }
    setSubmitting(true)
    const result = mode === 'login'
      ? await account.signIn(email.trim(), password)
      : await account.signUp(name.trim(), email.trim(), password)
    setMessage(result ?? '')
    setSubmitting(false)
    if (!result) setPassword('')
  }

  const displayName = account.user?.name || account.user?.email?.split('@')[0] || 'SabiSafe user'

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0D261F]/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="presentation"
      onClick={onClose}
    >
      <section
        className="max-h-[90dvh] w-full max-w-[460px] overflow-y-auto rounded-t-[24px] border border-[#E4E6E1] bg-white px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-3 shadow-xl sm:rounded-[20px] sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#D8DCD5] sm:hidden" aria-hidden="true" />
        {view === 'preferences' ? (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <button
                  type="button"
                  onClick={() => setView('account')}
                  className="mb-2 inline-flex items-center gap-1 text-[13px] font-medium text-[#0F766E]"
                >
                  <ArrowLeft size={14} /> Back to account
                </button>
                <h2 id="account-title" className="text-[21px] font-semibold text-[#0D261F]">Safety preferences</h2>
                <p className="mt-1 text-[13px] text-[#475953]">Choose your default language, focus, and privacy settings.</p>
              </div>
              <button
                type="button"
                aria-label="Close preferences"
                onClick={onClose}
                className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#F6F5F1] text-[#475953] hover:text-[#0D261F]"
              >
                <X size={18} />
              </button>
            </div>

            <div>
              <p className="mb-2 text-[13px] font-semibold text-[#0D261F]">Explanation language</p>
              <div className="grid grid-cols-2 gap-2">
                {(['english', 'pidgin'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => onUpdatePreferences({ ...preferences, language: lang })}
                    className={`rounded-[10px] border px-4 py-2.5 text-[14px] font-medium transition ${
                      preferences.language === lang
                        ? 'border-[#0F766E] bg-[#E6F4F1] text-[#0D261F]'
                        : 'border-[#E4E6E1] bg-white text-[#475953]'
                    }`}
                  >
                    {lang === 'english' ? 'English' : 'Pidgin'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[13px] font-semibold text-[#0D261F]">Main safety focus</p>
              <div className="grid grid-cols-2 gap-2">
                {CONCERNS.map((concern) => (
                  <button
                    key={concern.id}
                    type="button"
                    onClick={() => onUpdatePreferences({ ...preferences, concern: concern.id })}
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

            <button
              type="button"
              onClick={() => onUpdatePreferences({ ...preferences, historyEnabled: !preferences.historyEnabled })}
              className={`flex w-full items-center justify-between rounded-[12px] border px-4 py-3.5 text-left transition ${
                preferences.historyEnabled ? 'border-[#0F766E] bg-[#E6F4F1]' : 'border-[#E4E6E1] bg-[#F6F5F1]'
              }`}
            >
              <span className="flex items-center gap-2.5 text-[14px] font-medium text-[#0D261F]">
                <History size={16} className="text-[#0F766E]" /> Save recent checks
              </span>
              <span className={`rounded-[7px] px-2.5 py-0.5 font-mono text-[11px] font-semibold ${preferences.historyEnabled ? 'bg-[#0F766E] text-white' : 'bg-white text-[#475953]'}`}>
                {preferences.historyEnabled ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#0F766E]">Your SabiSafe account</span>
                <h2 id="account-title" className="mt-1 text-[21px] font-semibold text-[#0D261F]">
                  {account.user ? `Hi, ${displayName}` : 'Keep your safety history'}
                </h2>
                <p className="mt-1 text-[13px] text-[#475953]">
                  {account.user
                    ? 'Your completed checks can follow you across devices.'
                    : 'Sign in to sync checks across devices. Guest mode stays private to this browser.'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close account"
                onClick={onClose}
                className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#F6F5F1] text-[#475953] hover:text-[#0D261F]"
              >
                <X size={18} />
              </button>
            </div>

            {account.user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-[14px] border border-[#E4E6E1] bg-[#FAF9F6] p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-[#0D261F] font-mono text-[14px] font-semibold text-[#7EE2CE]">
                    {displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate text-[14.5px] font-semibold text-[#0D261F]">{displayName}</strong>
                    <small className="block truncate text-[12px] text-[#475953]">{account.user.email}</small>
                  </div>
                  <span className={`inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 font-mono text-[11px] font-medium ${syncState === 'error' ? 'bg-[#FDECEC] text-[#B92B2B]' : 'bg-[#E6F4F1] text-[#0F766E]'}`}>
                    <Cloud size={12} />
                    {syncState === 'syncing' ? 'Syncing' : syncState === 'error' ? 'Issue' : 'Synced'}
                  </span>
                </div>

                <div className="flex items-center gap-3 rounded-[14px] border border-[#E4E6E1] bg-white px-4 py-3.5">
                  <History size={17} className="text-[#0F766E]" />
                  <div>
                    <strong className="block text-[14px] font-semibold text-[#0D261F]">{historyCount} saved checks</strong>
                    <small className="block text-[12px] text-[#475953]">Protected by your account</small>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setView('preferences')}
                  className="flex w-full items-center gap-3 rounded-[14px] border border-[#E4E6E1] bg-white px-4 py-3.5 text-left transition hover:border-[#0F766E]"
                >
                  <Settings2 size={17} className="text-[#0F766E]" />
                  <span className="flex-1">
                    <strong className="block text-[14px] font-semibold text-[#0D261F]">Preferences</strong>
                    <small className="block text-[12px] text-[#475953]">
                      {preferences.language === 'pidgin' ? 'Pidgin' : 'English'} · privacy &amp; focus
                    </small>
                  </span>
                  <ChevronRight size={16} className="text-[#768781]" />
                </button>

                <button
                  type="button"
                  onClick={() => void account.signOut()}
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#F5C7C7] bg-[#FFF8F8] py-3 text-[14px] font-medium text-[#B92B2B] transition hover:bg-[#FDECEC]"
                >
                  <LogOut size={16} /> Sign out
                </button>
              </div>
            ) : !account.configured ? (
              <div className="space-y-3">
                <div className="rounded-[14px] border border-[#E4E6E1] bg-[#FAF9F6] p-5 text-center">
                  <CloudOff size={24} className="mx-auto text-[#475953]" />
                  <h3 className="mt-2.5 text-[15.5px] font-semibold text-[#0D261F]">Database connection needed</h3>
                  <p className="mt-1 text-[13px] text-[#475953]">
                    Add your Prisma Postgres <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[#0D261F]">DATABASE_URL</code> in <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[#0D261F]">.env</code> and run <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[#0D261F]">npm run db:push</code> to enable accounts and synced history.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView('preferences')}
                  className="flex w-full items-center gap-3 rounded-[14px] border border-[#E4E6E1] bg-white px-4 py-3.5 text-left transition hover:border-[#0F766E]"
                >
                  <Settings2 size={17} className="text-[#0F766E]" />
                  <span className="flex-1">
                    <strong className="block text-[14px] font-semibold text-[#0D261F]">Preferences</strong>
                    <small className="block text-[12px] text-[#475953]">
                      {preferences.language === 'pidgin' ? 'Pidgin' : 'English'} · privacy &amp; focus
                    </small>
                  </span>
                  <ChevronRight size={16} className="text-[#768781]" />
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 rounded-[10px] border border-[#E4E6E1] bg-[#F6F5F1] p-1 text-[13.5px]">
                  <button
                    type="button"
                    className={`rounded-[8px] py-2 font-medium transition ${mode === 'login' ? 'bg-[#0D261F] text-white' : 'text-[#475953]'}`}
                    onClick={() => { setMode('login'); setMessage('') }}
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    className={`rounded-[8px] py-2 font-medium transition ${mode === 'signup' ? 'bg-[#0D261F] text-white' : 'text-[#475953]'}`}
                    onClick={() => { setMode('signup'); setMessage('') }}
                  >
                    Create account
                  </button>
                </div>

                <form className="space-y-3" onSubmit={(event) => void submit(event)}>
                  {mode === 'signup' && (
                    <label className="block">
                      <span className="mb-1 block text-[12px] font-semibold text-[#0D261F]">Name</span>
                      <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-[#E4E6E1] bg-[#FAF9F6] px-3.5 focus-within:border-[#0F766E] focus-within:bg-white">
                        <UserRound size={15} className="text-[#0F766E]" />
                        <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Your name" className="w-full border-0 bg-transparent text-[14px] outline-none" />
                      </div>
                    </label>
                  )}
                  <label className="block">
                    <span className="mb-1 block text-[12px] font-semibold text-[#0D261F]">Email</span>
                    <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-[#E4E6E1] bg-[#FAF9F6] px-3.5 focus-within:border-[#0F766E] focus-within:bg-white">
                      <Mail size={15} className="text-[#0F766E]" />
                      <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" className="w-full border-0 bg-transparent text-[14px] outline-none" />
                    </div>
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[12px] font-semibold text-[#0D261F]">Password</span>
                    <div className="flex h-11 items-center gap-2.5 rounded-[10px] border border-[#E4E6E1] bg-[#FAF9F6] px-3.5 focus-within:border-[#0F766E] focus-within:bg-white">
                      <LockKeyhole size={15} className="text-[#0F766E]" />
                      <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="At least 8 characters" className="w-full border-0 bg-transparent text-[14px] outline-none" />
                    </div>
                  </label>

                  {message && <p className="rounded-[10px] bg-[#E6F4F1] px-3.5 py-2 text-[13px] text-[#0D261F]">{message}</p>}

                  <button
                    type="submit"
                    disabled={submitting || account.loading}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-[12px] bg-[#0F766E] text-[14.5px] font-medium text-white transition hover:bg-[#0B5E58] disabled:opacity-50"
                  >
                    {submitting ? <LoaderCircle size={16} className="spin" /> : mode === 'login' ? <LogIn size={16} /> : <UserRound size={16} />}
                    {mode === 'login' ? 'Log in securely' : 'Create my account'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setView('preferences')}
                    className="flex w-full items-center gap-3 rounded-[12px] border border-[#E4E6E1] bg-white px-4 py-3 text-left transition hover:border-[#0F766E]"
                  >
                    <Settings2 size={16} className="text-[#0F766E]" />
                    <span className="flex-1">
                      <strong className="block text-[13.5px] font-semibold text-[#0D261F]">Preferences</strong>
                      <small className="block text-[12px] text-[#475953]">
                        {preferences.language === 'pidgin' ? 'Pidgin' : 'English'} · privacy &amp; focus
                      </small>
                    </span>
                    <ChevronRight size={16} className="text-[#768781]" />
                  </button>

                  <p className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-[#768781]">
                    <LockKeyhole size={12} /> Secured with HTTP-only sessions &amp; Prisma Postgres.
                  </p>
                </form>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
