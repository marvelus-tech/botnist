import { hire } from '../../config/site'

export function HireSection() {
  return (
    <section
      id="hire"
      className="scroll-mt-28 border-t border-line py-16"
      aria-labelledby="hire-heading"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Services</p>
      <h2 id="hire-heading" className="font-display mt-2 max-w-2xl text-4xl text-balance">
        {hire.headline}
      </h2>
      <p className="mt-4 max-w-xl text-muted">{hire.subline}</p>
      <ul className="mt-10 space-y-6">
        {hire.bullets.map((bullet) => (
          <li key={bullet.lead} className="border-l-2 border-ink pl-5">
            <p className="font-body text-lg">
              <span className="font-semibold">{bullet.lead}.</span> {bullet.rest}
            </p>
          </li>
        ))}
      </ul>
      <a
        href={hire.primaryCta.href}
        target="_blank"
        rel="noreferrer"
        className="pixel-border mt-10 inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper"
      >
        {hire.primaryCta.label}
      </a>
    </section>
  )
}