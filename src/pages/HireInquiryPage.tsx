import { Link } from 'react-router-dom'
import { HireInquiryForm } from '../components/forms/HireInquiryForm'
import { FooterSection } from '../components/sections/FooterSection'
import { SiteShell } from '../components/layout/SiteShell'
import { hire, seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'

export function HireInquiryPage() {
  usePageMeta(seo.hire)

  return (
    <SiteShell showSideNav={false}>
      <article className="max-w-xl py-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Hire</p>
        <h1 className="font-display mt-3 text-4xl text-balance">{hire.headline}</h1>
        <p className="mt-4 leading-relaxed text-muted">{hire.subline}</p>
        <p className="mt-4 text-sm text-muted">
          Share a few details. No calendar link on this page: the form posts to the endpoint you configure in{' '}
          <code className="font-mono text-xs">site.ts</code>.
        </p>
        <HireInquiryForm />
        <Link
          to="/#hire"
          className="mt-10 inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
        >
          Back to services
        </Link>
      </article>
      <FooterSection />
    </SiteShell>
  )
}