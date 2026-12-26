import { useState } from 'react'
import { History, ShieldCheck, Trash2 } from 'lucide-react'
import type { RiskLevel } from '../security/types'
import type { SavedCheck } from '../features/history'

function statusBadgeClass(level: RiskLevel): string {
  if (level === 'High risk') return 'bg-[#FDECEC] text-[#B92B2B]'
  if (level === 'Medium risk') return 'bg-[#FEF3DC] text-[#9A5B06]'
  return 'bg-[#E6F6EE] text-[#146C43]'
}

export function HistorySection({
  enabled,
  onToggleEnabled,
  history,
  accountBacked = false,
  onOpenItem,
  onDeleteItem,
  onClear,
}: {
  enabled: boolean
  onToggleEnabled: () => void
  history: SavedCheck[]
  accountBacked?: boolean
  onOpenItem?: (item: SavedCheck) => void
  onDeleteItem?: (id: string) => void
  onClear: () => void
}) {
  const [riskFilter, setRiskFilter] = useState<'all' | RiskLevel>('all')

  const filtered = riskFilter === 'all'
    ? history
    : history.filter((item) => item.level === riskFilter)

  return (
    <section id="history" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-[#CBE3DD] bg-[#E6F4F1]/70 px-5 py-4">
        <div className="flex items-center gap-3.5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-[#0F766E] text-white">
            <ShieldCheck size={18} />
          </span>
          <div>
            <strong className="block text-[14.5px] font-semibold text-[#0D261F]">
              {enabled
                ? accountBacked ? 'Account history sync is active' : 'Saving recent checks on this device'
                : 'History is turned off'}
            </strong>
            <p className="mt-0.5 text-[13px] text-[#475953]">
              {accountBacked
                ? 'Your completed checks stay synced across signed-in devices.'
                : 'Off by default for privacy. Turn it on only on your private device.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={onToggleEnabled}
          className={`rounded-[10px] px-4 py-2 text-[13px] font-medium transition ${
            enabled
              ? 'border border-[#CBE3DD] bg-white text-[#0D261F] hover:bg-[#F6F5F1]'
              : 'bg-[#0F766E] text-white hover:bg-[#0B5E58]'
          }`}
        >
          {enabled ? 'Pause history' : 'Enable history'}
        </button>
      </div>

      {!enabled ? (
        <div className="flex flex-col items-center justify-center rounded-[18px] border border-[#E4E6E1] bg-white px-6 py-12 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-[12px] bg-[#E6F4F1] text-[#0F766E]">
            <History size={22} />
          </span>
          <h3 className="mt-3 text-[17px] font-semibold text-[#0D261F]">Nothing is stored</h3>
          <p className="mt-1 max-w-[360px] text-[13.5px] text-[#475953]">
            Your checks disappear when you refresh unless you turn on history above.
          </p>
        </div>
      ) : history.length ? (
        <div className="space-y-4">
          {history.length > 2 && (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter checks by risk">
              {(['all', 'High risk', 'Medium risk', 'Low risk'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setRiskFilter(level)}
                  className={`rounded-[9px] px-3 py-1.5 text-[12.5px] font-medium transition ${
                    riskFilter === level
                      ? 'bg-[#0D261F] text-white'
                      : 'border border-[#E4E6E1] bg-white text-[#475953] hover:border-[#0F766E] hover:text-[#0D261F]'
                  }`}
                >
                  {level === 'all' ? `All (${history.length})` : level}
                </button>
              ))}
            </div>
          )}

          <div className="overflow-hidden rounded-[18px] border border-[#E4E6E1] bg-white">
            <div className="hidden grid-cols-[1.3fr_0.75fr_0.6fr_0.85fr_0.8fr] items-center gap-3 border-b border-[#EFECE4] bg-[#FAF9F6] px-6 py-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[#768781] sm:grid">
              <span>Check &amp; Category</span>
              <span>Date</span>
              <span>Score</span>
              <span>Status</span>
              <span className="text-right">Details</span>
            </div>

            {filtered.length ? (
              <div className="divide-y divide-[#EFECE4]">
                {filtered.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 px-5 py-4 transition hover:bg-[#FAF9F6] sm:grid sm:grid-cols-[1.3fr_0.75fr_0.6fr_0.85fr_0.8fr] sm:items-center sm:px-6"
                  >
                    <div className="min-w-0">
                      <strong className="block truncate text-[14.5px] font-semibold text-[#0D261F]">{item.scamType}</strong>
                      <p className="mt-0.5 truncate text-[12px] text-[#475953]">
                        <span className="capitalize">{item.mode}</span> · {item.preview}{!item.analysis && " · Full report unavailable"}
                      </p>
                    </div>

                    <div className="font-mono text-[12px] text-[#475953]">
                      {new Date(item.analysedAt).toLocaleDateString('en-NG', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </div>

                    <div className="font-mono text-[13.5px] font-semibold text-[#0D261F]">
                      {item.score}/100
                    </div>

                    <div>
                      <span className={`inline-flex rounded-[8px] px-2.5 py-0.5 text-[11.5px] font-semibold ${statusBadgeClass(item.level)}`}>
                        {item.level}
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      {onOpenItem && item.analysis && (
                        <button
                          type="button"
                          onClick={() => onOpenItem(item)}
                          className="rounded-[8px] bg-[#E6F4F1] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#0F766E] transition hover:bg-[#D5ECE6]"
                        >
                          View
                        </button>
                      )}
                      {onDeleteItem && (
                        <button
                          type="button"
                          aria-label={`Delete ${item.scamType} check`}
                          onClick={() => onDeleteItem(item.id)}
                          className="grid h-8 w-8 place-items-center rounded-[8px] text-[#768781] transition hover:bg-[#FDECEC] hover:text-[#B92B2B]"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-6 py-10 text-center text-[14px] text-[#475953]">
                No {riskFilter.toLowerCase()} checks match this filter.
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE4] bg-[#FAF9F6] px-6 py-3.5 font-mono text-[11.5px] text-[#475953]">
              <span>
                Showing <b className="text-[#0D261F]">{filtered.length}</b> of <b className="text-[#0D261F]">{history.length}</b> checks
              </span>
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 font-sans text-[12px] font-medium text-[#B92B2B] transition hover:bg-[#FDECEC]"
              >
                <Trash2 size={13} /> Clear {accountBacked ? 'account' : 'local'} history
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-[18px] border border-[#E4E6E1] bg-white px-6 py-12 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-[12px] bg-[#E6F4F1] text-[#0F766E]">
            <History size={22} />
          </span>
          <h3 className="mt-3 text-[17px] font-semibold text-[#0D261F]">History is ready</h3>
          <p className="mt-1 max-w-[360px] text-[13.5px] text-[#475953]">
            Your next completed check will appear here{accountBacked ? ' and sync to your account.' : ' on this device.'}
          </p>
        </div>
      )}
    </section>
  )
}
