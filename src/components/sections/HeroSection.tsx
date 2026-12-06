import { Link } from 'react-router-dom'
import { homeHero } from '../../config/site'
import { BrandLockup } from '../brand/BrandLockup'
import { StaggerItem, StaggerReveal } from '../motion/StaggerReveal'

export function HeroSection() {
  const { eyebrow, headline, subline, primaryCta, secondaryCta, proofChips } = homeHero

  return (
    <section
      className="hero-brand-panel flex min-h-[var(--space-hero-min)] flex-col justify-center pb-[var(--space-hero-bottom)] pt-2 lg:min-h-0 lg:justify-start lg:pt-2"
      aria-labelledby="hero-heading"
    >
      <StaggerReveal className="flex flex-col gap-10">
        <StaggerItem className="flex flex-col">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">{eyebrow}</p>
          <h1
            id="hero-heading"
            className="font-display mt-6 max-w-3xl text-balance text-[clamp(2.25rem,5.5vw,3.75rem)] leading-[1.05] tracking-tight"
          >
            {headline}
          </h1>
          <div className="mt-8 max-w-full md:mt-10">
            <BrandLockup size="heroCompact" className="max-w-full" />
          </div>
          <p className="mt-8 max-w-2xl font-body text-balance text-xl leading-relaxed text-muted md:mt-10 md:text-2xl">
            {subline}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4 md:mt-10">
            <Link
              to={primaryCta.href}
              className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper"
            >
              {primaryCta.label}
            </Link>
            <Link
              to={secondaryCta.href}
              className="inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
            >
              {secondaryCta.label}
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-3 md:mt-10 md:gap-4">
            {proofChips.map((chip) => (
              <li
                key={chip}
                className="border border-line bg-paper px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink md:text-[11px]"
              >
                {chip}
              </li>
            ))}
          </ul>
        </StaggerItem>
      </StaggerReveal>
    </section>
  )
}