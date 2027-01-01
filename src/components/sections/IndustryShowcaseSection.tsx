import { Link } from 'react-router-dom'
import { industryShowcase } from '../../config/site'

export function IndustryShowcaseSection() {
  return (
    <section
      id="industries"
      className="scroll-mt-28 py-16 md:py-20"
      aria-labelledby="industries-heading"
    >
      <div
        className="mx-auto px-[var(--space-page)]"
        style={{ maxWidth: 'var(--max-content)' }}
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
          {industryShowcase.eyebrow}
        </p>
        <h2 id="industries-heading" className="font-display mt-2 text-balance text-4xl md:text-5xl">
          {industryShowcase.headline}
        </h2>
        <p className="mt-4 max-w-2xl text-pretty text-muted">{industryShowcase.subline}</p>

        <div className="relative mt-10 md:mt-12">
          <div
            className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-10 bg-gradient-to-r from-paper to-transparent md:hidden"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 z-[2] w-10 bg-gradient-to-l from-paper to-transparent md:hidden"
            aria-hidden
          />
          <ul
            className="industry-showcase-track flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-1 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:pb-0 lg:grid-cols-3"
            role="list"
            aria-label="Go-to industries and order entry solutions"
          >
            {industryShowcase.panels.map((panel) => (
              <li
                key={panel.id}
                role="listitem"
                className="w-[min(85vw,20rem)] shrink-0 snap-center md:w-auto md:shrink"
              >
                <Link
                  to={panel.href}
                  className="group relative flex min-h-[22rem] w-full flex-col justify-between overflow-hidden border border-line bg-ink p-[clamp(1.25rem,4vw,1.75rem)] text-paper outline-offset-[-4px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink md:min-h-[26rem]"
                  aria-label={`${panel.title}: ${panel.benefit}`}
                >
                  <img
                    src={panel.imageSrc}
                    alt=""
                    aria-hidden
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-b from-ink/72 via-ink/78 to-ink/88"
                    aria-hidden
                  />
                  <div className="relative z-[1] flex min-h-0 flex-1 flex-col">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper/80">
                        {panel.index} | {panel.metaPrimary}
                      </p>
                      <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.15em] text-paper/70">
                        {panel.metaSecondary} | {panel.roleLine}
                      </p>
                      <h3 className="font-display mt-5 text-[clamp(1.75rem,5vw,2.5rem)] leading-[0.95] tracking-tight text-balance">
                        {panel.title}
                      </h3>
                    </div>
                    <div className="mt-6">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-paper/70">
                        Solutions
                      </p>
                      <p className="mt-2 font-body text-sm leading-relaxed text-paper/90">
                        {panel.solutions.join(' | ')}
                      </p>
                    </div>
                    <p className="font-display mt-auto pt-8 text-base leading-snug text-pretty md:text-lg">
                      {panel.benefit}
                    </p>
                    <span className="mt-4 inline-flex min-h-11 items-center font-mono text-[11px] uppercase tracking-widest text-paper underline decoration-1 underline-offset-4 group-hover:decoration-2">
                      {panel.linkLabel ?? 'Open guide'}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}