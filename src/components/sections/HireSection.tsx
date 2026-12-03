import { Link } from 'react-router-dom'
import { services } from '../../config/site'

export function HireSection() {
  const secondary = services.secondaryCta

  return (
    <section id="hire" className="scroll-mt-28 py-12 md:py-20" aria-labelledby="hire-heading">
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Services</p>
      <h2
        id="hire-heading"
        className="font-display mt-1.5 max-w-2xl text-3xl text-balance md:mt-2 md:text-4xl"
      >
        {services.headline}
      </h2>
      <p className="mt-4 max-w-xl text-muted">{services.subline}</p>
      <ul className="mt-6 space-y-6 md:mt-10">
        {services.offerings.map((offering) => (
          <li key={offering.id} className="border-l-2 border-ink pl-5">
            <h3 className="font-body text-lg font-semibold">{offering.title}</h3>
            <p className="mt-1 max-w-xl text-muted">{offering.summary}</p>
            {offering.cta ? (
              <a
                href={offering.cta.href}
                target={offering.cta.external ? '_blank' : undefined}
                rel={offering.cta.external ? 'noreferrer' : undefined}
                className="mt-3 inline-flex min-h-11 items-center font-mono text-[11px] uppercase tracking-widest underline decoration-1 underline-offset-4"
              >
                {offering.cta.label}
              </a>
            ) : null}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-4 md:mt-10">
        <Link
          to={services.primaryCta.href}
          className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper"
        >
          {services.primaryCta.label}
        </Link>
        {secondary ? (
          <a
            href={secondary.href}
            target={secondary.external ? '_blank' : undefined}
            rel={secondary.external ? 'noreferrer' : undefined}
            className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest"
          >
            {secondary.label}
          </a>
        ) : null}
      </div>
    </section>
  )
}