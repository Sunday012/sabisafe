import { useEffect, useRef, useState } from 'react'
import type { ClipboardEvent as ReactClipboardEvent, Dispatch, DragEvent as ReactDragEvent, KeyboardEvent as ReactKeyboardEvent, ReactNode, SetStateAction } from 'react'
import {
  ArrowRight, BadgeCheck, Banknote, Check, ChevronRight, CircleAlert,
  FileAudio, FileText, Image as ImageIcon, Link2, LoaderCircle, LockKeyhole,
  Mic2, ReceiptText, Search, ShieldCheck, Sparkles, Upload, WalletCards, X,
} from 'lucide-react'
import { analyseLink, analysePayment, analyseText } from '../engine'
import type { GuardKind } from '../features/history'
import { inspectLinkOnline } from '../features/link-verification'
import { transcribeAudio } from '../features/transcription'
import type { TranscriptionProgress } from '../features/transcription'
import { GUARDS } from './guards'
import type { PresentedResult } from './guards'

const MESSAGE_EXAMPLE = 'Dear customer, your bank account will be suspended today. Click this link immediately to update your BVN: https://gtbank-secure-update.xyz'
const LINK_EXAMPLE = 'https://gtbank-secure-update.xyz/bvn-verify'
const CALL_EXAMPLE = "Hello, this is your bank's customer care. Your account will be blocked today. Tell me the OTP we just sent you immediately so I can stop it. Do not contact the branch."
const PAYMENT_EXAMPLE = 'Proof of payment: NGN 45,000. Status: processing. Please release the goods immediately before the credit alert reflects. Screenshot attached.'

function PrimaryActionButton({
  children,
  disabled,
  onClick,
  type = 'button',
}: {
  children: ReactNode
  disabled?: boolean
  onClick?: () => void
  type?: 'button' | 'submit'
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-[48px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#0F766E] px-6 text-[14.5px] font-medium text-white transition hover:bg-[#0B5E58] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
    >
      {children}
    </button>
  )
}

function TextArea({
  value,
  setValue,
  label,
  placeholder,
  onShortcutSubmit,
}: {
  value: string
  setValue: Dispatch<SetStateAction<string>>
  label: string
  placeholder: string
  onShortcutSubmit?: () => void
}) {
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter' && onShortcutSubmit && value.trim()) {
      event.preventDefault()
      onShortcutSubmit()
    }
  }

  return (
    <div className="relative">
      <label className="sr-only" htmlFor={`text-${label}`}>{label}</label>
      <textarea
        id={`text-${label}`}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        maxLength={4000}
        className="min-h-[156px] w-full resize-y rounded-[14px] border border-[#E4E6E1] bg-[#FAF9F6] p-4 pb-8 text-[14.5px] leading-[1.6] text-[#0D261F] outline-none transition placeholder:text-[#768781] focus:border-[#0F766E] focus:bg-white focus:ring-4 focus:ring-[#E6F4F1]"
      />
      <span className="pointer-events-none absolute bottom-3 right-3.5 font-mono text-[11px] text-[#768781]">
        {value.length}/4000
      </span>
    </div>
  )
}

interface PanelProps {
  loading: boolean
  initialText?: string
  onResult: (result: PresentedResult) => void
}

function MessagePanel({ loading, initialText = '', onResult }: PanelProps) {
  const [value, setValue] = useState(initialText)
  const submit = () => {
    if (!value.trim() || loading) return
    onResult({ analysis: analyseText(value), mode: 'message' })
  }

  return (
    <div className="space-y-4">
      <TextArea
        value={value}
        setValue={setValue}
        label="Suspicious message"
        placeholder="Paste the suspicious SMS, WhatsApp message, or email here… (Ctrl/Cmd + Enter to analyse)"
        onShortcutSubmit={submit}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setValue(MESSAGE_EXAMPLE)}
            className="inline-flex items-center gap-1.5 rounded-[9px] border border-[#CBE3DD] bg-[#E6F4F1] px-3 py-1.5 text-[12.5px] font-medium text-[#0F766E] transition hover:bg-[#D5ECE6]"
          >
            <Sparkles size={13} /> Load phishing example
          </button>
          {value && (
            <button
              type="button"
              onClick={() => setValue('')}
              className="inline-flex items-center gap-1 text-[13px] font-medium text-[#475953] hover:text-[#0D261F]"
            >
              <X size={14} /> Clear
            </button>
          )}
        </div>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#768781]">
          <LockKeyhole size={12} className="text-[#0F766E]" /> Runs locally in browser
        </span>
      </div>
      <div className="pt-1">
        <PrimaryActionButton disabled={!value.trim() || loading} onClick={submit}>
          Analyse message <ArrowRight size={16} />
        </PrimaryActionButton>
      </div>
    </div>
  )
}

async function extractImageText(file: File, onProgress: (message: string) => void): Promise<string> {
  const { recognize } = await import('tesseract.js')
  const { data } = await recognize(file, 'eng', {
    logger: (event) => {
      const percent = event.progress ? ` ${Math.round(event.progress * 100)}%` : ''
      onProgress(`${event.status.replace(/_/g, ' ')}${percent}`)
    },
  })
  return data.text.trim()
}

function useImagePreview(file: File | null): string {
  const [previewUrl, setPreviewUrl] = useState('')
  useEffect(() => {
    if (!file) {
      setPreviewUrl('')
      return undefined
    }
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  return previewUrl
}

function getImageFromClipboard(event: ReactClipboardEvent): File | undefined {
  const items = event.clipboardData?.items
  if (!items) return undefined
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile()
      if (file) return file
    }
  }
  return undefined
}

function ScreenshotPanel({ loading, onResult }: PanelProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [status, setStatus] = useState('')
  const [ocrLoading, setOcrLoading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const previewUrl = useImagePreview(file)

  const chooseImage = async (nextFile?: File) => {
    if (!nextFile || !nextFile.type.startsWith('image/')) return
    setFile(nextFile)
    setStatus('Preparing OCR…')
    setOcrLoading(true)
    setValue('')
    try {
      const text = await extractImageText(nextFile, setStatus)
      setValue(text)
      setStatus(text ? 'Text extracted. Review or edit it before analysis.' : 'No readable text was found. Try a clearer image.')
    } catch {
      setStatus('Text extraction failed. Your image was not uploaded; try another file.')
    } finally {
      setOcrLoading(false)
    }
  }

  const onDrop = (event: ReactDragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setDragging(false)
    const dropped = event.dataTransfer.files?.[0]
    if (dropped) void chooseImage(dropped)
  }

  const onPaste = (event: ReactClipboardEvent<HTMLDivElement>) => {
    const pasted = getImageFromClipboard(event)
    if (pasted) {
      event.preventDefault()
      void chooseImage(pasted)
    }
  }

  return (
    <div className="space-y-4" onPaste={onPaste}>
      <button
        type="button"
        className={`flex min-h-[156px] w-full flex-col items-center justify-center gap-2 rounded-[16px] border border-dashed p-6 text-center transition ${
          dragging
            ? 'border-[#0F766E] bg-[#E6F4F1]'
            : 'border-[#CBE3DD] bg-[#FAF9F6] hover:border-[#0F766E] hover:bg-[#F1F8F6]'
        }`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Selected screenshot preview"
            className="mb-1 max-h-36 rounded-[10px] border border-[#E4E6E1] object-contain"
          />
        ) : (
          <span className="grid h-12 w-12 place-items-center rounded-[12px] bg-[#E6F4F1] text-[#0F766E]">
            {ocrLoading ? <LoaderCircle size={22} className="spin" /> : <ImageIcon size={22} />}
          </span>
        )}
        <span className="text-[14.5px] font-semibold text-[#0D261F]">
          {file?.name || 'Choose, drop, or paste a screenshot'}
        </span>
        <span className="text-[12px] text-[#475953]">
          PNG, JPG, or WEBP · Ctrl+V supported · OCR runs locally in your browser
        </span>
      </button>
      <input ref={inputRef} hidden type="file" accept="image/*" onChange={(event) => void chooseImage(event.target.files?.[0])} />

      {status && (
        <div
          className={`flex items-center gap-2 rounded-[10px] px-3.5 py-2.5 text-[13px] ${
            value ? 'bg-[#E6F6EE] text-[#146C43]' : 'bg-[#F6F5F1] text-[#475953]'
          }`}
        >
          {ocrLoading ? <LoaderCircle className="spin shrink-0 text-[#0F766E]" size={15} /> : <FileText className="shrink-0" size={15} />}
          <span>{status}</span>
        </div>
      )}

      {value && (
        <TextArea
          value={value}
          setValue={setValue}
          label="Extracted screenshot text"
          placeholder="Extracted text appears here…"
        />
      )}

      <div className="pt-1">
        <PrimaryActionButton
          disabled={!value.trim() || loading || ocrLoading}
          onClick={() => onResult({ analysis: analyseText(value), mode: 'screenshot', sourceName: file?.name || 'Pasted screenshot' })}
        >
          Analyse screenshot text <ArrowRight size={16} />
        </PrimaryActionButton>
      </div>
    </div>
  )
}

function LinkPanel({ loading, initialText = '', onResult }: PanelProps) {
  const [value, setValue] = useState(initialText)
  const [brand, setBrand] = useState('')
  const [inspecting, setInspecting] = useState(false)

  const inspect = async () => {
    const trimmedUrl = value.trim()
    if (!trimmedUrl || inspecting) return
    setInspecting(true)
    const linkInspection = await inspectLinkOnline(trimmedUrl)
    const analysis = analyseLink(trimmedUrl, brand.trim(), linkInspection)
    setInspecting(false)
    onResult({ analysis, mode: 'link', linkInspection })
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void inspect()
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div>
        <label className="mb-1.5 flex items-center justify-between text-[13px] font-semibold text-[#0D261F]" htmlFor="url">
          <span>Suspicious link</span>
        </label>
        <div className="flex h-[48px] items-center gap-2.5 rounded-[12px] border border-[#E4E6E1] bg-[#FAF9F6] px-4 focus-within:border-[#0F766E] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#E6F4F1]">
          <Link2 size={17} className="shrink-0 text-[#0F766E]" />
          <input
            id="url"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="https://secure-bank-update.xyz"
            className="w-full min-w-0 border-0 bg-transparent font-mono text-[13.5px] text-[#0D261F] outline-none placeholder:font-sans placeholder:text-[#768781]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 flex items-center justify-between text-[13px] font-semibold text-[#0D261F]" htmlFor="brand">
          <span>Who does it claim to be?</span>
          <span className="font-mono text-[11px] font-normal text-[#768781]">Optional</span>
        </label>
        <div className="flex h-[48px] items-center gap-2.5 rounded-[12px] border border-[#E4E6E1] bg-[#FAF9F6] px-4 focus-within:border-[#0F766E] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#E6F4F1]">
          <BadgeCheck size={17} className="shrink-0 text-[#0F766E]" />
          <input
            id="brand"
            value={brand}
            onChange={(event) => setBrand(event.target.value)}
            placeholder="e.g. GTBank, OPay, Jumia, or Netflix"
            className="w-full min-w-0 border-0 bg-transparent text-[14.5px] text-[#0D261F] outline-none placeholder:text-[#768781]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => { setValue(LINK_EXAMPLE); setBrand('GTBank') }}
          className="inline-flex items-center gap-1.5 rounded-[9px] border border-[#CBE3DD] bg-[#E6F4F1] px-3 py-1.5 text-[12.5px] font-medium text-[#0F766E] transition hover:bg-[#D5ECE6]"
        >
          <Sparkles size={13} /> Load phishing link example
        </button>
        <span className="font-mono text-[11px] text-[#768781]">Domain, redirects &amp; Web Risk</span>
      </div>

      <div className="pt-1">
        <PrimaryActionButton type="submit" disabled={!value.trim() || loading || inspecting}>
          {inspecting ? <><LoaderCircle className="spin" size={16} /> Checking destination…</> : <>Inspect link <Search size={16} /></>}
        </PrimaryActionButton>
      </div>
    </form>
  )
}

function formatProgress(progress: TranscriptionProgress): string {
  if (progress.status === 'transcribing') return 'Transcribing audio locally…'
  if (typeof progress.progress === 'number') return `${progress.status.replace(/_/g, ' ')} ${Math.round(progress.progress)}%`
  return progress.status.replace(/_/g, ' ')
}

function CallPanel({ loading, onResult }: PanelProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [inputMode, setInputMode] = useState<'audio' | 'transcript'>('audio')
  const [file, setFile] = useState<File | null>(null)
  const [audioUrl, setAudioUrl] = useState('')
  const [manualTranscript, setManualTranscript] = useState('')
  const [status, setStatus] = useState('')
  const [transcribing, setTranscribing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!file) {
      setAudioUrl('')
      return undefined
    }
    const nextUrl = URL.createObjectURL(file)
    setAudioUrl(nextUrl)
    return () => URL.revokeObjectURL(nextUrl)
  }, [file])

  const selectFile = (next?: File) => {
    if (!next) return
    setFile(next)
    setStatus('Ready to transcribe locally with Whisper')
    setError('')
  }

  const runTranscription = async () => {
    if (!file) return
    setTranscribing(true)
    setError('')
    try {
      const transcript = await transcribeAudio(file, (progress) => setStatus(formatProgress(progress)))
      if (!transcript.text) throw new Error('No speech was detected in this audio recording.')
      setStatus(`Transcribed locally with ${transcript.device === 'webgpu' ? 'WebGPU' : 'WebAssembly'}`)
      onResult({ analysis: analyseText(transcript.text), mode: 'call', transcriptChunks: transcript.chunks, sourceName: file.name })
    } catch (cause) {
      setStatus('')
      setError(cause instanceof Error ? cause.message : 'Transcription failed. Try a shorter, clearer recording.')
    } finally {
      setTranscribing(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-[10px] border border-[#E4E6E1] bg-[#F6F5F1] p-1 text-[13px]">
        <button
          type="button"
          className={`rounded-[8px] px-3.5 py-1.5 font-medium transition ${
            inputMode === 'audio' ? 'bg-[#0D261F] text-white' : 'text-[#475953] hover:text-[#0D261F]'
          }`}
          onClick={() => setInputMode('audio')}
        >
          Upload recording
        </button>
        <button
          type="button"
          className={`rounded-[8px] px-3.5 py-1.5 font-medium transition ${
            inputMode === 'transcript' ? 'bg-[#0D261F] text-white' : 'text-[#475953] hover:text-[#0D261F]'
          }`}
          onClick={() => setInputMode('transcript')}
        >
          Paste transcript
        </button>
      </div>

      {inputMode === 'audio' ? (
        <>
          <button
            type="button"
            className={`flex min-h-[156px] w-full flex-col items-center justify-center gap-2 rounded-[16px] border border-dashed p-6 text-center transition ${
              dragging
                ? 'border-[#0F766E] bg-[#E6F4F1]'
                : 'border-[#CBE3DD] bg-[#FAF9F6] hover:border-[#0F766E] hover:bg-[#F1F8F6]'
            }`}
            onClick={() => inputRef.current?.click()}
            onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              selectFile(event.dataTransfer.files?.[0])
            }}
          >
            <span className="grid h-12 w-12 place-items-center rounded-[12px] bg-[#E6F4F1] text-[#0F766E]">
              {transcribing ? <LoaderCircle size={22} className="spin" /> : <FileAudio size={22} />}
            </span>
            <span className="text-[14.5px] font-semibold text-[#0D261F]">
              {file?.name || 'Choose or drop a call recording'}
            </span>
            <span className="text-[12px] text-[#475953]">
              MP3, WAV, or M4A · audio stays in your browser
            </span>
          </button>
          <input ref={inputRef} hidden type="file" accept="audio/*" onChange={(event) => selectFile(event.target.files?.[0])} />

          {audioUrl && <audio className="w-full" controls src={audioUrl}>Your browser does not support audio playback.</audio>}

          <div className="flex items-center gap-2 rounded-[10px] bg-[#F6F5F1] px-3.5 py-2.5 text-[12px] text-[#475953]">
            <LockKeyhole size={14} className="shrink-0 text-[#0F766E]" />
            <span>Audio stays on your device. First run downloads and caches the local Whisper model.</span>
          </div>

          {status && (
            <div className="flex items-center gap-2 rounded-[10px] bg-[#E6F4F1] px-3.5 py-2.5 text-[13px] text-[#0D261F]">
              <LoaderCircle className={`shrink-0 text-[#0F766E] ${transcribing ? 'spin' : ''}`} size={15} />
              <span>{status}</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-[10px] bg-[#FDECEC] px-3.5 py-2.5 text-[13px] text-[#B92B2B]">
              <CircleAlert size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <PrimaryActionButton disabled={!file || loading || transcribing} onClick={() => void runTranscription()}>
              {transcribing ? <><LoaderCircle className="spin" size={16} /> Transcribing…</> : <><Mic2 size={16} /> Transcribe and analyse</>}
            </PrimaryActionButton>
            <button
              type="button"
              disabled={loading || transcribing}
              onClick={() => onResult({ analysis: analyseText(CALL_EXAMPLE), mode: 'call', sourceName: 'Example transcript' })}
              className="inline-flex h-[48px] items-center justify-center rounded-[12px] border border-[#E4E6E1] bg-white px-5 text-[14px] font-medium text-[#0D261F] transition hover:border-[#0F766E] hover:bg-[#F6F5F1] disabled:opacity-45"
            >
              Use transcript demo
            </button>
          </div>
        </>
      ) : (
        <>
          <TextArea
            value={manualTranscript}
            setValue={setManualTranscript}
            label="Call transcript"
            placeholder="Paste what the caller said or a voicemail transcript…"
            onShortcutSubmit={() => {
              if (manualTranscript.trim()) {
                onResult({ analysis: analyseText(manualTranscript), mode: 'call', sourceName: 'Pasted call transcript' })
              }
            }}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setManualTranscript(CALL_EXAMPLE)}
              className="inline-flex items-center gap-1.5 rounded-[9px] border border-[#CBE3DD] bg-[#E6F4F1] px-3 py-1.5 text-[12.5px] font-medium text-[#0F766E] transition hover:bg-[#D5ECE6]"
            >
              <Sparkles size={13} /> Load scam call example
            </button>
            <span className="font-mono text-[11px] text-[#768781]">Works offline</span>
          </div>
          <div className="pt-1">
            <PrimaryActionButton
              disabled={!manualTranscript.trim() || loading}
              onClick={() => onResult({ analysis: analyseText(manualTranscript), mode: 'call', sourceName: 'Pasted call transcript' })}
            >
              Analyse call transcript <ArrowRight size={16} />
            </PrimaryActionButton>
          </div>
        </>
      )}
    </div>
  )
}

function PaymentPanel({ loading, onResult }: PanelProps) {
  const imageRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState('')
  const [amount, setAmount] = useState('')
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [ocrStatus, setOcrStatus] = useState('')
  const [ocrLoading, setOcrLoading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const receiptPreview = useImagePreview(receiptFile)

  const readReceipt = async (file?: File) => {
    if (!file || !file.type.startsWith('image/')) return
    setReceiptFile(file)
    setOcrLoading(true)
    setOcrStatus('Reading receipt…')
    try {
      const text = await extractImageText(file, setOcrStatus)
      setValue(text)
      setOcrStatus(text ? 'Receipt text extracted. Confirm the expected amount.' : 'No readable receipt text was found.')
    } catch {
      setOcrStatus('Receipt extraction failed. Try a clearer image.')
    } finally {
      setOcrLoading(false)
    }
  }

  const onPaste = (event: ReactClipboardEvent<HTMLDivElement>) => {
    const pasted = getImageFromClipboard(event)
    if (pasted) {
      event.preventDefault()
      void readReceipt(pasted)
    }
  }

  return (
    <div className="space-y-4" onPaste={onPaste}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 flex items-center justify-between text-[13px] font-semibold text-[#0D261F]" htmlFor="expected-amount">
            <span>Expected amount</span>
            <span className="font-mono text-[11px] font-normal text-[#768781]">Optional</span>
          </label>
          <div className="flex h-[52px] items-center gap-2 rounded-[12px] border border-[#E4E6E1] bg-[#FAF9F6] px-4 focus-within:border-[#0F766E] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#E6F4F1]">
            <Banknote size={17} className="shrink-0 text-[#0F766E]" />
            <span className="font-mono font-semibold text-[#0D261F]">₦</span>
            <input
              id="expected-amount"
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value.replace(/[^\d.]/g, ''))}
              placeholder="0.00"
              className="w-full min-w-0 border-0 bg-transparent font-mono text-[14.5px] text-[#0D261F] outline-none placeholder:text-[#768781]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 flex items-center justify-between text-[13px] font-semibold text-[#0D261F]" htmlFor="receipt-image">
            <span>Receipt image</span>
            <span className="font-mono text-[11px] font-normal text-[#768781]">Drop or Ctrl+V</span>
          </label>
          <button
            type="button"
            className={`flex h-[52px] w-full items-center gap-3 rounded-[12px] border border-dashed px-3.5 text-left transition ${
              dragging
                ? 'border-[#0F766E] bg-[#E6F4F1]'
                : receiptFile
                  ? 'border-[#0F766E] bg-[#F1F8F6]'
                  : 'border-[#CBE3DD] bg-[#FAF9F6] hover:border-[#0F766E]'
            }`}
            onClick={() => imageRef.current?.click()}
            onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              void readReceipt(event.dataTransfer.files?.[0])
            }}
            aria-label="Upload receipt image"
          >
            {receiptPreview ? (
              <img src={receiptPreview} alt="Receipt preview" className="h-9 w-9 shrink-0 rounded-[8px] object-cover" />
            ) : (
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[9px] bg-[#E6F4F1] text-[#0F766E]">
                {ocrLoading ? <LoaderCircle className="spin" size={16} /> : <Upload size={16} />}
              </span>
            )}
            <span className="min-w-0 flex-1">
              <strong className="block truncate text-[13px] font-semibold text-[#0D261F]">
                {receiptFile ? receiptFile.name : 'Upload or drop receipt'}
              </strong>
              <small className="block text-[11px] text-[#475953]">
                {receiptFile ? 'Tap to replace' : 'PNG, JPG, or WEBP'}
              </small>
            </span>
            {receiptFile && <Check size={15} className="shrink-0 text-[#0F766E]" />}
          </button>
          <input id="receipt-image" ref={imageRef} hidden type="file" accept="image/*" onChange={(event) => void readReceipt(event.target.files?.[0])} />
        </div>
      </div>

      {ocrStatus && (
        <div
          className={`flex items-center gap-2 rounded-[10px] px-3.5 py-2.5 text-[13px] ${
            !ocrLoading && value ? 'bg-[#E6F6EE] text-[#146C43]' : 'bg-[#F6F5F1] text-[#475953]'
          }`}
        >
          {ocrLoading ? <LoaderCircle className="spin shrink-0 text-[#0F766E]" size={15} /> : <ReceiptText className="shrink-0" size={15} />}
          <span>{ocrStatus}</span>
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-[13px] font-semibold text-[#0D261F]" htmlFor="text-Payment evidence">
          Payment alert or message
        </label>
        <TextArea
          value={value}
          setValue={setValue}
          label="Payment evidence"
          placeholder="Paste the payment alert, receipt text, or buyer's message…"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => { setValue(PAYMENT_EXAMPLE); setAmount('50000') }}
          className="inline-flex items-center gap-1.5 rounded-[9px] border border-[#CBE3DD] bg-[#E6F4F1] px-3 py-1.5 text-[12.5px] font-medium text-[#0F766E] transition hover:bg-[#D5ECE6]"
        >
          <Sparkles size={13} /> Load fake payment example
        </button>
        <span className="inline-flex items-center gap-1.5 text-[12px] text-[#475953]">
          <ShieldCheck size={13} className="text-[#0F766E]" /> Always confirm inside your own bank app
        </span>
      </div>

      <div className="pt-1">
        <PrimaryActionButton
          disabled={!value.trim() || loading || ocrLoading}
          onClick={() => onResult({ analysis: analysePayment(value, amount ? Number(amount) : undefined), mode: 'payment', sourceName: receiptFile?.name })}
        >
          {loading ? <LoaderCircle className="spin" size={16} /> : <WalletCards size={16} />}
          Verify payment evidence
          <ArrowRight size={16} />
        </PrimaryActionButton>
      </div>
    </div>
  )
}

export function GuardList({ onSelect }: { onSelect: (guard: GuardKind) => void }) {
  return (
    <section aria-label="Choose a protection tool" className="space-y-4">
      <div>
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#0F766E]">Protection Guards</span>
        <h2 className="mt-1 text-[22px] font-semibold text-[#0D261F]">What do you want to verify?</h2>
        <p className="mt-1 text-[14px] text-[#475953]">Choose a guard to inspect evidence locally.</p>
      </div>
      <div className="space-y-2.5">
        {GUARDS.map((guard) => (
          <button
            key={guard.id}
            type="button"
            onClick={() => onSelect(guard.id)}
            className="flex w-full items-center gap-3.5 rounded-[16px] border border-[#E4E6E1] bg-white p-4 text-left transition hover:border-[#0F766E]"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[12px] bg-[#E6F4F1] text-[#0F766E]">
              <guard.icon size={19} />
            </span>
            <span className="min-w-0 flex-1">
              <strong className="block text-[15px] font-semibold text-[#0D261F]">{guard.label}</strong>
              <small className="block text-[13px] text-[#475953]">{guard.hint}</small>
            </span>
            <ChevronRight size={17} className="shrink-0 text-[#768781]" />
          </button>
        ))}
      </div>
    </section>
  )
}

export function GuardWorkspace({
  onResult,
  initialMode = 'message',
  initialText = '',
  showTabs = false,
  mobile = false,
}: {
  onResult: (result: PresentedResult) => void
  initialMode?: GuardKind
  initialText?: string
  showTabs?: boolean
  mobile?: boolean
}) {
  const [mode, setMode] = useState<GuardKind>(initialMode)
  const [loading, setLoading] = useState(false)
  const active = GUARDS.find((guard) => guard.id === mode) ?? GUARDS[0]!

  const deliver = (result: PresentedResult) => {
    setLoading(true)
    window.setTimeout(() => {
      onResult(result)
      setLoading(false)
      document.querySelector('#result')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 220)
  }

  return (
    <section
      id="check"
      className={mobile ? 'rounded-[20px] border border-[#E4E6E1] bg-white p-4' : 'rounded-[20px] border border-[#E4E6E1] bg-white p-5 sm:p-7'}
      aria-label="SabiSafe protection tools"
    >
      {showTabs && (
        <div className="mb-6 flex flex-wrap gap-2 border-b border-[#EFECE4] pb-4" role="tablist" aria-label="Protection tools">
          {GUARDS.map((guard) => (
            <button
              key={guard.id}
              type="button"
              role="tab"
              aria-selected={mode === guard.id}
              onClick={() => setMode(guard.id)}
              className={`inline-flex items-center gap-2 rounded-[10px] px-3.5 py-2 text-[13.5px] font-medium transition ${
                mode === guard.id
                  ? 'bg-[#0D261F] text-white'
                  : 'bg-[#F6F5F1] text-[#475953] hover:bg-[#E6F4F1] hover:text-[#0D261F]'
              }`}
            >
              <guard.icon size={15} />
              <span>{guard.shortLabel}</span>
            </button>
          ))}
        </div>
      )}

      <div className={mobile ? 'mb-4 flex items-start gap-3' : 'mb-6 flex items-start gap-3.5'}>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-[#E6F4F1] text-[#0F766E]">
          <active.icon size={19} />
        </span>
        <div>
          {!mobile && <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#0F766E]">{active.label}</span>}
          <h2 className={mobile ? 'text-[18px] font-semibold leading-tight text-[#0D261F]' : 'mt-0.5 text-[21px] font-semibold leading-tight text-[#0D261F]'}>{active.title}</h2>
          <p className="mt-1 text-[13px] text-[#475953]">{active.hint}</p>
        </div>
      </div>

      {mode === 'message' && <MessagePanel loading={loading} initialText={initialText} onResult={deliver} />}
      {mode === 'screenshot' && <ScreenshotPanel loading={loading} onResult={deliver} />}
      {mode === 'link' && <LinkPanel loading={loading} initialText={initialText} onResult={deliver} />}
      {mode === 'call' && <CallPanel loading={loading} onResult={deliver} />}
      {mode === 'payment' && <PaymentPanel loading={loading} onResult={deliver} />}
    </section>
  )
}
