import { site } from '../../config/site'

export function MetaStrip() {
  const rows = [
    { label: 'What', value: site.metaWhat },
    { label: 'Who', value: site.metaWho },
    { label: 'Date', value: site.metaDate },
  ]

  return (
    <dl className="grid gap-6 border-y border-line py-6 sm:grid-cols-3">
      {rows.map((row) => (
        <div key={row.label}>
          <dt className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
            {row.label}
          </dt>
          <dd className="mt-2 font-body text-sm leading-snug text-ink">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}