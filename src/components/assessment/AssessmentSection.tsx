import type { ReactNode } from 'react'

type AssessmentSectionProps = {
  children: ReactNode
  fullBleed?: boolean
  className?: string
  id?: string
  ariaLabelledby?: string
}

export function AssessmentSection({
  children,
  fullBleed = false,
  className = '',
  id,
  ariaLabelledby,
}: AssessmentSectionProps) {
  if (fullBleed) {
    return (
      <section
        id={id}
        className={`py-16 md:py-24 ${className}`.trim()}
        aria-labelledby={ariaLabelledby}
      >
        {children}
      </section>
    )
  }

  return (
    <section
      id={id}
      className={`py-16 md:py-24 ${className}`.trim()}
      aria-labelledby={ariaLabelledby}
    >
      <div className="mx-auto max-w-[var(--max-content)] px-[var(--space-page)]">{children}</div>
    </section>
  )
}