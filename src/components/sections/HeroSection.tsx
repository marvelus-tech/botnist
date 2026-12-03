import { site } from '../../config/site'
import { BrandLockup } from '../brand/BrandLockup'
import { StaggerItem, StaggerReveal } from '../motion/StaggerReveal'

export function HeroSection() {
  return (
    <section
      className="hero-brand-panel pt-0 pb-[var(--space-hero-bottom)]"
      aria-labelledby="hero-heading"
    >
      <StaggerReveal className="flex flex-col gap-6 md:gap-10">
        <StaggerItem className="flex flex-col">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted sm:text-[11px] sm:tracking-[0.25em]">
            {site.metaWhat}
          </p>
          <h1 id="hero-heading" className="mt-3 max-w-full md:mt-6">
            <BrandLockup size="hero" asHeadingText className="max-w-full" />
          </h1>
          <p className="mt-6 max-w-none font-body text-balance text-lg leading-snug text-muted max-sm:max-w-none md:mt-10 md:max-w-2xl md:text-2xl md:leading-relaxed">
            {site.description}
          </p>
        </StaggerItem>
      </StaggerReveal>
    </section>
  )
}