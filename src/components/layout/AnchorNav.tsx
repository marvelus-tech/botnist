const links = [
  { href: '#projects', label: 'Projects' },
  { href: '#products', label: 'Products' },
  { href: '#hire', label: 'Services' },
  { href: '#community', label: 'Community' },
]

export function AnchorNav() {
  return (
    <nav aria-label="On this page" className="hidden lg:block">
      <ul className="flex flex-col gap-2 font-mono text-[11px] uppercase tracking-widest">
        {links.map((link) => (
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