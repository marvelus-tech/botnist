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
      <article className="mx-auto max-w-3xl flex-1 py-8 md:py-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
          Sample workflow. All companies, orders and numbers are mock data.
        </p>
        <h1 className="font-display mt-4 text-4xl text-balance md:text-5xl">
          See an order get checked, not retyped.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Watch how a customer purchase order is read, checked and approved in about 60 seconds. Then book a free chat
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
            Book a free chat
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
            US manufacturers and distributors often receive customer orders as email PDFs with hundreds of layouts. Order
            desk staff retype ship-to, line quantity, unit price, and notes into Sage, Epicor, Acumatica, NetSuite, or
            QuickBooks. Hiring another clerk adds payroll without fixing format chaos.
          </p>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">
            Full EDI programs work for mandated retail partners but rarely cover every long-tail buyer. OCR and
            scan-to-ERP tools speed extraction yet still depend on humans catching mistakes before pick and ship.
            BOTNIST focuses on a reviewed queue: AI reads the document, code prepares the sales order shape, and your
            team approves before post. Your ERP stays the system of record.
          </p>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">
            For the full comparison of manual email PDF, EDI, and human-reviewed automation, see the{' '}
            <Link to="/order-entry" className="font-medium text-ink underline underline-offset-2">
              manual order entry hub
            </Link>
            . To quantify hours with staff interviews first,{' '}
            <Link to="/assessment" className="font-medium text-ink underline underline-offset-2">
              book a staff assessment
            </Link>
            .
          </p>
        </section>

        <section id="book-chat" className="mt-16 scroll-mt-24 border-t border-line pt-12 md:mt-20">
          <h2 className="font-display text-3xl text-balance">Book a free chat</h2>
          <p className="mt-3 max-w-xl leading-relaxed text-muted">
            A short conversation about your business, your goals and where repeat admin is slowing your team down.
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