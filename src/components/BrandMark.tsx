export function BrandMark({
  inverted = false,
  compact = false,
}: {
  inverted?: boolean
  compact?: boolean
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${inverted ? 'text-white' : 'text-[#102A21]'}`}>
      <span
        className={`grid shrink-0 place-items-center rounded-[10px] ${
          compact ? 'h-8 w-8' : 'h-9 w-9'
        } ${inverted ? 'bg-white/10 ring-1 ring-white/15' : 'bg-[#102A21]'}`}
        aria-hidden="true"
      >
        <svg width={compact ? 20 : 22} height={compact ? 20 : 22} viewBox="0 0 64 64" fill="none">
          <path
            d="M46 17.5L32 11L15 18.5V34L17.8 37.6"
            stroke="#5EEAD4"
            strokeWidth="7.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M25.5 45L32 52L49 34V26.5"
            stroke={inverted ? '#D6AD58' : '#FFFFFF'}
            strokeWidth="7.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-semibold tracking-[-0.03em] ${compact ? 'text-[16px]' : 'text-[17px]'}`}>SabiSafe</span>
        {!compact && (
          <span className={`mt-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] ${inverted ? 'text-white/55' : 'text-[#59776A]'}`}>
            Verify first
          </span>
        )}
      </span>
    </span>
  )
}
