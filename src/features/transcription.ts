export interface TranscriptChunk {
  text: string
  timestamp: [number, number]
}

export interface TranscriptResult {
  text: string
  chunks: TranscriptChunk[]
  device: 'webgpu' | 'wasm'
}

export interface TranscriptionProgress {
  status: string
  progress?: number
  file?: string
}

type ProgressHandler = (progress: TranscriptionProgress) => void

interface WhisperOutput {
  text: string
  chunks?: TranscriptChunk[]
}

interface WhisperPipeline {
  (audio: string, options: { return_timestamps: boolean; chunk_length_s: number; stride_length_s: number }): Promise<WhisperOutput | WhisperOutput[]>
}

let cachedTranscriber: Promise<{ pipeline: WhisperPipeline; device: 'webgpu' | 'wasm' }> | null = null

async function hasUsableWebGpu(): Promise<boolean> {
  try {
    const nav = navigator as Navigator & { gpu?: { requestAdapter?: () => Promise<unknown> } }
    if (!nav.gpu?.requestAdapter) return false
    const adapter = await nav.gpu.requestAdapter()
    return Boolean(adapter)
  } catch {
    return false
  }
}

async function createWhisperPipeline(
  device: 'webgpu' | 'wasm',
  onProgress: ProgressHandler,
): Promise<{ pipeline: WhisperPipeline; device: 'webgpu' | 'wasm' }> {
  const { pipeline } = await import('@huggingface/transformers')
  const whisper = await pipeline('automatic-speech-recognition', 'onnx-community/whisper-tiny.en', {
    device,
    dtype: device === 'webgpu' ? 'q4' : 'q8',
    progress_callback: (event: unknown) => onProgress(event as TranscriptionProgress),
  })
  return { pipeline: whisper as unknown as WhisperPipeline, device }
}

async function getTranscriber(onProgress: ProgressHandler) {
  if (!cachedTranscriber) {
    cachedTranscriber = (async () => {
      const preferred: 'webgpu' | 'wasm' = (await hasUsableWebGpu()) ? 'webgpu' : 'wasm'
      try {
        return await createWhisperPipeline(preferred, onProgress)
      } catch (err) {
        if (preferred === 'webgpu') {
          onProgress({ status: 'switching_to_wasm' })
          return await createWhisperPipeline('wasm', onProgress)
        }
        throw err
      }
    })().catch((err) => {
      cachedTranscriber = null
      throw err
    })
  }
  return cachedTranscriber
}

export async function transcribeAudio(file: File, onProgress: ProgressHandler): Promise<TranscriptResult> {
  const { pipeline, device } = await getTranscriber(onProgress)
  const audioUrl = URL.createObjectURL(file)
  try {
    onProgress({ status: 'transcribing' })
    const raw = await pipeline(audioUrl, { return_timestamps: true, chunk_length_s: 30, stride_length_s: 5 })
    const output = Array.isArray(raw) ? raw[0] : raw
    return { text: output?.text.trim() ?? '', chunks: output?.chunks ?? [], device }
  } finally {
    URL.revokeObjectURL(audioUrl)
  }
}
