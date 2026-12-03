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
    bleedLeft: string
    overlap: string
    botLeft: string
    orbLeft: string
    animateBot: boolean
  }
> = {
  hero: {
    orb: 140,
    bot: 96,
    text: 'text-[clamp(2.75rem,8vw,4.5rem)]',
    bleedLeft: '2.75rem',
    overlap: 'var(--brand-lockup-overlap-hero)',
    botLeft: '-0.35rem',
    orbLeft: '1.35rem',
    animateBot: true,
  },
  header: {
    orb: 48,
    bot: 34,
    text: 'text-[1.35rem]',
    bleedLeft: '1.15rem',
    overlap: 'var(--brand-lockup-overlap-header)',
    botLeft: '-0.15rem',
    orbLeft: '0.45rem',
    animateBot: false,
  },
  footer: {
    orb: 64,
    bot: 44,
    text: 'text-2xl',
    bleedLeft: '1.5rem',
    overlap: 'var(--brand-lockup-overlap-footer)',
    botLeft: '-0.2rem',
    orbLeft: '0.65rem',
    animateBot: false,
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

  return (
    <span
      className={`brand-lockup relative inline-block ${className}`}
      aria-label={asHeadingText ? undefined : wordmark}
      role={asHeadingText ? undefined : 'img'}
    >
      <span className="relative inline-block leading-none">
        <span
          className="pointer-events-none absolute top-1/2 z-0 -translate-y-1/2"
          style={{ left: s.botLeft }}
          aria-hidden
        >
          <GrokBotAnimated
            size={s.bot}
            animate={s.animateBot}
            interactive={size === 'hero' && s.animateBot}
          />
        </span>
        <HalftoneOrb
          className="pointer-events-none absolute top-1/2 z-[1] -translate-x-[28%] -translate-y-1/2 opacity-90"
          style={{ left: s.orbLeft }}
          diameter={s.orb}
        />
        <span
          className={`font-display relative z-[2] inline-block italic leading-none tracking-tight ${s.text}`}
          style={{
            paddingLeft: s.bleedLeft,
            marginLeft: s.overlap,
          }}
          aria-hidden={!asHeadingText}
        >
          {wordmark}
        </span>
      </span>
    </span>
  )
}