"use client";

import { useId } from 'react'
import {
  GROK_DISC,
  GROK_VIEW,
  LEFT_EYE,
  RIGHT_EYE,
  grokEyeTransform,
  type GrokEye,
} from './grokEyes'

type GrokBotDecalProps = {
  className?: string
  /** Fixed px size; omit when parent sets dimensions via className (e.g. 1em lockup box). */
  size?: number
}

function EyeSlot({ eye }: { eye: GrokEye }) {
  return (
    <rect
      x={eye.x}
      y={eye.y}
      width={eye.w}
      height={eye.h}
      rx={eye.rx}
      fill="black"
      transform={grokEyeTransform(eye)}
    />
  )
}

/** Flat hero-overlay disc: paper-white fill, eye slots punched through to the photo below. */
export function GrokBotDecal({ className = '', size }: GrokBotDecalProps) {
  const maskId = useId().replace(/:/g, '')

  return (
    <span className={`inline-flex items-center justify-center ${className}`.trim()}>
      <svg
        width={size ?? '100%'}
        height={size ?? '100%'}
        viewBox={`0 0 ${GROK_VIEW} ${GROK_VIEW}`}
        className="relative block h-full w-full"
        aria-hidden
      >
        <defs>
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={GROK_VIEW}
            height={GROK_VIEW}
          >
            <rect width={GROK_VIEW} height={GROK_VIEW} fill="black" />
            <circle cx={GROK_DISC.cx} cy={GROK_DISC.cy} r={GROK_DISC.r} fill="white" />
            <EyeSlot eye={LEFT_EYE} />
            <EyeSlot eye={RIGHT_EYE} />
          </mask>
        </defs>
        <circle
          cx={GROK_DISC.cx}
          cy={GROK_DISC.cy}
          r={GROK_DISC.r}
          fill="var(--color-paper)"
          mask={`url(#${maskId})`}
        />
      </svg>
    </span>
  )
}
