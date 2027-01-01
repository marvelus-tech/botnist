import { Link, useLocation } from 'react-router-dom'
import { primarySiteNav } from '../../config/siteNav'

type SitePrimaryNavProps = {
  tone?: 'default' | 'onDark'
  className?: string
}

export function SitePrimaryNav({ tone = 'default', className = '' }: SitePrimaryNavProps) {
  const location = useLocation()
  const onDark = tone === 'onDark'

  const linkClass = onDark
    ? 'text-white/85 hover:text-white focus-visible:outline-white'
    : 'text-muted hover:text-ink focus-visible:outline-ink'

  const activeClass = onDark ? 'text-white' : 'text-ink'

  return (
    <nav aria-label="Primary" className={className}>
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] uppercase tracking-widest lg:gap-x-5">
        {primarySiteNav.map((item) => {
          const active =
            item.href === '/#industries'
              ? location.pathname === '/' ||
                location.pathname.startsWith('/manufacturing') ||
                location.pathname.startsWith('/distribution')
              : location.pathname === item.href || location.pathname.startsWith(`${item.href}/`)
          return (
            <li key={item.href}>
              <Link
                to={item.href}
                className={`transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  active ? activeClass : linkClass
                } ${active && !onDark ? 'border-b border-gold pb-0.5' : ''}`}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}