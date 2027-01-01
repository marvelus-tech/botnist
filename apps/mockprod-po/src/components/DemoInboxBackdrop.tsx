/** Decorative mail frame behind demo UI — kept shallow and off the review column. */
export function DemoInboxBackdrop() {
  return (
    <div
      aria-hidden
      className="demo-backdrop pointer-events-none absolute inset-x-0 top-0 z-0 h-[min(32vh,280px)] overflow-hidden opacity-[0.22]"
    >
      <div className="absolute -left-2 top-16 w-[min(380px,32vw)] -rotate-2 scale-[0.85] rounded-xl border border-[var(--color-line)] bg-[#e8e6e1] shadow-md">
        <div className="flex items-center gap-2 border-b border-[var(--color-line)] bg-[#dedbd4] px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-[#c4c0b8]" />
          <span className="h-2 w-2 rounded-full bg-[#c4c0b8]" />
          <span className="h-2 w-2 rounded-full bg-[#c4c0b8]" />
          <span className="ml-2 font-mono-ui text-[10px] text-[var(--color-muted)]">
            Inbox — orders@mockprod.example
          </span>
        </div>
        <ul className="space-y-1 p-3 font-mono-ui text-[11px] text-[var(--color-muted)]">
          <li className="rounded-md bg-white/70 px-2 py-1.5">
            PO attached — Midwest Fabrication
          </li>
          <li className="px-2 py-1">Re: Quote request #884</li>
          <li className="px-2 py-1">Shipping confirmation — HLI</li>
        </ul>
      </div>
    </div>
  );
}