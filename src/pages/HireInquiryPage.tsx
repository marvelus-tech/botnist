import { Link } from 'react-router-dom'
import { HireInquiryForm } from '../components/forms/HireInquiryForm'
import { FooterSection } from '../components/sections/FooterSection'
import { SiteShell } from '../components/layout/SiteShell'
import { JsonLd } from '../components/seo/JsonLd'
import { hire, seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { webPageJsonLd } from '../lib/structuredData'

export function HireInquiryPage() {
  usePageMeta(seo.hire)

  return (
    <SiteShell showSideNav={false}>
      <JsonLd data={webPageJsonLd(seo.hire.path, seo.hire.title, seo.hire.description)} />
      <div className="flex flex-1 flex-col">
      <article className="max-w-xl flex-1 py-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Hire</p>
        <h1 className="font-display mt-3 text-4xl text-balance">{hire.headline}</h1>
        <p className="mt-4 leading-relaxed text-muted">{hire.subline}</p>
        <p className="mt-4 text-sm text-muted">
          Share a few details. No calendar link on this page: submit sends your message through our secure form
          handler.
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
      </div>
    </SiteShell>
  )
}