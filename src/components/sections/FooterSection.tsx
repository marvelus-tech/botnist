import { Link } from 'react-router-dom'
import { BrandLockup } from '../brand/BrandLockup'
import { site, social } from '../../config/site'

type FooterSectionProps = {
  /** When false, omits the top hairline (e.g. directly under a full-bleed CTA on /assessment). */
  showTopBorder?: boolean
}

export function FooterSection({ showTopBorder = true }: FooterSectionProps) {
  return (
    <footer className={`py-10${showTopBorder ? ' border-t border-line' : ''}`}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <BrandLockup size="footer" />
        </div>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-3 font-mono text-xs uppercase tracking-widest sm:grid-cols-3 sm:gap-x-8 md:justify-items-end">
          <li className="flex flex-col gap-1.5">
            <a href={social.instagramUrl} target="_blank" rel="noreferrer" className="hover:underline">
              Instagram {social.instagramHandle}
            </a>
            <a href={social.xUrl} target="_blank" rel="noreferrer" className="hover:underline">
              X {social.xHandle}
            </a>
          </li>
          <li>
            <Link to="/field-notes" className="hover:underline">
              Field Notes
            </Link>
          </li>
          <li>
            <Link to="/assessment" className="hover:underline">
              Assessment
            </Link>
          </li>
          <li>
            <Link to="/results" className="hover:underline">
              Results
            </Link>
          </li>
          <li>
            <Link to="/report/sample" className="hover:underline">
              Sample report
            </Link>
          </li>
          <li>
            <Link to="/order-entry" className="hover:underline">
              Order entry
            </Link>
          </li>
          <li>
            <Link to="/manufacturing" className="hover:underline">
              Manufacturing
            </Link>
          </li>
          <li>
            <div className="flex flex-col gap-1.5">
              <Link to="/distribution" className="hover:underline">
                Distribution
              </Link>
              <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] normal-case tracking-normal text-muted">
                <Link to="/distribution/food" className="hover:text-ink hover:underline">
                  Food
                </Link>
                <span aria-hidden>·</span>
                <Link to="/distribution/parts" className="hover:text-ink hover:underline">
                  Parts
                </Link>
              </span>
            </div>
          </li>
          <li>
            <Link to="/order-entry/hours-calculator" className="hover:underline">
              Hours calculator
            </Link>
          </li>
          <li>
            <Link to="/sample-order-entry" className="hover:underline">
              Sample workflow
            </Link>
          </li>
          <li>
            <Link to="/hire" className="hover:underline">
              Contact
            </Link>
          </li>
          <li>
            <Link to="/back-office-audit" className="hover:underline">
              Back-Office Audit
            </Link>
          </li>
          <li>
            <Link to="/facts" className="hover:underline">
              Facts
            </Link>
          </li>
          <li>
            <Link to="/privacy" className="hover:underline">
              Privacy
            </Link>
          </li>
          <li>
            <Link to="/terms" className="hover:underline">
              Terms
            </Link>
          </li>
        </ul>
      </div>
      <p className="mt-4 font-mono text-[10px] text-muted">
        © {new Date().getFullYear()} {site.name}.
      </p>
    </footer>
  )
}