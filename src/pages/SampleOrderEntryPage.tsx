import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FooterSection } from '../components/sections/FooterSection'
import { SampleOrderEntryBookingForm } from '../components/forms/SampleOrderEntryBookingForm'
import { SiteShell } from '../components/layout/SiteShell'
import { OrderEntryWorkflow } from '../components/sampleOrderEntry/OrderEntryWorkflow'
import { JsonLd } from '../components/seo/JsonLd'
import { seo } from '../config/site'
import { usePageMeta } from '../hooks/usePageMeta'
import { sampleOrderEntryHowToJsonLd, webPageJsonLd } from '../lib/structuredData'
import { trackEvent } from '../lib/analytics'

export function SampleOrderEntryPage() {
  usePageMeta(seo.sampleOrderEntry)
  const [searchParams] = useSearchParams()
  const pageViewSent = useRef(false)

  useEffect(() => {
    if (pageViewSent.current) return
    pageViewSent.current = true
    trackEvent('page_view', {
      src: searchParams.get('src')?.trim() ?? '',
      batch: searchParams.get('batch')?.trim() ?? '',
    })
  }, [searchParams])

  return (
    <SiteShell showSideNav={false}>
      <JsonLd
        data={webPageJsonLd(
          seo.sampleOrderEntry.path,
          seo.sampleOrderEntry.title,
          seo.sampleOrderEntry.description,
        )}
      />
      <JsonLd data={sampleOrderEntryHowToJsonLd()} />
      <article className="mx-auto w-full max-w-[var(--max-content)] flex-1 px-[var(--space-page)] py-8 md:py-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
          Sample workflow. All companies, orders and numbers are mock data.
        </p>
        <h1 className="font-display mt-4 text-4xl text-balance md:text-5xl">
          See an order get checked, not retyped.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Watch how a customer purchase order is read, checked and approved in about 60 seconds. Then book a chat
          about your own paperwork.
        </p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
          US{' '}
          <Link to="/manufacturing" className="font-medium text-ink underline underline-offset-2">
            manufacturing
          </Link>{' '}
          and{' '}
          <Link to="/distribution" className="font-medium text-ink underline underline-offset-2">
            distribution
          </Link>{' '}
          ops teams use this demo alongside the{' '}
          <Link to="/order-entry" className="font-medium text-ink underline underline-offset-2">
            order entry hub
          </Link>
          .
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            to="/order-entry"
            className="pixel-border inline-flex min-h-11 items-center bg-paper px-6 py-3 font-mono text-xs uppercase tracking-widest text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Manual order entry hub
          </Link>
          <a
            href="#book-chat"
            className="pixel-border inline-flex min-h-11 items-center bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Book a chat
          </a>
        </div>

        <OrderEntryWorkflow />

        <WorkflowTagline />

        <section
          className="mt-16 border-t border-line pt-12 md:mt-20"
          aria-labelledby="sample-order-entry-seo-heading"
        >
          <h2 id="sample-order-entry-seo-heading" className="font-display text-3xl text-balance">
            Why distributors automate purchase order PDF to ERP
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">
            Mid-market teams still intake most orders as email PDFs with hundreds of layouts. The full comparison of
            manual entry, EDI, and human-reviewed automation lives on the{' '}
            <Link to="/order-entry" className="font-medium text-ink underline underline-offset-2">
              order entry hub
            </Link>
            . For ranked hours across roles, see the{' '}
            <Link to="/assessment" className="font-medium text-ink underline underline-offset-2">
              Business Assessment
            </Link>
            .
          </p>
        </section>

        <section id="book-chat" className="surface-card mt-16 scroll-mt-24 p-6 md:mt-20 md:p-8">
          <h2 className="font-display text-3xl text-balance">Book a chat</h2>
          <p className="mt-3 max-w-xl leading-relaxed text-muted">
            A short conversation about your ERP, order volume, and where repeat admin is slowing your team down.
          </p>
          <SampleOrderEntryBookingForm />
        </section>
      </article>
      <FooterSection />
    </SiteShell>
  )
}

function WorkflowTagline() {
  return (
    <div className="mt-14 md:mt-16">
      <p className="font-display text-2xl text-balance md:text-3xl">AI reads. Code writes. Your team approves.</p>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted">
        Your system stays. The retyping goes. BOTNIST builds around the systems you already run.
      </p>
    </div>
  )
}