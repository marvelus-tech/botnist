import { site } from '../../config/site'
import { GrokBotAnimated } from './GrokBotAnimated'
import { HalftoneOrb } from './HalftoneOrb'

export type BrandLockupSize = 'hero' | 'header' | 'footer'

const scale: Record<
  BrandLockupSize,
  {
    orb: number
    bot: number
    text: string
    railWidth: string
    railHeight: number
    /** Slight pull toward halftone fade only (never over bot disc). */
    wordmarkPull: string
    animateBot: boolean
    halftoneBias: 'center' | 'wordmark'
    showBot: boolean
    headerHalftone?: number
  }
> = {
  hero: {
    orb: 148,
    bot: 76,
    text: 'text-[clamp(2.75rem,8vw,4.5rem)]',
    railWidth: 'var(--brand-lockup-rail-hero)',
    railHeight: 148,
    wordmarkPull: '-0.35rem',
    animateBot: true,
    halftoneBias: 'wordmark',
    showBot: true,
  },
  header: {
    orb: 0,
    bot: 0,
    text: 'text-[1.35rem]',
    railWidth: '0',
    railHeight: 0,
    wordmarkPull: '0',
    animateBot: false,
    halftoneBias: 'wordmark',
    showBot: false,
    headerHalftone: 28,
  },
  footer: {
    orb: 66,
    bot: 42,
    text: 'text-2xl',
    railWidth: 'var(--brand-lockup-rail-footer)',
    railHeight: 66,
    wordmarkPull: '0',
    animateBot: false,
    halftoneBias: 'center',
    showBot: true,
  },
}

type BrandLockupProps = {
  size?: BrandLockupSize
  className?: string
  /** When true, wordmark is not duplicated for screen readers inside parent h1 */
  asHeadingText?: boolean
}

export function BrandLockup({
  size = 'header',
  className = '',
  asHeadingText = false,
}: BrandLockupProps) {
  const s = scale[size]
  const wordmark = site.wordmark ?? site.name

  if (size === 'header') {
    return (
      <span
        className={`brand-lockup inline-flex items-center gap-2.5 ${className}`}
        aria-label={wordmark}
        role="img"
      >
        {s.headerHalftone ? (
          <span
            className="relative isolate inline-flex h-7 w-7 shrink-0 overflow-hidden"
            aria-hidden
          >
            <HalftoneOrb
              className="pointer-events-none absolute right-0 top-1/2 opacity-75"
              style={{ transform: 'translate(18%, -50%)' }}
              diameter={s.headerHalftone}
              fadeBias="wordmark"
            />
          </span>
        ) : null}
        <span className={`font-display italic leading-none tracking-tight ${s.text}`}>
          {wordmark}
        </span>
      </span>
    )
  }

  return (
    <span
      className={`brand-lockup inline-flex max-w-full items-center isolation isolate py-2 ${className}`}
      aria-label={asHeadingText ? undefined : wordmark}
      role={asHeadingText ? undefined : 'img'}
    >
      <span
        className="relative shrink-0 overflow-hidden"
        style={{ width: s.railWidth, height: s.railHeight }}
        aria-hidden
      >
        {s.showBot ? (
          <span className="pointer-events-none absolute left-0 top-1/2 z-[2] -translate-y-1/2">
            <GrokBotAnimated
              size={s.bot}
              animate={s.animateBot}
              interactive={size === 'hero' && s.animateBot}
            />
          </span>
        ) : null}
        <HalftoneOrb
          className="pointer-events-none absolute top-1/2 z-[1] opacity-90"
          style={{ right: 0, transform: 'translate(22%, -50%)' }}
          diameter={s.orb}
          fadeBias={s.halftoneBias}
        />
      </span>
      <span
        className={`font-display relative z-[2] inline-block italic leading-none tracking-tight ${s.text}`}
        style={{ marginLeft: s.wordmarkPull }}
        aria-hidden={!asHeadingText}
      >
        {wordmark}
      </span>
    </span>
  )
}