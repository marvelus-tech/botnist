import { Link } from 'react-router-dom'
import { BrandLockup } from '../brand/BrandLockup'
import { InstagramIcon, XLogoIcon } from '../icons/SocialBrandIcons'
import { site, social } from '../../config/site'

export type FooterSectionProps = {
  /** When false, omits the top hairline (e.g. directly under a full-bleed CTA on /assessment). */
  showTopBorder?: boolean
}

const essentialLinks = [
  { href: '/assessment', label: 'Assessment' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
] as const

const footerQuietLinkClass =
  'text-sm font-normal leading-relaxed text-muted hover:text-ink hover:underline'

export function FooterSection({ showTopBorder = true }: FooterSectionProps) {
  return (
    <footer className={`pt-10 pb-3${showTopBorder ? ' border-t border-line' : ''}`}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
        <div className="max-w-md">
          <BrandLockup size="footer" />
          <p className="mt-3 text-sm leading-relaxed text-muted">{site.metaWhat}</p>
        </div>
        <div className="flex flex-col gap-1 md:items-end">
          <ul className="flex gap-2" aria-label="Social">
            <li>
              <a
                href={social.instagramUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="BOTNIST on Instagram"
                className="inline-flex min-h-8 min-w-8 items-center justify-center text-muted hover:text-ink"
              >
                <InstagramIcon className="h-4 w-4 shrink-0" />
              </a>
            </li>
            <li>
              <a
                href={social.xUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="BOTNIST on X"
                className="inline-flex min-h-8 min-w-8 items-center justify-center text-muted hover:text-ink"
              >
                <XLogoIcon className="h-4 w-4 shrink-0" />
              </a>
            </li>
          </ul>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 md:justify-end">
            {essentialLinks.map((item) => (
              <li key={item.href}>
                <Link to={item.href} className={footerQuietLinkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-3 font-mono text-[10px] text-muted">
        © {new Date().getFullYear()} {site.name}.
      </p>
    </footer>
  )
}