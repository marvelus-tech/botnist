import { site } from '../../config/site'
import { BrandLockup } from '../brand/BrandLockup'
import { StaggerItem, StaggerReveal } from '../motion/StaggerReveal'
import { MetaStrip } from '../ui/MetaStrip'

export function HeroSection() {
  return (
    <section className="hero-brand-panel pb-16 pt-2" aria-labelledby="hero-heading">
      <StaggerReveal className="flex flex-col gap-8">
        <StaggerItem className="flex flex-col gap-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
            {site.metaWhat}
          </p>
          <h1 id="hero-heading" className="flex flex-col gap-5">
            <span className="block">
              <BrandLockup size="hero" asHeadingText />
            </span>
            <span className="font-body text-balance text-xl leading-relaxed text-muted md:text-2xl">
              {site.description}
            </span>
          </h1>
        </StaggerItem>
      </StaggerReveal>
      <MetaStrip />
    </section>
  )
}