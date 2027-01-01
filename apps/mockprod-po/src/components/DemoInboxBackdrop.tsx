/** Decorative mail client frame pushed into the background behind demo UI. */
export function DemoInboxBackdrop() {
  return (
    <div
      aria-hidden
      className="demo-backdrop pointer-events-none absolute inset-0 overflow-hidden opacity-[0.38]"
    >
      <div className="absolute left-[6%] top-10 w-[min(520px,40vw)] -rotate-2 scale-[0.92] rounded-xl border border-[var(--color-line)] bg-[#e8e6e1] shadow-lg blur-[0.4px]">
        <div className="flex items-center gap-2 border-b border-[var(--color-line)] bg-[#dedbd4] px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-[#c4c0b8]" />
          <span className="h-2 w-2 rounded-full bg-[#c4c0b8]" />
          <span className="h-2 w-2 rounded-full bg-[#c4c0b8]" />
          <span className="ml-2 font-mono-ui text-[10px] text-[var(--color-muted)]">
            Inbox — orders@mockprod.example
          </span>
        </div>
        <ul className="space-y-1 p-3 font-mono-ui text-[11px] text-[var(--color-muted)]">
          <li className="rounded-md bg-white/60 px-2 py-1.5">PO attached — Midwest Fabrication</li>
          <li className="px-2 py-1">Re: Quote request #884</li>
          <li className="px-2 py-1">Shipping confirmation — HLI</li>
          <li className="px-2 py-1">Internal: weekly production</li>
        </ul>
      </div>
      <div className="absolute bottom-8 right-[8%] w-[min(440px,36vw)] rotate-1 scale-[0.9] rounded-xl border border-[var(--color-line)] bg-[#ebe9e4] shadow-md blur-[0.3px]">
        <div className="border-b border-[var(--color-line)] px-4 py-2 font-mono-ui text-[10px] text-[var(--color-muted)]">
          New message
        </div>
        <div className="space-y-2 px-4 py-3 text-sm text-[var(--color-muted)]">
          <p>
            <span className="text-[var(--color-ink)]">Subject:</span> PO 7721
          </p>
          <p className="line-clamp-3 text-xs">
            Chris, please find our purchase order attached for steel carts and shelving. Ship
            to Gary receiving dock B.
          </p>
        </div>
      </div>
    </div>
  );
}