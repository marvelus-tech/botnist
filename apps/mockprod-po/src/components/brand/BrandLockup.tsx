"use client";

import { site } from "@/config/site";
import { GrokBotAnimated } from './GrokBotAnimated'
import { GrokBotDecal } from './GrokBotDecal'

export type BrandLockupSize =
  | 'hero'
  | 'heroCompact'
  | 'heroOverlay'
  | 'header'
  | 'headerSidebar'
  | 'footer'

export type BrandLockupTone = 'default' | 'onDark'

const scale: Record<
  BrandLockupSize,
  {
    text: string
    animateBot: boolean
    outerPad: string
  }
> = {
  hero: {
    text: 'text-[clamp(2.75rem,8vw,4.5rem)]',
    animateBot: true,
    outerPad: 'p-4 sm:p-5',
  },
  heroCompact: {
    text: 'text-[clamp(2rem,6vw,3.25rem)]',
    animateBot: true,
    outerPad: 'p-3 sm:p-4',
  },
  heroOverlay: {
    text: 'text-[clamp(1.75rem,5.5vw,4.25rem)]',
    animateBot: false,
    outerPad: '',
  },
  header: {
    text: 'text-[1.35rem]',
    animateBot: false,
    outerPad: 'py-0.5',
  },
  headerSidebar: {
    text: 'text-[1.6rem]',
    animateBot: false,
    outerPad: 'py-1',
  },
  footer: {
    text: 'text-2xl',
    animateBot: false,
    outerPad: 'py-1',
  },
}

type BrandLockupProps = {
  size?: BrandLockupSize
  tone?: BrandLockupTone
  className?: string
  /** When true, wordmark is not duplicated for screen readers inside parent h1 */
  asHeadingText?: boolean
  /** Decorative overlay (e.g. hero photo); hidden from assistive tech */
  decorative?: boolean
}

export function BrandLockup({
  size = 'header',
  tone = 'default',
  className = '',
  asHeadingText = false,
  decorative = false,
}: BrandLockupProps) {
  const s = scale[size]
  const wordmark = site.wordmark ?? site.name
  const onDark = tone === 'onDark'
  const heroInteractive =
    (size === 'hero' || size === 'heroCompact') && s.animateBot

  return (
    <span
      className={`brand-lockup inline-flex max-w-full items-center ${s.outerPad} ${className}`}
      aria-label={decorative || asHeadingText ? undefined : wordmark}
      aria-hidden={decorative ? true : undefined}
      role={decorative || asHeadingText ? undefined : 'img'}
    >
      <span
        className={`inline-flex max-w-full items-center gap-0 leading-none ${s.text} ${
          onDark ? 'text-white' : ''
        }`}
      >
        {/* Same pull on every size: disc almost touches the italic wordmark. */}
        <span className="-mr-[0.1em] flex h-[1em] w-[1em] shrink-0 items-center justify-center">
          {size === 'heroOverlay' ? (
            <GrokBotDecal className="h-full w-full" />
          ) : (
            <GrokBotAnimated
              className="h-full w-full"
              tone={tone}
              animate={s.animateBot}
              interactive={heroInteractive}
            />
          )}
        </span>
        <span
          className="font-display italic tracking-tight"
          aria-hidden={!asHeadingText}
        >
          {wordmark}
        </span>
      </span>
    </span>
  )
}