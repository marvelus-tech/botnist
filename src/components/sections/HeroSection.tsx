import { site } from '../../config/site'
import { BrandLockup } from '../brand/BrandLockup'
import { StaggerItem, StaggerReveal } from '../motion/StaggerReveal'
import { MetaStrip } from '../ui/MetaStrip'

export function HeroSection() {
  return (
    <section className="hero-brand-panel pb-16 pt-2" aria-labelledby="hero-heading">
      <StaggerReveal className="flex flex-col gap-10">
        <StaggerItem className="flex flex-col">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
            {site.metaWhat}
          </p>
          <h1 id="hero-heading" className="mt-6 max-w-full">
            <BrandLockup size="hero" asHeadingText className="max-w-full" />
          </h1>
          <p className="mt-10 max-w-2xl font-body text-balance text-xl leading-relaxed text-muted md:mt-12 md:text-2xl">
            {site.description}
          </p>
        </StaggerItem>
      </StaggerReveal>
      <MetaStrip />
    </section>
  )
}