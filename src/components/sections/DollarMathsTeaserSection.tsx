import { Link } from 'react-router-dom'
import { dollarMaths } from '../../config/site'

export function DollarMathsTeaserSection() {
  const { example } = dollarMaths

  return (
    <section id="maths" className="scroll-mt-28 py-16 md:py-20" aria-labelledby="maths-heading">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{dollarMaths.eyebrow}</p>
      <h2 id="maths-heading" className="font-display mt-2 max-w-2xl text-4xl text-balance">
        {dollarMaths.headline}
      </h2>
      <p className="mt-4 max-w-xl text-muted">{dollarMaths.formula}</p>
      <div className="mt-8 max-w-xl border border-line p-6">
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted">{example.label}</p>
        <p className="mt-3 font-body text-lg">
          {example.timesPerWeek}× per week · {example.minutes} min · about {example.annualHours} / year
        </p>
        <p className="mt-2 text-sm text-muted">{example.note}</p>
      </div>
      <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted">{dollarMaths.honesty}</p>
      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          to="/assessment"
          className="pixel-border inline-flex min-h-11 items-center bg-ink px-5 py-3 font-mono text-xs uppercase tracking-widest text-paper"
        >
          Read assessment
        </Link>
        <Link
          to="/report/sample"
          className="font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
        >
          Sample report
        </Link>
        <Link
          to="/order-entry/hours-calculator"
          className="font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
        >
          Hours calculator
        </Link>
        <Link
          to="/back-office-audit"
          className="font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
        >
          Back-Office Audit
        </Link>
      </div>
    </section>
  )
}