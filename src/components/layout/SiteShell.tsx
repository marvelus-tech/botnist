import type { HTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BrandLockup } from '../brand/BrandLockup'
import { AnchorNav } from './AnchorNav'

type SiteShellProps = {
  children: ReactNode
  showSideNav?: boolean
}

function NavAside({
  children,
  className,
  ...rest
}: { children: ReactNode; className?: string } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={className} {...rest}>
      {children}
    </div>
  )
}

export function SiteShell({ children, showSideNav = true }: SiteShellProps) {
  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-20 overflow-visible bg-paper/90 backdrop-blur-sm">
        <div
          className="mx-auto flex max-w-[var(--max-content)] items-center justify-between gap-4 overflow-visible px-[var(--space-page)] py-3 max-sm:py-2.5"
          style={{ maxWidth: 'var(--max-content)' }}
        >
          <Link
            to="/"
            className="inline-flex shrink-0 overflow-visible focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <BrandLockup size="header" />
          </Link>
          <NavAside className="flex shrink-0 items-center gap-6 overflow-visible">
            <Link
              to="/hire"
              className="pixel-border inline-flex min-h-11 min-w-11 items-center justify-center overflow-visible bg-ink px-3 py-2 font-mono text-xs uppercase tracking-widest text-paper sm:px-4"
            >
              Hire
            </Link>
          </NavAside>
        </div>
      </header>

      <div
        className="mx-auto grid max-w-[var(--max-content)] gap-10 px-[var(--space-page)] py-6 md:py-10 lg:grid-cols-[9rem_1fr]"
        style={{ maxWidth: 'var(--max-content)' }}
      >
        {showSideNav ? (
          <AnchorNav />
        ) : (
          <NavAside className="hidden lg:block" aria-hidden>
            <span className="sr-only">Navigation</span>
          </NavAside>
        )}
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  )
}