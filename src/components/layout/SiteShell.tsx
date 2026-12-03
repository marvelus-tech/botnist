import type { HTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BrandLockup } from '../brand/BrandLockup'
import { social } from '../../config/site'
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
    <div className="blueprint-grid min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur-sm">
        <div
          className="mx-auto flex max-w-[var(--max-content)] items-center justify-between gap-4 px-[var(--space-page)] py-4"
          style={{ maxWidth: 'var(--max-content)' }}
        >
          <Link
            to="/"
            className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <BrandLockup size="header" />
          </Link>
          <NavAside className="hidden items-center gap-6 sm:flex">
            <a
              href={social.instagramUrl}
              className="font-mono text-xs uppercase tracking-widest text-muted hover:text-ink"
              target="_blank"
              rel="noreferrer"
            >
              {social.instagramHandle}
            </a>
            <a
              href="/#hire"
              className="pixel-border inline-flex min-h-11 min-w-11 items-center justify-center bg-ink px-4 py-2 font-mono text-xs uppercase tracking-widest text-paper"
            >
              Hire
            </a>
          </NavAside>
        </div>
      </header>

      <div
        className="mx-auto grid max-w-[var(--max-content)] gap-10 px-[var(--space-page)] py-10 lg:grid-cols-[9rem_1fr]"
        style={{ maxWidth: 'var(--max-content)' }}
      >
        {showSideNav ? (
          <AnchorNav />
        ) : (
          <NavAside className="hidden lg:block" aria-hidden>
            <span className="sr-only">Navigation</span>
          </NavAside>
        )}
        <main>{children}</main>
      </div>
    </div>
  )
}