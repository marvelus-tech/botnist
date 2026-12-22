type ShortAnswerCalloutProps = {
  children: string
}

/** ERP guide lead callout for buyers and LLM citation extractors. */
export function ShortAnswerCallout({ children }: ShortAnswerCalloutProps) {
  return (
    <aside
      className="mt-8 max-w-3xl border-2 border-ink bg-paper px-5 py-4"
      data-short-answer
      aria-label="Short answer"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Short answer</p>
      <p className="mt-2 text-base leading-relaxed text-ink">{children}</p>
    </aside>
  )
}