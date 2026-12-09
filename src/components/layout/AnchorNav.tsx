import { homeSectionNav } from '../../config/siteNav'

export function AnchorNav() {
  return (
    <nav aria-label="On this page" className="hidden lg:block">
      <ul className="flex flex-col gap-2 font-mono text-[11px] uppercase tracking-widest">
        {homeSectionNav.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="text-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}