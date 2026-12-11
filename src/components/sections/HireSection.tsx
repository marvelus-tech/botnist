import { Link } from 'react-router-dom'
import { services } from '../../config/site'

function ServiceLink({ href, label }: { href: string; label: string }) {
  if (href.startsWith('http')) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-flex min-h-11 items-center font-mono text-[11px] uppercase tracking-widest underline decoration-1 underline-offset-4"
      >
        {label}
      </a>
    )
  }
  return (
    <Link
      to={href}
      className="mt-4 inline-flex min-h-11 items-center font-mono text-[11px] uppercase tracking-widest underline decoration-1 underline-offset-4"
    >
      {label}
    </Link>
  )
}

export function HireSection() {
  const secondary = services.secondaryCta

  return (
    <section id="hire" className="scroll-mt-28 py-16 md:py-20" aria-labelledby="hire-heading">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Services</p>
      <h2 id="hire-heading" className="font-display mt-2 max-w-2xl text-4xl text-balance">
        {services.headline}
      </h2>
      <p className="mt-4 max-w-xl text-muted">{services.subline}</p>
      <ul className="mt-10 grid gap-6 md:grid-cols-2" role="list">
        {services.offerings.map((offering) => (
          <li key={offering.id} role="listitem">
            <article className="flex h-full flex-col border border-line p-6">
              <h3 className="font-body text-lg font-semibold text-balance">{offering.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{offering.summary}</p>
              {offering.cta ? <ServiceLink href={offering.cta.href} label={offering.cta.label} /> : null}
            </article>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link
          to={services.primaryCta.href}
          className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper"
        >
          {services.primaryCta.label}
        </Link>
        {secondary ? (
          secondary.href.startsWith('http') ? (
            <a
              href={secondary.href}
              target="_blank"
              rel="noreferrer"
              className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
            >
              {secondary.label}
            </a>
          ) : (
            <Link
              to={secondary.href}
              className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink"
            >
              {secondary.label}
            </Link>
          )
        ) : null}
      </div>
    </section>
  )
}