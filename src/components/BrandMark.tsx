export function BrandMark({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${inverted ? 'text-white' : 'text-[#0D261F]'}`}>
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-[10px] ${
          inverted ? 'bg-[#12352B]' : 'bg-[#0D261F]'
        }`}
        aria-hidden="true"
      >
        <svg width="24" height="24" viewBox="0 0 64 64" fill="none">
          <path
            d="M46 17.5L32 11L15 18.5V34L17.8 37.6"
            stroke="#5EEAD4"
            strokeWidth="7.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M25.5 45L32 52L49 34V26.5"
            stroke="#FFFFFF"
            strokeWidth="7.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[16px] font-bold tracking-[-0.02em]">SabiSafe</span>
        <span className={`mt-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] ${inverted ? 'text-[#8FD9CA]' : 'text-[#475953]'}`}>
          Verify first
        </span>
      </span>
    </span>
  )
}
