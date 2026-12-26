export type RunLogEntry = {
  id: string
  at: string
  runId: string
  message: string
}

export function RunLogPanel({ entries }: { entries: RunLogEntry[] }) {
  return (
    <div className="border-t border-line bg-[color-mix(in_srgb,var(--color-ink)_3%,var(--color-surface))]">
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2">
        <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Run log</h3>
        <span className="font-mono text-[10px] tabular-nums text-muted">{entries.length} events</span>
      </div>
      <ol className="max-h-48 overflow-y-auto px-4 py-3 font-mono text-[11px] leading-relaxed" aria-live="polite">
        {entries.length === 0 ? (
          <li className="text-muted">Waiting for activity…</li>
        ) : (
          entries.map((entry) => (
            <li key={entry.id} className="border-b border-line/60 py-1.5 last:border-b-0">
              <span className="tabular-nums text-muted">{entry.at}</span>
              <span className="mx-2 text-muted">·</span>
              <span className="text-muted">{entry.runId}</span>
              <span className="mx-2 text-muted">·</span>
              <span className="text-ink">{entry.message}</span>
            </li>
          ))
        )}
      </ol>
    </div>
  )
}