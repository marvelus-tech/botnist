import { Link } from 'react-router-dom'
import { HireInquiryForm } from '../components/forms/HireInquiryForm'
import { DataHandlingSection, ErpFitSection } from '../components/sections/TrustContentBlocks'
import { SiteChromeWidth } from '../components/layout/SiteChromeWidth'
import { SiteFooter } from '../components/layout/SiteFooter'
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
        <SiteChromeWidth className="flex-1">
          <article className="max-w-xl py-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">Book a chat</p>
        <h1 className="font-display mt-3 text-4xl text-balance">{hire.headline}</h1>
        <p className="mt-4 leading-relaxed text-muted">{hire.subline}</p>
        <p className="mt-3 text-sm text-muted">{hire.introDetail}</p>
        <HireInquiryForm />
        <div className="mt-16 max-w-2xl">
          <ErpFitSection tone="bordered" id="hire-erp-fit" />
          <DataHandlingSection tone="bordered" id="hire-data-handling" />
        </div>
        <Link
          to="/"
          className="mt-10 inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-widest underline decoration-1 underline-offset-4"
        >
          Back to home
        </Link>
          </article>
        </SiteChromeWidth>
        <SiteFooter />
      </div>
    </SiteShell>
  )
}