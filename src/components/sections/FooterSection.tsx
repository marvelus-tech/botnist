import { Link } from 'react-router-dom'
import { BrandLockup } from '../brand/BrandLockup'
import { site, social } from '../../config/site'

export function FooterSection() {
  return (
    <footer className="border-t border-line py-12">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <BrandLockup size="footer" />
          <p className="mt-3 font-mono text-xs text-muted">{site.tagline}</p>
        </div>
        <ul className="flex flex-col gap-3 font-mono text-xs uppercase tracking-widest sm:flex-row sm:gap-8">
          <li>
            <a href={social.instagramUrl} target="_blank" rel="noreferrer" className="hover:underline">
              {social.instagramHandle}
            </a>
          </li>
          <li>
            <a href={`mailto:${social.email}`} className="hover:underline">
              Email
            </a>
          </li>
          <li>
            <Link to="/privacy" className="hover:underline">
              Privacy
            </Link>
          </li>
        </ul>
      </div>
      <p className="mt-10 font-mono text-[10px] text-muted">
        © {new Date().getFullYear()} {site.name}. Config lives in src/config/site.ts.
      </p>
    </footer>
  )
}