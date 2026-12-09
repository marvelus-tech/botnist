import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

export type GrokBotTone = 'default' | 'onDark'

type GrokBotAnimatedProps = {
  className?: string
  /** Fixed px size; omit when parent sets dimensions via className (e.g. 1em lockup box). */
  size?: number
  tone?: GrokBotTone
  /** Hero-style idle personality (blink, look, saccade). */
  animate?: boolean
  /** Hero lockup: hover widen and glance toward pointer. */
  interactive?: boolean
}

const VIEW = 100

const LEFT_EYE = { x: 28, y: 38, w: 14, h: 28, cx: 35, cy: 52 }
const RIGHT_EYE = { x: 50, y: 40, w: 14, h: 26, cx: 57, cy: 53 }

type EyePose = {
  scaleX: number
  scaleY: number
  x: number
  y: number
}

const OPEN: EyePose = { scaleX: 1, scaleY: 1, x: 0, y: 0 }

function randBetween(min: number, max: number) {
  return min + Math.random() * (max - min)
}

function useBotExpression(enabled: boolean) {
  const [left, setLeft] = useState<EyePose>(OPEN)
  const [right, setRight] = useState<EyePose>(OPEN)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms)
    timers.current.push(id)
  }, [])

  const setEyes = useCallback((l: EyePose, r: EyePose, duration = 0.12) => {
    setLeft(l)
    setRight(r)
    return duration
  }, [])

  const blinkOnce = useCallback(
    (squintFirst: boolean) => {
      const closeMs = 55
      const openMs = 65
      if (squintFirst) {
        schedule(() => {
          setEyes(
            { ...OPEN, scaleY: 0.35 },
            { ...OPEN, scaleY: 0.35 },
          )
        }, 0)
        schedule(() => {
          setEyes(
            { ...OPEN, scaleY: 0.08 },
            { ...OPEN, scaleY: 0.08 },
          )
        }, 90)
        schedule(() => setEyes(OPEN, OPEN), 90 + closeMs + openMs)
      } else {
        schedule(() => {
          setEyes(
            { ...OPEN, scaleY: 0.08 },
            { ...OPEN, scaleY: 0.08 },
          )
        }, 0)
        schedule(() => setEyes(OPEN, OPEN), closeMs + openMs)
      }
    },
    [schedule, setEyes],
  )

  const doubleBlink = useCallback(() => {
    blinkOnce(false)
    schedule(() => blinkOnce(false), 220)
  }, [blinkOnce, schedule])

  const lookSaccade = useCallback(() => {
    const dir = Math.random() > 0.5 ? 1 : -1
    const shift = dir * randBetween(2.5, 5)
    const lead = Math.random() > 0.5 ? 'left' : 'right'
    schedule(() => {
      if (lead === 'left') {
        setLeft({ ...OPEN, x: shift, scaleX: 0.92 })
        setRight({ ...OPEN, x: shift * 0.55 })
      } else {
        setRight({ ...OPEN, x: shift, scaleX: 0.92 })
        setLeft({ ...OPEN, x: shift * 0.55 })
      }
    }, 0)
    schedule(() => setEyes(OPEN, OPEN), randBetween(400, 700))
  }, [schedule, setEyes])

  useEffect(() => {
    if (!enabled) {
      clearTimers()
      return
    }

    const queueIdleBlink = () => {
      const delay = randBetween(3000, 7000)
      schedule(() => {
        const double = Math.random() < 0.22
        const squint = !double && Math.random() < 0.35
        if (double) doubleBlink()
        else blinkOnce(squint)
        queueIdleBlink()
      }, delay)
    }

    const queueLook = () => {
      const delay = randBetween(8000, 12000)
      schedule(() => {
        lookSaccade()
        queueLook()
      }, delay)
    }

    queueIdleBlink()
    queueLook()
    return clearTimers
  }, [enabled, clearTimers, blinkOnce, doubleBlink, lookSaccade, schedule])

  return { left, right, setLeft, setRight }
}

function EyeGroup({
  pose,
  base,
  reduced,
  eyeFill,
}: {
  pose: EyePose
  base: typeof LEFT_EYE
  reduced: boolean
  eyeFill: string
}) {
  if (reduced) {
    return (
      <rect
        x={base.x}
        y={base.y}
        width={base.w}
        height={base.h}
        rx={7}
        fill={eyeFill}
      />
    )
  }

  return (
    <motion.g
      style={{
        transformOrigin: `${base.cx}px ${base.cy}px`,
        transformBox: 'fill-box',
      }}
      animate={{
        scaleX: pose.scaleX,
        scaleY: pose.scaleY,
        x: pose.x,
        y: pose.y,
      }}
      transition={{ duration: 0.1, ease: 'easeInOut' }}
    >
      <rect
        x={base.x}
        y={base.y}
        width={base.w}
        height={base.h}
        rx={7}
        fill={eyeFill}
      />
    </motion.g>
  )
}

/** Grok-inspired disc + pill eyes (original asset, not third-party logo). */
export function GrokBotAnimated({
  className = '',
  size,
  tone = 'default',
  animate = true,
  interactive = false,
}: GrokBotAnimatedProps) {
  const systemReduced = useReducedMotion()
  const reduced = Boolean(systemReduced)
  const shouldAnimate = animate && !reduced
  const onDark = tone === 'onDark'
  const { left, right, setLeft, setRight } = useBotExpression(shouldAnimate)
  const [hovering, setHovering] = useState(false)
  const uid = useId()
  const shadeGradientId = `${uid}-shade`
  const highlightGradientId = `${uid}-highlight`
  const eyeFill = onDark ? 'var(--color-ink)' : 'var(--color-paper)'

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLSpanElement>) => {
      if (!interactive || reduced) return
      const rect = e.currentTarget.getBoundingClientRect()
      const nx = (e.clientX - rect.left) / rect.width - 0.5
      const clamped = Math.max(-0.35, Math.min(0.35, nx))
      const widen = hovering ? 1.12 : 1
      setLeft({ scaleX: 1, scaleY: widen, x: clamped * 5, y: 0 })
      setRight({ scaleX: 1, scaleY: widen, x: clamped * 5, y: 0 })
    },
    [hovering, interactive, reduced, setLeft, setRight],
  )

  const onPointerLeave = useCallback(() => {
    setHovering(false)
    if (!shouldAnimate) return
    setLeft(OPEN)
    setRight(OPEN)
  }, [setLeft, setRight, shouldAnimate])

  const dropShadow = onDark
    ? 'drop-shadow-[0_1px_2px_rgb(0_0_0/0.35),0_4px_12px_rgb(0_0_0/0.18)]'
    : ''

  const svg = (
    <svg
      width={size ?? '100%'}
      height={size ?? '100%'}
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      className="relative block h-full w-full"
      aria-hidden
    >
      <defs>
        {onDark ? (
          <>
            <radialGradient id={shadeGradientId} cx="38%" cy="32%" r="80%">
              <stop offset="0%" stopColor="var(--color-paper)" />
              <stop offset="58%" stopColor="var(--color-paper)" />
              <stop
                offset="100%"
                stopColor="var(--color-paper)"
                stopOpacity="0.9"
              />
            </radialGradient>
            <radialGradient id={highlightGradientId} cx="72%" cy="76%" r="50%">
              <stop offset="0%" stopColor="rgb(0 0 0 / 0.12)" />
              <stop offset="55%" stopColor="rgb(0 0 0 / 0.05)" />
              <stop offset="100%" stopColor="rgb(0 0 0 / 0)" />
            </radialGradient>
          </>
        ) : (
          <>
            <radialGradient id={shadeGradientId} cx="34%" cy="30%" r="78%">
              <stop offset="0%" stopColor="var(--color-ink)" />
              <stop offset="55%" stopColor="var(--color-ink)" />
              <stop
                offset="100%"
                stopColor="var(--color-ink)"
                stopOpacity="0.88"
              />
            </radialGradient>
            <radialGradient id={highlightGradientId} cx="68%" cy="72%" r="48%">
              <stop
                offset="0%"
                stopColor="var(--color-paper)"
                stopOpacity="0.36"
              />
              <stop
                offset="50%"
                stopColor="var(--color-paper)"
                stopOpacity="0.14"
              />
              <stop offset="100%" stopColor="var(--color-paper)" stopOpacity="0" />
            </radialGradient>
          </>
        )}
      </defs>
      <circle cx="50" cy="50" r="46" fill={`url(#${shadeGradientId})`} />
      <circle cx="50" cy="50" r="46" fill={`url(#${highlightGradientId})`} />
      <EyeGroup
        pose={left}
        base={LEFT_EYE}
        reduced={reduced || !shouldAnimate}
        eyeFill={eyeFill}
      />
      <EyeGroup
        pose={right}
        base={RIGHT_EYE}
        reduced={reduced || !shouldAnimate}
        eyeFill={eyeFill}
      />
    </svg>
  )

  const baseWrap = `inline-flex items-center justify-center ${dropShadow} ${className}`

  if (!shouldAnimate && !interactive) {
    return <span className={baseWrap.trim()}>{svg}</span>
  }

  const wrapProps = interactive
    ? {
        onPointerEnter: () => setHovering(true),
        onPointerMove,
        onPointerLeave,
      }
    : {}

  if (interactive) {
    return (
      <span className={baseWrap.trim()} {...wrapProps}>
        <motion.span
          animate={{ y: [0, -2, 0] }}
          transition={{
            duration: 5,
            repeat: Number.POSITIVE_INFINITY,
            ease: 'easeInOut',
          }}
          className="inline-flex h-full w-full items-center justify-center"
        >
          {svg}
        </motion.span>
      </span>
    )
  }

  return (
    <motion.span
      className={baseWrap.trim()}
      animate={{ y: [0, -2, 0] }}
      transition={{
        duration: 5,
        repeat: Number.POSITIVE_INFINITY,
        ease: 'easeInOut',
      }}
    >
      {svg}
    </motion.span>
  )
}