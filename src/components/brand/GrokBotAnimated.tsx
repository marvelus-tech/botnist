import { motion, useReducedMotion } from 'framer-motion'

type GrokBotAnimatedProps = {
  className?: string
  size?: number
  animate?: boolean
}

/** Grok-inspired disc + pill eyes (original asset, not third-party logo). */
export function GrokBotAnimated({
  className = '',
  size = 88,
  animate = true,
}: GrokBotAnimatedProps) {
  const systemReduced = useReducedMotion()
  const shouldAnimate = animate && !systemReduced

  const view = 100

  const bot = (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${view} ${view}`}
      className="relative z-[1]"
      aria-hidden
    >
      <circle cx="50" cy="50" r="46" fill="var(--color-ink)" />
      <rect x="28" y="38" width="14" height="28" rx="7" fill="var(--color-paper)" />
      <rect x="50" y="40" width="14" height="26" rx="7" fill="var(--color-paper)" />
    </svg>
  )

  if (!shouldAnimate) {
    return <span className={`inline-block ${className}`}>{bot}</span>
  }

  return (
    <motion.span
      className={`inline-block ${className}`}
      animate={{
        y: [0, -4, 0, 2, 0],
        scale: [1, 1.02, 1, 1.01, 1],
      }}
      transition={{
        duration: 6,
        repeat: Number.POSITIVE_INFINITY,
        ease: 'easeInOut',
      }}
      style={{ transformOrigin: 'center center' }}
    >
      <motion.span
        animate={{ scaleY: [1, 0.12, 1, 1, 1] }}
        transition={{
          duration: 6,
          repeat: Number.POSITIVE_INFINITY,
          times: [0, 0.08, 0.12, 0.9, 1],
          ease: 'easeInOut',
        }}
        style={{ display: 'inline-block', transformOrigin: 'center center' }}
      >
        {bot}
      </motion.span>
    </motion.span>
  )
}