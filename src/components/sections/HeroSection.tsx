import { site, social } from '../../config/site'
import { BrandLockup } from '../brand/BrandLockup'
import { StaggerItem, StaggerReveal } from '../motion/StaggerReveal'
import { MetaStrip } from '../ui/MetaStrip'

export function HeroSection() {
  return (
    <section className="hero-brand-panel pb-16 pt-2" aria-labelledby="hero-heading">
      <StaggerReveal className="flex flex-col gap-8">
        <StaggerItem className="flex flex-col gap-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
            Instagram funnel
          </p>
          <h1 id="hero-heading" className="flex flex-col gap-5">
            <span className="block">
              <BrandLockup size="hero" asHeadingText />
            </span>
            <span className="font-body text-balance text-xl leading-relaxed text-muted md:text-2xl">
              {site.tagline}
            </span>
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted">{site.description}</p>
        </StaggerItem>
        <StaggerItem>
          <div className="flex flex-wrap gap-4">
            <a
              href="#paths"
              className="pixel-border inline-flex min-h-11 items-center bg-ink px-5 py-3 font-mono text-xs uppercase tracking-widest text-paper"
            >
              Choose a path
            </a>
            <a
              href={social.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center border border-line px-5 py-3 font-mono text-xs uppercase tracking-widest"
            >
              Instagram
            </a>
          </div>
        </StaggerItem>
      </StaggerReveal>
      <MetaStrip />
    </section>
  )
}