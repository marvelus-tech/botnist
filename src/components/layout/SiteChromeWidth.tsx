import type { ReactNode } from 'react'

type SiteChromeWidthProps = {
  children: ReactNode
  /** Set on primary nav and footer for layout tests; omit for in-page content columns. */
  chrome?: 'primary-nav' | 'footer'
  className?: string
}

/** Shared horizontal bounds for primary nav, footer, and centred page content. */
export function SiteChromeWidth({ children, chrome, className = '' }: SiteChromeWidthProps) {
  return (
    <div
      {...(chrome ? { 'data-site-chrome': chrome } : {})}
      className={`mx-auto w-full max-w-[var(--max-content)] px-[var(--space-page)] ${className}`.trim()}
      style={{ maxWidth: 'var(--max-content)' }}
    >
      {children}
    </div>
  )
}