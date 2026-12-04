import type { HTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BrandLockup } from '../brand/BrandLockup'
import { AnchorNav } from './AnchorNav'

type SiteShellProps = {
  children: ReactNode
  showSideNav?: boolean
  layout?: 'editorial' | 'marketing'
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

function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 overflow-visible bg-paper/90 backdrop-blur-sm">
      <div
        className="mx-auto flex max-w-[var(--max-content)] items-center justify-between gap-4 overflow-visible px-[var(--space-page)] py-4"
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
  )
}

export function SiteShell({ children, showSideNav = true, layout = 'editorial' }: SiteShellProps) {
  const marketing = layout === 'marketing'
  const navVisible = marketing ? false : showSideNav

  if (marketing) {
    return (
      <div className="min-h-screen bg-paper">
        <SiteHeader />
        <main className="min-w-0">{children}</main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-paper">
      <SiteHeader />
      <div
        className="mx-auto grid max-w-[var(--max-content)] gap-10 px-[var(--space-page)] py-10 lg:grid-cols-[9rem_1fr]"
        style={{ maxWidth: 'var(--max-content)' }}
      >
        {navVisible ? (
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