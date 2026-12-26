export type LinkInspectionStatus = 'clear' | 'threat' | 'unreachable' | 'unavailable' | 'error'

export interface LiveLinkInspection {
  status: LinkInspectionStatus
  reachable: boolean
  finalUrl?: string
  httpStatus?: number
  pageTitle?: string
  description?: string
  redirectCount?: number
  usesHttps?: boolean
  threatTypes: string[]
  reputationChecked: boolean
  checkedAt: string
  message?: string
}

export async function inspectLinkOnline(url: string): Promise<LiveLinkInspection> {
  try {
    const response = await fetch('/api/inspect-link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    })

    const data = (await response.json()) as LiveLinkInspection & { error?: string }
    if (!response.ok) {
      throw new Error(data.error || `Inspection service returned HTTP ${response.status}.`)
    }
    return data
  } catch (cause) {
    return {
      status: 'error',
      reachable: false,
      threatTypes: [],
      reputationChecked: false,
      checkedAt: new Date().toISOString(),
      message: cause instanceof Error ? cause.message : 'The online inspection could not be completed.',
    }
  }
}
