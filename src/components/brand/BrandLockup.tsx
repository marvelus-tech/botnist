import { site } from '../../config/site'
import { GrokBotAnimated } from './GrokBotAnimated'
import { HalftoneOrb } from './HalftoneOrb'

export type BrandLockupSize = 'hero' | 'header' | 'footer'

const scale: Record<
  BrandLockupSize,
  { orb: number; bot: number; text: string; overlap: string; gap: string; animateBot: boolean }
> = {
  hero: {
    orb: 140,
    bot: 96,
    text: 'text-[clamp(2.75rem,8vw,4.5rem)]',
    overlap: 'var(--brand-lockup-overlap-hero)',
    gap: 'gap-0',
    animateBot: true,
  },
  header: {
    orb: 52,
    bot: 36,
    text: 'text-[1.35rem]',
    overlap: 'var(--brand-lockup-overlap-header)',
    gap: 'gap-0',
    animateBot: false,
  },
  footer: {
    orb: 72,
    bot: 48,
    text: 'text-2xl',
    overlap: 'var(--brand-lockup-overlap-footer)',
    gap: 'gap-0',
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
      className={`brand-lockup relative inline-flex items-center ${s.gap} ${className}`}
      aria-label={asHeadingText ? undefined : wordmark}
      role={asHeadingText ? undefined : 'img'}
    >
      <span
        className="relative flex shrink-0 items-center justify-center"
        style={{ width: s.orb, height: s.orb }}
        aria-hidden
      >
        <HalftoneOrb
          className="absolute left-0 top-1/2 -translate-y-1/2 opacity-90"
          diameter={s.orb}
        />
        <span className="absolute left-[18%] top-1/2 -translate-y-1/2">
          <GrokBotAnimated
            size={s.bot}
            animate={s.animateBot}
            interactive={size === 'hero' && s.animateBot}
          />
        </span>
      </span>
      <span
        className={`font-display relative z-[2] italic leading-none tracking-tight ${s.text}`}
        style={{ marginLeft: s.overlap }}
        aria-hidden={!asHeadingText}
      >
        {wordmark}
      </span>
    </span>
  )
}