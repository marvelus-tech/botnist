import { Link } from 'react-router-dom'
import { BrandLockup } from '../brand/BrandLockup'
import { InstagramIcon, XLogoIcon } from '../icons/SocialBrandIcons'
import { site, social } from '../../config/site'

type FooterSectionProps = {
  /** When false, omits the top hairline (e.g. directly under a full-bleed CTA on /assessment). */
  showTopBorder?: boolean
}

const essentialLinks = [
  { href: '/assessment', label: 'Assessment' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
] as const

export function FooterSection({ showTopBorder = true }: FooterSectionProps) {
  return (
    <footer className={`pt-10 pb-3${showTopBorder ? ' border-t border-line' : ''}`}>
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-8">
        <div className="max-w-md">
          <BrandLockup size="footer" />
          <p className="mt-3 text-sm leading-relaxed text-muted">{site.metaWhat}</p>
        </div>
        <div className="flex flex-col gap-1 md:items-end">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-widest">
            {essentialLinks.map((item) => (
              <li key={item.href}>
                <Link to={item.href} className="hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="flex gap-2" aria-label="Social">
            <li>
              <a
                href={social.instagramUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="BOTNIST on Instagram"
                className="inline-flex min-h-11 min-w-11 items-center justify-center text-ink hover:opacity-70"
              >
                <InstagramIcon />
              </a>
            </li>
            <li>
              <a
                href={social.xUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="BOTNIST on X"
                className="inline-flex min-h-11 min-w-11 items-center justify-center text-ink hover:opacity-70"
              >
                <XLogoIcon />
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="mt-3 font-mono text-[10px] text-muted">
        © {new Date().getFullYear()} {site.name}.
      </p>
    </footer>
  )
}