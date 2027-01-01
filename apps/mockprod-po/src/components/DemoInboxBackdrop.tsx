/** Decorative mail frame behind demo UI. Kept high on the layout so it never covers actions. */
export function DemoInboxBackdrop() {
  return (
    <div
      aria-hidden
      className="demo-backdrop pointer-events-none absolute inset-x-0 top-0 z-0 h-[min(42vh,380px)] overflow-hidden opacity-[0.32]"
    >
      <div className="absolute left-[4%] top-6 w-[min(480px,36vw)] -rotate-2 scale-[0.9] rounded-xl border border-[var(--color-line)] bg-[#e8e6e1] shadow-md">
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
      <div className="absolute right-[6%] top-10 w-[min(360px,30vw)] rotate-1 scale-[0.88] rounded-xl border border-[var(--color-line)] bg-[#ebe9e4] shadow-sm">
        <div className="border-b border-[var(--color-line)] px-3 py-2 font-mono-ui text-[10px] text-[var(--color-muted)]">
          New message (background)
        </div>
        <p className="px-3 py-2 text-xs text-[var(--color-muted)]">
          Subject: PO 7721 — attached PDF
        </p>
      </div>
    </div>
  );
}