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
      </div>

      <div
        className="mt-10 w-full"
        style={{
          marginLeft: 'calc(50% - 50vw)',
          marginRight: 'calc(50% - 50vw)',
          width: '100vw',
          maxWidth: '100vw',
        }}
      >
        <ul
          className="flex min-h-[min(88svh,42rem)] snap-x snap-mandatory gap-0 overflow-x-auto overscroll-x-contain md:snap-none md:overflow-visible md:min-h-[min(92svh,48rem)]"
          role="list"
          aria-label="Go-to industries and order entry solutions"
        >
          {industryShowcase.panels.map((panel) => (
            <li
              key={panel.id}
              role="listitem"
              className="w-[min(88vw,22rem)] shrink-0 snap-center md:flex md:min-h-0 md:w-auto md:flex-1 md:basis-0 md:shrink [&:last-child_a]:border-r-0"
            >
              <Link
                to={panel.href}
                className="group relative flex h-full min-h-[min(88svh,42rem)] w-full flex-col justify-between border-r border-paper/15 p-[clamp(1.25rem,4vw,2rem)] text-paper outline-offset-[-4px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-paper md:min-h-[min(92svh,48rem)]"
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
                    <h3 className="font-display mt-6 text-[clamp(2.25rem,6vw,3.75rem)] leading-[0.95] tracking-tight text-balance">
                      {panel.title}
                    </h3>
                  </div>
                  <div className="mt-8">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-paper/70">
                      Solutions
                    </p>
                    <p className="mt-2 font-body text-sm leading-relaxed text-paper/90">
                      {panel.solutions.join(' | ')}
                    </p>
                  </div>
                  <p className="font-display mt-auto pt-10 text-lg leading-snug text-pretty md:text-xl">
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
    </section>
  )
}