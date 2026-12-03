import { motion, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.04 },
  },
}

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
}

type StaggerRevealProps = {
  className?: string
  children: ReactNode
  as?: 'div' | 'section' | 'ul'
  role?: string
}

export function StaggerReveal({
  className,
  children,
  as = 'div',
  role,
}: StaggerRevealProps) {
  const reduced = usePrefersReducedMotion()
  const Component = motion[as]

  if (reduced) {
    const Static = as
    return (
      <Static className={className} role={role}>
        {children}
      </Static>
    )
  }

  return (
    <Component
      className={className}
      role={role}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
    >
      {children}
    </Component>
  )
}

export function StaggerItem({
  className,
  children,
  role,
}: {
  className?: string
  children: ReactNode
  role?: string
}) {
  const reduced = usePrefersReducedMotion()
  if (reduced) {
    return (
      <div className={className} role={role}>
        {children}
      </div>
    )
  }
  return (
    <motion.div className={className} role={role} variants={item}>
      {children}
    </motion.div>
  )
}