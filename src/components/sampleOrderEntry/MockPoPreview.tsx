/** Compact faux PO document for step 1 (SVG + text, no external asset). */

export function MockPoPreview() {
  return (
    <div className="flex justify-center py-1 sm:justify-start sm:py-2">
      <div
        className="relative w-[min(100%,17.5rem)] max-w-full sm:w-full sm:max-w-md motion-safe:-rotate-[0.75deg] motion-safe:sm:-rotate-[1.25deg]"
        style={{ perspective: '1200px' }}
      >
        <div
          className="pointer-events-none absolute -inset-3 -z-10 rounded-sm bg-ink/[0.06] blur-md motion-reduce:blur-sm sm:-inset-4"
          aria-hidden
        />
        <div
          className="border border-[color-mix(in_srgb,var(--color-ink)_12%,transparent)] bg-[#fdfcfa] p-3 font-mono text-[9px] leading-relaxed text-ink shadow-[0_1px_1px_rgba(10,10,10,0.04),0_6px_18px_-4px_rgba(10,10,10,0.12),0_18px_48px_-12px_rgba(10,10,10,0.08)] sm:p-6 sm:text-xs"
          role="img"
          aria-label="Sample purchase order document from Sample Customer A, purchase order number ten thousand four eighty two"
        >
          <div className="flex items-start justify-between gap-3 border-b border-line pb-2 sm:gap-4 sm:pb-3">
            <div>
              <p className="text-[8px] uppercase tracking-widest text-muted sm:text-[10px]">Purchase order</p>
              <p className="mt-0.5 font-display text-base sm:mt-1 sm:text-xl">Sample Customer A</p>
            </div>
            <svg width="40" height="40" viewBox="0 0 48 48" aria-hidden className="shrink-0 text-muted sm:h-12 sm:w-12">
              <rect x="4" y="8" width="40" height="32" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M12 18h24M12 24h18M12 30h22" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-0.5 sm:mt-3 sm:gap-x-4 sm:gap-y-1">
            <dt className="text-muted">PO #</dt>
            <dd>PO-10482</dd>
            <dt className="text-muted">Date</dt>
            <dd>Nov 14, 2025</dd>
          </dl>
          <p className="mt-2 text-muted sm:mt-3">Ship to</p>
          <p className="whitespace-pre-line text-[9px] sm:text-xs">
            Sample Customer A, Receiving{'\n'}
            4800 Industrial Pkwy, Ste 12{'\n'}
            Columbus, OH 43228
          </p>
          <table className="mt-3 w-full border-collapse text-left sm:mt-4">
            <caption className="sr-only">Line items on sample purchase order</caption>
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-0.5 pr-2 font-normal sm:py-1">Part</th>
                <th className="py-0.5 pr-2 font-normal sm:py-1">Qty</th>
                <th className="py-0.5 font-normal sm:py-1">Price</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="py-0.5 pr-2 sm:py-1">BRG-2204</td>
                <td className="py-0.5 pr-2 sm:py-1">24</td>
                <td className="py-0.5 sm:py-1">$18.40</td>
              </tr>
              <tr>
                <td className="py-0.5 pr-2 sm:py-1">GSK-8810</td>
                <td className="py-0.5 pr-2 sm:py-1">6</td>
                <td className="py-0.5 sm:py-1">$42.00</td>
              </tr>
              <tr>
                <td className="py-0.5 pr-2 sm:py-1">FLT-3301</td>
                <td className="py-0.5 pr-2 sm:py-1">12</td>
                <td className="py-0.5 sm:py-1">$9.75</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-2 border-t border-line pt-1.5 text-[8px] text-muted sm:mt-3 sm:pt-2 sm:text-[10px]">
            Mock document for illustration only
          </p>
        </div>
      </div>
    </div>
  )
}