import { site } from '../../config/site'
import { GrokBotAnimated } from './GrokBotAnimated'

export type BrandLockupSize = 'hero' | 'header' | 'footer'

const scale: Record<
  BrandLockupSize,
  {
    bot: number
    botSm?: number
    text: string
    gap: string
    animateBot: boolean
    outerPad: string
  }
> = {
  hero: {
    bot: 76,
    text: 'text-[clamp(2.75rem,8vw,4.5rem)]',
    gap: 'gap-2',
    animateBot: true,
    outerPad: 'p-0 sm:p-5',
  },
  header: {
    bot: 30,
    botSm: 26,
    text: 'text-[1.1rem] sm:text-[1.35rem]',
    gap: 'gap-1',
    animateBot: false,
    outerPad: 'py-0 sm:py-0.5',
  },
  footer: {
    bot: 42,
    text: 'text-2xl',
    gap: 'gap-1.5',
    animateBot: false,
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
      className={`brand-lockup inline-flex max-w-full items-center ${s.outerPad} ${s.gap} ${className}`}
      aria-label={asHeadingText ? undefined : wordmark}
      role={asHeadingText ? undefined : 'img'}
    >
      {size === 'header' && s.botSm != null ? (
        <>
          <GrokBotAnimated
            className="sm:hidden"
            size={s.botSm}
            animate={s.animateBot}
            interactive={false}
          />
          <GrokBotAnimated
            className="hidden sm:block"
            size={s.bot}
            animate={s.animateBot}
            interactive={false}
          />
        </>
      ) : (
        <GrokBotAnimated
          size={s.bot}
          animate={s.animateBot}
          interactive={size === 'hero' && s.animateBot}
        />
      )}
      <span
        className={`font-display italic leading-none tracking-tight ${s.text}`}
        aria-hidden={!asHeadingText}
      >
        {wordmark}
      </span>
    </span>
  )
}