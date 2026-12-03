import type { CSSProperties } from 'react'

type HalftoneOrbProps = {
  className?: string
  diameter?: number
  style?: CSSProperties
}

/** Halftone sphere (dotform-style backdrop). */
export function HalftoneOrb({ className = '', diameter = 120, style }: HalftoneOrbProps) {
  const id = 'halftone-orb-pattern'
  const dots = 28
  const center = diameter / 2
  const radius = center - 2

  const circles: { cx: number; cy: number; r: number; o: number }[] = []
  for (let row = 0; row < dots; row++) {
    for (let col = 0; col < dots; col++) {
      const nx = (col / (dots - 1)) * 2 - 1
      const ny = (row / (dots - 1)) * 2 - 1
      const dist = Math.sqrt(nx * nx + ny * ny)
      if (dist > 1) continue
      const cx = center + nx * radius
      const cy = center + ny * radius
      // Denser top-left, lighter top-right for a 3D sphere read
      const shade =
        1 -
        dist * 0.48 -
        Math.max(0, -nx) * 0.22 -
        Math.max(0, -ny) * 0.12 +
        Math.max(0, nx) * 0.14 +
        Math.max(0, ny) * 0.06
      const o = Math.max(0.08, Math.min(0.95, shade))
      const r = 0.55 + o * 1.1
      circles.push({ cx, cy, r, o })
    }
  }

  return (
    <svg
      className={className}
      width={diameter}
      height={diameter}
      viewBox={`0 0 ${diameter} ${diameter}`}
      style={style}
      aria-hidden
    >
      <defs>
        <clipPath id={`${id}-clip`}>
          <circle cx={center} cy={center} r={radius} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        {circles.map((c, i) => (
          <circle
            key={i}
            cx={c.cx}
            cy={c.cy}
            r={c.r}
            fill="var(--color-ink)"
            opacity={c.o}
          />
        ))}
      </g>
    </svg>
  )
}