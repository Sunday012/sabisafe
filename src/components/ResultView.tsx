import { useState } from 'react'
import {
  BadgeCheck, Check, CircleAlert, Clock3, Copy, Download, FileText, Flag,
  Languages, Printer, RefreshCw, ShieldCheck, Square, Volume2,
} from 'lucide-react'
import { highlightMessage } from '../engine'
import type { ExplanationLanguage } from '../engine'
import type { LiveLinkInspection } from '../features/link-verification'
import type { PresentedResult } from './guards'

function riskStyles(level: PresentedResult['analysis']['level']) {
  if (level === 'High risk') {
    return {
      pill: 'bg-[#FDECEC] text-[#B92B2B] border-[#F5C7C7]',
      stroke: '#B92B2B',
      banner: 'border-[#F5C7C7] bg-[#FFF8F8]',
    }
  }
  if (level === 'Medium risk') {
    return {
      pill: 'bg-[#FEF3DC] text-[#9A5B06] border-[#F3D8A3]',
      stroke: '#C77A18',
      banner: 'border-[#F3D8A3] bg-[#FFFDF7]',
    }
  }
  return {
    pill: 'bg-[#E6F6EE] text-[#146C43] border-[#BCE5D0]',
    stroke: '#0F766E',
    banner: 'border-[#CBE3DD] bg-[#F3FAF7]',
  }
}

function LinkInspectionCard({ inspection }: { inspection: LiveLinkInspection }) {
  const danger = inspection.status === 'threat'
  const unavailable = inspection.status === 'unavailable' || inspection.status === 'error' || inspection.status === 'unreachable'
  const title = danger
    ? 'Known threat match found'
    : inspection.status === 'clear'
      ? inspection.reputationChecked ? 'No known threat match found' : 'Destination reached'
      : inspection.status === 'unreachable' ? 'Destination could not be reached' : 'Online inspection unavailable'
  const hostname = (() => {
    try { return inspection.finalUrl ? new URL(inspection.finalUrl).hostname : '' } catch { return '' }
  })()

  return (
    <article
      className={`rounded-[16px] border p-5 ${
        danger
          ? 'border-[#F5C7C7] bg-[#FFF8F8] text-[#7A1E1E]'
          : unavailable
            ? 'border-[#E4E6E1] bg-[#FAF9F6] text-[#0D261F]'
            : 'border-[#CBE3DD] bg-[#E6F4F1]/60 text-[#0D261F]'
      }`}
    >
      <div className="flex items-center gap-3">
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-[10px] ${
            danger ? 'bg-[#FDECEC] text-[#B92B2B]' : unavailable ? 'bg-white text-[#475953]' : 'bg-white text-[#0F766E]'
          }`}
        >
          {danger || unavailable ? <CircleAlert size={19} /> : <BadgeCheck size={19} />}
        </span>
        <div>
          <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] opacity-70">Live destination check</span>
          <h3 className="text-[16px] font-semibold">{title}</h3>
        </div>
      </div>

      {inspection.message && <p className="mt-3 text-[13.5px] leading-6 opacity-80">{inspection.message}</p>}

      {(hostname || typeof inspection.httpStatus === 'number' || inspection.reachable || typeof inspection.redirectCount === 'number') && (
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {hostname && (
            <div className="rounded-[10px] border border-black/5 bg-white px-3.5 py-2.5 text-[12px]">
              <span className="block text-[#768781]">Destination</span>
              <span className="mt-0.5 block truncate font-mono font-medium text-[#0D261F]">{hostname}</span>
            </div>
          )}
          {typeof inspection.httpStatus === 'number' && (
            <div className="rounded-[10px] border border-black/5 bg-white px-3.5 py-2.5 text-[12px]">
              <span className="block text-[#768781]">Response</span>
              <span className="mt-0.5 block font-mono font-medium text-[#0D261F]">HTTP {inspection.httpStatus}</span>
            </div>
          )}
          {inspection.reachable && (
            <div className="rounded-[10px] border border-black/5 bg-white px-3.5 py-2.5 text-[12px]">
              <span className="block text-[#768781]">Connection</span>
              <span className="mt-0.5 block font-mono font-medium text-[#0D261F]">{inspection.usesHttps ? 'HTTPS' : 'Not HTTPS'}</span>
            </div>
          )}
          {typeof inspection.redirectCount === 'number' && (
            <div className="rounded-[10px] border border-black/5 bg-white px-3.5 py-2.5 text-[12px]">
              <span className="block text-[#768781]">Redirects</span>
              <span className="mt-0.5 block font-mono font-medium text-[#0D261F]">{inspection.redirectCount}</span>
            </div>
          )}
        </div>
      )}

      {inspection.pageTitle && (
        <div className="mt-3 rounded-[10px] border border-black/5 bg-white px-3.5 py-2.5 text-[13px]">
          <span className="block text-[11px] text-[#768781]">Page title</span>
          <span className="font-semibold text-[#0D261F]">{inspection.pageTitle}</span>
          {inspection.description && <p className="mt-1 text-[12px] text-[#475953]">{inspection.description}</p>}
        </div>
      )}

      {inspection.threatTypes.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {inspection.threatTypes.map((threat) => (
            <span key={threat} className="rounded-[8px] bg-[#B92B2B] px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wide text-white">
              {threat.replaceAll('_', ' ')}
            </span>
          ))}
        </div>
      )}

      <p className="mt-3.5 border-t border-black/5 pt-3 text-[12px] opacity-70">
        A clean result is not a guarantee. Confirm important links through the organisation&apos;s official app or website.
      </p>
    </article>
  )
}

function RiskDial({ score, strokeColor }: { score: number; strokeColor: string }) {
  const circumference = 2 * Math.PI * 46
  return (
    <div className="relative h-[104px] w-[104px] shrink-0">
      <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90" aria-label={`${score}% risk score`}>
        <circle cx="56" cy="56" r="46" fill="none" stroke="#EFECE4" strokeWidth="9" />
        <circle
          cx="56"
          cy="56"
          r="46"
          fill="none"
          stroke={strokeColor}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <strong className="font-mono text-[26px] font-semibold leading-none text-[#0D261F]">{score}</strong>
        <span className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#768781]">Risk</span>
      </div>
    </div>
  )
}

export function ResultView({
  presented,
  onReset,
  defaultLanguage = 'english',
}: {
  presented: PresentedResult | null
  onReset: () => void
  defaultLanguage?: ExplanationLanguage
}) {
  const [overrideLanguage, setOverrideLanguage] = useState<ExplanationLanguage | null>(null)
  const [copied, setCopied] = useState(false)
  const [speaking, setSpeaking] = useState(false)

  if (!presented) return null
  const language = overrideLanguage ?? defaultLanguage
  const { analysis: result } = presented
  const parts = highlightMessage(result.text, result.evidence)
  const tone = riskStyles(result.level)
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

  const copy = async () => {
    await navigator.clipboard?.writeText(`${result.level} · ${result.score}/100 risk\n${result[language]}\n\n${result.text}`)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  const download = () => {
    const lines = [
      'SABISAFE INCIDENT REVIEW',
      `Tool: ${presented.mode}`,
      `Risk: ${result.level} (${result.score}/100)`,
      `Confidence: ${result.confidence}%`,
      `Category: ${result.scamType}`,
      '',
      'CONTENT REVIEWED',
      result.text,
      '',
      'EVIDENCE',
      ...(result.evidence.length
        ? result.evidence.map((item) => `- ${item.title} (+${item.points}): ${item.detail}`)
        : ['- No strong scam patterns detected']),
      ...(result.trace.interactions.length
        ? ['', 'PATTERN INTERACTIONS', ...result.trace.interactions.map((item) => `- ${item.reason} (+${item.points})`)]
        : []),
      ...(presented.linkInspection?.finalUrl
        ? [
          '',
          'LIVE LINK INSPECTION',
          `Final URL: ${presented.linkInspection.finalUrl}`,
          `HTTP Status: ${presented.linkInspection.httpStatus ?? 'N/A'}`,
          `Redirects: ${presented.linkInspection.redirectCount ?? 0}`,
          `Threats: ${presented.linkInspection.threatTypes.length ? presented.linkInspection.threatTypes.join(', ') : 'None matched'}`,
        ]
        : []),
      '',
      'RECOMMENDED ACTION',
      result.english,
      '',
      `Policy: ${result.trace.policyVersion}`,
      `Analysed: ${new Date(result.analysedAt).toLocaleString()}`,
    ]
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `sabisafe-${presented.mode}-report.txt`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const toggleListen = () => {
    if (!speechSupported) return
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(result[language])
    utterance.lang = 'en-NG'
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    setSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }

  return (
    <section id="result" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#0F766E]">Analysis complete</span>
          <h2 className="mt-0.5 text-[24px] font-semibold tracking-[-0.02em] text-[#0D261F]">Evidence, not just a warning</h2>
          <p className="text-[13.5px] text-[#475953]">
            {presented.sourceName ? `Reviewed ${presented.sourceName}` : 'Review what triggered the result and choose a safer next step.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="no-print inline-flex items-center gap-2 rounded-[10px] border border-[#E4E6E1] bg-white px-4 py-2 text-[13.5px] font-medium text-[#0D261F] transition hover:border-[#0F766E] hover:bg-[#E6F4F1]"
        >
          <RefreshCw size={14} className="text-[#0F766E]" /> New check
        </button>
      </div>

      {/* Verdict + Next action row */}
      <div className="grid gap-4 lg:grid-cols-12">
        <article className="flex items-center gap-5 rounded-[18px] border border-[#E4E6E1] bg-white p-5 lg:col-span-5">
          <RiskDial score={result.score} strokeColor={tone.stroke} />
          <div className="min-w-0 flex-1">
            <span className={`inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-0.5 text-[12px] font-semibold ${tone.pill}`}>
              <CircleAlert size={13} />
              {result.level}
            </span>
            <h3 className="mt-2 text-[18px] font-semibold leading-snug text-[#0D261F]">{result.scamType}</h3>
            <p className="mt-1 font-mono text-[12px] text-[#475953]">
              {result.evidence.length} signal{result.evidence.length === 1 ? '' : 's'} · {result.confidence}% confidence
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
              <span className="block h-full rounded-full bg-[#0F766E]" style={{ width: `${result.confidence}%` }} />
            </div>
          </div>
        </article>

        <article className={`flex items-start gap-4 rounded-[18px] border p-5 lg:col-span-7 ${tone.banner}`}>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-white text-[#0F766E] shadow-sm">
            <ShieldCheck size={19} />
          </span>
          <div>
            <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#475953]">Safest next action</span>
            <h3 className="mt-0.5 text-[18px] font-semibold text-[#0D261F]">
              {result.score >= 65 ? 'Stop and verify independently' : 'Pause and confirm before acting'}
            </h3>
            <p className="mt-1.5 text-[14px] leading-6 text-[#475953]">{result[language]}</p>
          </div>
        </article>
      </div>

      {presented.mode === 'link' && presented.linkInspection && <LinkInspectionCard inspection={presented.linkInspection} />}

      {/* Evidence + Plain Explanation */}
      <div className="grid gap-4 lg:grid-cols-12">
        <article className="rounded-[18px] border border-[#E4E6E1] bg-white p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#E6F4F1] text-[#0F766E]">
              <Flag size={16} />
            </span>
            <div>
              <h3 className="text-[16px] font-semibold text-[#0D261F]">Evidence detected</h3>
              <p className="text-[12px] text-[#768781]">Each signal contributed to the score</p>
            </div>
          </div>

          <div className="divide-y divide-[#EFECE4]">
            {result.evidence.length ? result.evidence.map((item) => (
              <div key={item.id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
                <span
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                    item.severity === 'critical' ? 'bg-[#B92B2B]' : item.severity === 'high' ? 'bg-[#C77A18]' : 'bg-[#0F766E]'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-[14px] font-semibold text-[#0D261F]">{item.title}</strong>
                    <span className="rounded-[6px] bg-[#F6F5F1] px-2 py-0.5 font-mono text-[11px] font-medium text-[#475953]">+{item.points}</span>
                  </div>
                  <p className="mt-1 text-[13px] leading-5 text-[#475953]">
                    {language === 'english' ? item.detail : item.pidgin}
                  </p>
                  {item.excerpt && (
                    <span className="mt-1.5 inline-block rounded-[8px] bg-[#F6F5F1] px-2.5 py-1 text-[12px] text-[#0D261F]">
                      “{item.excerpt}”
                    </span>
                  )}
                </div>
              </div>
            )) : (
              <div className="flex items-center gap-2.5 rounded-[12px] bg-[#E6F6EE] p-4 text-[14px] text-[#146C43]">
                <ShieldCheck size={18} /> No strong scam pattern was detected.
              </div>
            )}
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-[18px] border border-[#E4E6E1] bg-white p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#E6F4F1] text-[#0F766E]">
                  <Languages size={16} />
                </span>
                <div>
                  <h3 className="text-[16px] font-semibold text-[#0D261F]">Plain explanation</h3>
                  <p className="text-[12px] text-[#768781]">Same verdict, clearer words</p>
                </div>
              </div>
              <div className="inline-flex rounded-[9px] border border-[#E4E6E1] bg-[#F6F5F1] p-0.5 text-[12px]">
                <button
                  type="button"
                  className={`rounded-[7px] px-2.5 py-1 font-medium transition ${language === 'english' ? 'bg-[#0D261F] text-white' : 'text-[#475953]'}`}
                  onClick={() => setOverrideLanguage('english')}
                >
                  English
                </button>
                <button
                  type="button"
                  className={`rounded-[7px] px-2.5 py-1 font-medium transition ${language === 'pidgin' ? 'bg-[#0D261F] text-white' : 'text-[#475953]'}`}
                  onClick={() => setOverrideLanguage('pidgin')}
                >
                  Pidgin
                </button>
              </div>
            </div>

            <blockquote className="m-0 rounded-[12px] bg-[#F6F5F1] p-4 text-[14.5px] leading-6 text-[#0D261F]">
              “{result[language]}”
            </blockquote>

            {speechSupported && (
              <button
                type="button"
                onClick={toggleListen}
                className="no-print mt-3 inline-flex items-center gap-1.5 rounded-[9px] border border-[#CBE3DD] bg-[#E6F4F1] px-3 py-1.5 text-[12.5px] font-medium text-[#0F766E] transition hover:bg-[#D5ECE6]"
              >
                {speaking ? <><Square size={12} /> Stop audio</> : <><Volume2 size={14} /> Listen</>}
              </button>
            )}
          </div>

          <div className="mt-5 rounded-[12px] border border-[#E4E6E1] bg-[#FAF9F6] p-4 text-[12px] text-[#475953]">
            <strong className="mb-2 block text-[12.5px] font-semibold text-[#0D261F]">How the score was built</strong>
            <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11.5px]">
              <span>Base: <b className="text-[#0D261F]">{result.trace.basePoints} pts</b></span>
              <span>Interactions: <b className="text-[#0D261F]">{result.trace.interactionPoints} pts</b></span>
              <span>Policy {result.trace.policyVersion}</span>
            </div>
            {result.trace.interactions.length > 0 && (
              <ul className="mt-2.5 space-y-1 border-t border-[#E4E6E1] pt-2.5">
                {result.trace.interactions.map((interaction) => (
                  <li key={interaction.id}>• {interaction.reason} (+{interaction.points})</li>
                ))}
              </ul>
            )}
          </div>
        </article>
      </div>

      {presented.transcriptChunks?.length ? (
        <article className="rounded-[18px] border border-[#E4E6E1] bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#E6F4F1] text-[#0F766E]">
              <Clock3 size={16} />
            </span>
            <div>
              <h3 className="text-[16px] font-semibold text-[#0D261F]">Call timeline</h3>
              <p className="text-[12px] text-[#768781]">Timestamped transcript from the uploaded recording</p>
            </div>
          </div>
          <div className="space-y-3 border-l-2 border-[#CBE3DD] pl-4">
            {presented.transcriptChunks.map((chunk) => (
              <div key={`${chunk.timestamp[0]}-${chunk.text}`}>
                <time className="font-mono text-[11px] font-medium text-[#0F766E]">
                  {Math.floor(chunk.timestamp[0] / 60)}:{String(Math.floor(chunk.timestamp[0] % 60)).padStart(2, '0')}
                </time>
                <p className="mt-0.5 text-[14px] text-[#0D261F]">{chunk.text}</p>
              </div>
            ))}
          </div>
        </article>
      ) : null}

      {/* Content reviewed with inline highlights */}
      <article className="overflow-hidden rounded-[18px] border border-[#E4E6E1] bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-[#EFECE4] bg-[#FAF9F6] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <FileText size={16} className="text-[#0F766E]" />
            <div>
              <strong className="block text-[14px] font-semibold text-[#0D261F]">
                {presented.mode === 'call' ? 'Transcript reviewed' : 'Content reviewed'}
              </strong>
              <small className="block text-[11.5px] text-[#768781]">Flagged phrases are highlighted inline</small>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void copy()}
            className="no-print inline-flex items-center gap-1.5 rounded-[9px] border border-[#E4E6E1] bg-white px-3 py-1.5 text-[12px] font-medium text-[#0D261F] hover:border-[#0F766E]"
          >
            {copied ? <Check size={14} className="text-[#146C43]" /> : <Copy size={14} className="text-[#0F766E]" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <p className="m-0 p-5 text-[14.5px] leading-[1.85] text-[#0D261F]">
          {parts.map((part) => (
            part.flagged
              ? <mark key={part.key} className="rounded bg-[#FDECEC] px-1 py-0.5 font-medium text-[#A82424]">{part.text}</mark>
              : <span key={part.key}>{part.text}</span>
          ))}
        </p>
      </article>

      <div className="no-print flex flex-wrap justify-end gap-2.5">
        <button
          type="button"
          onClick={download}
          className="inline-flex items-center gap-2 rounded-[10px] border border-[#E4E6E1] bg-white px-4 py-2.5 text-[13.5px] font-medium text-[#0D261F] transition hover:border-[#0F766E] hover:bg-[#E6F4F1]"
        >
          <Download size={15} className="text-[#0F766E]" /> Download evidence
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-[10px] bg-[#0D261F] px-4 py-2.5 text-[13.5px] font-medium text-white transition hover:bg-[#173D32]"
        >
          <Printer size={15} /> Print or save PDF
        </button>
      </div>
    </section>
  )
}
