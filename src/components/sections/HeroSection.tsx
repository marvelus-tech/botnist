import { Link } from 'react-router-dom'
import { BrandLockup } from '../brand/BrandLockup'
import { homeHero } from '../../config/site'

export function HeroSection() {
  const { imageSrc, imageAlt, subline, primaryCta } = homeHero

  return (
    <section
      aria-labelledby="hero-heading"
      className="w-full px-[var(--hero-frame-inset)] pt-[var(--hero-frame-inset)]"
    >
      <div
        className="relative aspect-[4/4] w-full overflow-hidden rounded-[var(--hero-radius)] md:aspect-[16/8] md:min-h-[56vh]"
      >
        {/* Phone crop is tall, so pin the dark sofa to the left. Desktop keeps the open floor on the right. */}
        <img
          src={imageSrc}
          alt={imageAlt}
          width={1280}
          height={720}
          fetchPriority="high"
          loading="eager"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-left md:object-center"
        />
        {/* Soft left wash so the subline stays white where the floor lightens. Fades out before the wordmark. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(0_0_0/0.42)_0%,rgb(0_0_0/0.22)_36%,transparent_62%)]"
        />
        <div className="relative flex h-full flex-col justify-end p-5 pb-12 md:p-10">
          <div className="max-w-[28rem]">
            <h1
              id="hero-heading"
              className="font-display text-balance text-3xl leading-tight text-white md:text-4xl lg:text-5xl"
            >
              {subline}
            </h1>
            {homeHero.dek ? (
              <p className="mt-4 max-w-xl font-body text-base leading-relaxed text-white/90 md:text-lg">
                {homeHero.dek}
              </p>
            ) : null}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={primaryCta.href}
                className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
              >
                {primaryCta.label}
              </Link>
              <Link
                to="/sample-order-entry"
                className="pixel-border inline-flex min-h-11 items-center border border-white/50 bg-transparent px-6 py-3 font-mono text-xs uppercase tracking-widest text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
              >
                Try sample workflow
              </Link>
            </div>
          </div>
        </div>
        <BrandLockup
          size="heroOverlay"
          tone="onDark"
          decorative
          className="pointer-events-none absolute bottom-5 right-5 md:bottom-10 md:right-10"
        />
      </div>
    </section>
  )
}