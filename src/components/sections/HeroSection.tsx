import { Link } from 'react-router-dom'
import { homeHero, site } from '../../config/site'

export function HeroSection() {
  const { imageSrc, imageAlt, subline, primaryCta } = homeHero

  return (
    <section
      className="relative aspect-[4/5] w-full overflow-hidden md:aspect-[16/10] md:min-h-[70vh]"
      aria-labelledby="hero-heading"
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
      <div className="relative flex h-full flex-col justify-end p-5 pb-16 md:p-10">
        <div className="max-w-[28rem]">
          <h1
            id="hero-heading"
            className="font-body text-balance text-xl font-normal leading-relaxed text-white md:text-2xl"
          >
            {subline}
          </h1>
          <div className="mt-6">
            <Link
              to={primaryCta.href}
              className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
            >
              {primaryCta.label}
            </Link>
          </div>
        </div>
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 right-5 font-display text-[clamp(1.75rem,5.5vw,4.25rem)] italic leading-none tracking-tight text-white md:bottom-10 md:right-10"
      >
        {site.wordmark}
      </span>
    </section>
  )
}
