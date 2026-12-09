import { useId } from 'react'

const VIEW = 100

const LEFT_EYE = { x: 28, y: 38, w: 14, h: 28, rx: 7 }
const RIGHT_EYE = { x: 50, y: 40, w: 14, h: 26, rx: 7 }

type GrokBotDecalProps = {
  className?: string
  /** Fixed px size; omit when parent sets dimensions via className (e.g. 1em lockup box). */
  size?: number
}

/** Flat hero-overlay disc: paper-white fill, eye slots punched through to the photo below. */
export function GrokBotDecal({ className = '', size }: GrokBotDecalProps) {
  const maskId = useId().replace(/:/g, '')

  return (
    <span className={`inline-flex items-center justify-center ${className}`.trim()}>
      <svg
        width={size ?? '100%'}
        height={size ?? '100%'}
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        className="relative block h-full w-full"
        aria-hidden
      >
        <defs>
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={VIEW}
            height={VIEW}
          >
            <rect width={VIEW} height={VIEW} fill="black" />
            <circle cx="50" cy="50" r="46" fill="white" />
            <rect
              x={LEFT_EYE.x}
              y={LEFT_EYE.y}
              width={LEFT_EYE.w}
              height={LEFT_EYE.h}
              rx={LEFT_EYE.rx}
              fill="black"
            />
            <rect
              x={RIGHT_EYE.x}
              y={RIGHT_EYE.y}
              width={RIGHT_EYE.w}
              height={RIGHT_EYE.h}
              rx={RIGHT_EYE.rx}
              fill="black"
            />
          </mask>
        </defs>
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="var(--color-paper)"
          mask={`url(#${maskId})`}
        />
      </svg>
    </span>
  )
}