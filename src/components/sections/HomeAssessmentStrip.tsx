import { Link } from 'react-router-dom'
import { homeAssessment } from '../../config/site'

export function HomeAssessmentStrip() {
  const { contrastLine, deliverables, linkHref, linkLabel } = homeAssessment

  return (
    <section
      className="border-y border-line bg-paper/50 py-12 md:py-14"
      aria-labelledby="home-assessment-heading"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">How assessment works</p>
      <h2 id="home-assessment-heading" className="sr-only">
        Staff assessment deliverables
      </h2>
      <ol className="mt-6 grid gap-6 md:grid-cols-3 md:gap-8">
        {deliverables.map((title, index) => (
          <li key={title} className="flex flex-col gap-2 border-l-2 border-ink pl-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              Part {index + 1}
            </span>
            <p className="font-body text-base font-semibold leading-snug md:text-lg">{title}</p>
          </li>
        ))}
      </ol>
      <p className="mt-8 max-w-2xl text-sm text-muted md:text-base">{contrastLine}</p>
      <Link
        to={linkHref}
        className="mt-6 inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
      >
        {linkLabel}
      </Link>
    </section>
  )
}