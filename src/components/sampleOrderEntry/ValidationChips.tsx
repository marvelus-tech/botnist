import type { ValidationCheck } from './validation'

const statusStyles: Record<ValidationCheck['status'], string> = {
  pass: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  warn: 'border-amber-200 bg-amber-50 text-amber-950',
  block: 'border-red-200 bg-red-50 text-red-950',
}

const statusIcon: Record<ValidationCheck['status'], string> = {
  pass: '✓',
  warn: '!',
  block: '✕',
}

export function ValidationChips({ checks }: { checks: ValidationCheck[] }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Pre-post checks">
      {checks.map((check) => (
        <li key={check.id}>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide ${statusStyles[check.status]}`}
            title={check.detail}
          >
            <span aria-hidden className="text-[11px]">
              {statusIcon[check.status]}
            </span>
            {check.label}
          </span>
        </li>
      ))}
    </ul>
  )
}