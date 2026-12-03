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
    /** Space before wordmark glyphs so the cluster can sit left without a wide rail. */
    bleedLeft: string
    overlap: string
    botLeft: string
    orbLeft: string
    botLift: string
    animateBot: boolean
    halftoneBias: 'center' | 'wordmark'
    outerPad: string
  }
> = {
  hero: {
    orb: 148,
    bot: 78,
    text: 'text-[clamp(2.75rem,8vw,4.5rem)]',
    bleedLeft: '1.05rem',
    overlap: 'var(--brand-lockup-overlap-hero)',
    botLeft: '-0.45rem',
    orbLeft: '0.35rem',
    botLift: '-46%',
    animateBot: true,
    halftoneBias: 'wordmark',
    outerPad: 'p-4 sm:p-5',
  },
  header: {
    orb: 48,
    bot: 30,
    text: 'text-[1.35rem]',
    bleedLeft: '0.85rem',
    overlap: 'var(--brand-lockup-overlap-header)',
    botLeft: '-0.2rem',
    orbLeft: '0.1rem',
    botLift: '-48%',
    animateBot: false,
    halftoneBias: 'wordmark',
    outerPad: 'py-0.5',
  },
  footer: {
    orb: 66,
    bot: 40,
    text: 'text-2xl',
    bleedLeft: '1.15rem',
    overlap: 'var(--brand-lockup-overlap-footer)',
    botLeft: '-0.3rem',
    orbLeft: '0.2rem',
    botLift: '-48%',
    animateBot: false,
    halftoneBias: 'wordmark',
    outerPad: 'py-1',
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
      className={`brand-lockup relative inline-flex max-w-full items-end overflow-visible ${s.outerPad} ${className}`}
      aria-label={asHeadingText ? undefined : wordmark}
      role={asHeadingText ? undefined : 'img'}
    >
      <span className="relative inline-block overflow-visible leading-none">
        <span
          className="pointer-events-none absolute z-0"
          style={{
            left: s.botLeft,
            top: '50%',
            transform: `translateY(${s.botLift})`,
          }}
          aria-hidden
        >
          <GrokBotAnimated
            size={s.bot}
            animate={s.animateBot}
            interactive={size === 'hero' && s.animateBot}
          />
        </span>
        <HalftoneOrb
          className="pointer-events-none absolute top-1/2 z-[1] opacity-90"
          style={{
            left: s.orbLeft,
            transform: 'translate(-18%, -50%)',
          }}
          diameter={s.orb}
          fadeBias={s.halftoneBias}
        />
        <span
          className={`font-display relative z-[2] inline-block italic leading-none tracking-tight ${s.text}`}
          style={{
            paddingLeft: s.bleedLeft,
            marginLeft: s.overlap,
            transform: 'translateY(0.08em)',
          }}
          aria-hidden={!asHeadingText}
        >
          {wordmark}
        </span>
      </span>
    </span>
  )
}