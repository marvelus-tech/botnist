/** Compact faux PO document for step 1 (SVG + text, no external asset). */

export function MockPoPreview() {
  return (
    <div
      className="border border-line bg-paper p-4 font-mono text-[10px] leading-relaxed text-ink shadow-sm sm:p-6 sm:text-xs"
      role="img"
      aria-label="Sample purchase order document from Sample Customer A, purchase order number ten thousand four eighty two"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line pb-3">
        <div>
          <p className="text-[9px] uppercase tracking-widest text-muted sm:text-[10px]">Purchase order</p>
          <p className="mt-1 font-display text-lg sm:text-xl">Sample Customer A</p>
        </div>
        <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden className="shrink-0 text-muted">
          <rect x="4" y="8" width="40" height="32" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 18h24M12 24h18M12 30h22" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1">
        <dt className="text-muted">PO #</dt>
        <dd>PO-10482</dd>
        <dt className="text-muted">Date</dt>
        <dd>Nov 14, 2025</dd>
      </dl>
      <p className="mt-3 text-muted">Ship to</p>
      <p className="whitespace-pre-line">
        Sample Customer A, Receiving{'\n'}
        4800 Industrial Pkwy, Ste 12{'\n'}
        Columbus, OH 43228
      </p>
      <table className="mt-4 w-full border-collapse text-left">
        <caption className="sr-only">Line items on sample purchase order</caption>
        <thead>
          <tr className="border-b border-line text-muted">
            <th className="py-1 pr-2 font-normal">Part</th>
            <th className="py-1 pr-2 font-normal">Qty</th>
            <th className="py-1 font-normal">Price</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="py-1 pr-2">BRG-2204</td>
            <td className="py-1 pr-2">24</td>
            <td className="py-1">$18.40</td>
          </tr>
          <tr>
            <td className="py-1 pr-2">GSK-8810</td>
            <td className="py-1 pr-2">6</td>
            <td className="py-1">$42.00</td>
          </tr>
          <tr>
            <td className="py-1 pr-2">FLT-3301</td>
            <td className="py-1 pr-2">12</td>
            <td className="py-1">$9.75</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-3 border-t border-line pt-2 text-[9px] text-muted sm:text-[10px]">
        Mock document for illustration only
      </p>
    </div>
  )
}