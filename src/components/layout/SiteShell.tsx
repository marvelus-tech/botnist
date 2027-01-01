import type { HTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BrandLockup, type BrandLockupTone } from '../brand/BrandLockup'
import { primaryCta } from '../../config/siteNav'
import { AnchorNav } from './AnchorNav'
import { SiteNavMenu } from './SiteNavMenu'
import { SitePrimaryNav } from './SitePrimaryNav'
import { SiteChromeWidth } from './SiteChromeWidth'

type SiteShellProps = {
  children: ReactNode
  showSideNav?: boolean
  layout?: 'editorial' | 'marketing' | 'home'
}

type SiteHeaderVariant = 'default' | 'overlay'

export type SiteHeaderProps = {
  variant?: SiteHeaderVariant
  tone?: BrandLockupTone
  showSectionMenu?: boolean
  showHomeSectionMenu?: boolean
  className?: string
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

export function SiteHeader({
  variant = 'default',
  tone = 'default',
  showSectionMenu = true,
  showHomeSectionMenu = false,
  className = '',
}: SiteHeaderProps) {
  const overlay = variant === 'overlay'
  const onDark = tone === 'onDark'

  const headerClass = overlay
    ? `absolute inset-x-0 top-0 z-10 overflow-visible bg-transparent ${className}`
    : `sticky top-0 z-20 overflow-visible bg-paper/90 backdrop-blur-sm ${className}`

  const logoOutline = onDark
    ? 'focus-visible:outline-paper'
    : 'focus-visible:outline-ink'

  const ctaClass = onDark
    ? 'pixel-border bg-paper text-ink focus-visible:outline-paper'
    : 'pixel-border bg-ink text-paper focus-visible:outline-ink'

  const navRowClass =
    'flex w-full items-center justify-between gap-4 overflow-visible py-4'

  const navContent = (
    <>
      <Link
        to="/"
        className={`inline-flex shrink-0 overflow-visible focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${logoOutline}`}
      >
        <BrandLockup size="header" tone={tone} />
      </Link>
      <NavAside className="flex shrink-0 items-center gap-3 overflow-visible sm:gap-4">
        {showSectionMenu ? (
          <SitePrimaryNav tone={onDark ? 'onDark' : 'default'} className="hidden lg:flex" />
        ) : null}
        {showSectionMenu ? (
          <div className="lg:hidden">
            <SiteNavMenu tone={tone} includeHomeSections={showHomeSectionMenu} />
          </div>
        ) : null}
        <Link
          to={primaryCta.href}
          className={`inline-flex min-h-11 min-w-11 items-center justify-center overflow-visible px-3 py-2 font-mono text-xs uppercase tracking-widest sm:px-4 ${ctaClass}`}
        >
          {primaryCta.label}
        </Link>
      </NavAside>
    </>
  )

  return (
    <header className={headerClass}>
      {overlay ? (
        <div className={`${navRowClass} px-5 md:px-10`}>{navContent}</div>
      ) : (
        <SiteChromeWidth chrome="primary-nav" className={navRowClass}>
          {navContent}
        </SiteChromeWidth>
      )}
    </header>
  )
}

export function SiteShell({ children, showSideNav = true, layout = 'editorial' }: SiteShellProps) {
  const marketing = layout === 'marketing'
  const home = layout === 'home'
  const navVisible = !marketing && !home && showSideNav

  if (home) {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <SiteHeader showHomeSectionMenu className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur-sm" />
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
    )
  }

  if (marketing) {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <SiteHeader />
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
    )
  }

  const shellGridClass = navVisible
    ? 'mx-auto grid w-full max-w-[var(--max-content)] flex-1 gap-10 py-10 lg:grid-cols-[9rem_1fr]'
    : 'mx-auto w-full max-w-[var(--max-content)] flex-1 py-10'

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteHeader />
      <div className={shellGridClass} style={{ maxWidth: 'var(--max-content)' }}>
        {navVisible ? <AnchorNav /> : null}
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
    </div>
  )
}